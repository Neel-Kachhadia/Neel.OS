// "10:31" (?film=second): where everything is, and when. No drawing here: only numbers, so the map in STORY.md, the collision check and
// the film all read the same ones. Metres and seconds; north is -z, east +x, up +y. The film looks north: taxi left, bus right, bridge
// ahead. World time w: the freeze is w = 0. Film time T decides w (world()), never the other way round.
(function (root) {
  'use strict';
  const PI = Math.PI, TAU = PI * 2, { sin, cos, abs, min, max, sqrt, hypot, floor, atan2, exp } = Math;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t, inv = (a, b, v) => clamp((v - a) / (b - a)), ease = (a, b, v) => { const t = inv(a, b, v); return t * t * (3 - 2 * t); };
  /** Smooth through every moment: keys([[t, a, b...], ...])(t) => [a, b...]. Slopes limited, so it never swings past a moment it rests at. */
  const keys = (K) => { const n = K.length, m = K[0].length - 1, tan = K.map((k, i) => K[0].slice(1).map((_, j) => { if (!i || i === n - 1) return 0; const a = (K[i][j + 1] - K[i - 1][j + 1]) / (K[i][0] - K[i - 1][0]), b = (K[i + 1][j + 1] - K[i][j + 1]) / (K[i + 1][0] - K[i][0]); if (a * b <= 0) return 0; const h0 = K[i][0] - K[i - 1][0], h1 = K[i + 1][0] - K[i][0]; return 3 * (h0 + h1) / ((2 * h1 + h0) / a + (h1 + 2 * h0) / b); }));
    return (t) => { if (t <= K[0][0]) return K[0].slice(1); if (t >= K[n - 1][0]) return K[n - 1].slice(1); let i = 0; while (K[i + 1][0] < t) i++; const d = K[i + 1][0] - K[i][0], u = (t - K[i][0]) / d, a = u * u * u, b = u * u, o = []; for (let j = 0; j < m; j++) o.push((2 * a - 3 * b + 1) * K[i][j + 1] + (a - 2 * b + u) * d * tan[i][j] + (3 * b - 2 * a) * K[i + 1][j + 1] + (a - b) * d * tan[i + 1][j]); return o; }; };

  // ---------- the film's clock ----------
  const MARK = { fall: 2.0, rush: 2.6, click: 9.8, shoes: 11.75, watch: 13.1, umbrella: 15.55, coat: 17.05, specs: 17.6, taxi: 18.95, card: 20.95, lever: 22.05, pole: 25.0, chain: 28.5, lean: 30.2, crack: 32.0, far: 33.3, look: 34.3, ask: 36.4, run: 36.9, mango: 39.6, go: 41,
    boy: 42.9, bus: 44.4, stop: 45.7, train: 47.1, tram: 48.2, nobody: 51, ledger: 51.9, hat: 54, board: 54.6, rupee: 58.2, end: 59.8 };
  // the payoff: the camera is quicker than time. The world nearly stands while we fly to the next thing, and runs while we look at it
  const W = keys([[0, -3.05], [2.6, -2.95], [5.3, -2.2], [8.1, -1.32], [9.05, -0.72], [9.8, 0], [41, 0], [41.6, 0.1], [42.1, 0.3], [42.95, 1.24], [43.55, 1.32], [44.4, 1.88], [44.9, 2.0], [45.35, 2.08], [45.95, 2.36], [46.5, 2.44], [47.2, 2.72], [47.7, 2.82], [48.3, 3.04], [48.9, 3.32], [49.8, 3.62], [50.4, 3.9], [51, 4.4], [60, 13.4]]);
  /** World time at film time T. Stopped means stopped: within one frame. */
  const world = (T) => (T >= MARK.click && T < MARK.go ? 0 : W(T)[0]);
  /** How fast the world runs just now (1 is life): what rain and cloth go by. */
  const rate = (T) => (T >= MARK.click && T < MARK.go ? 0 : (W(T + 0.02)[0] - W(T - 0.02)[0]) / 0.04);

  // ---------- the ground ----------
  const slope = (z) => (z > 12 ? 0.075 * ((z - 12) - 3 * (1 - exp(-(z - 12) / 3))) : 0); // the south street comes down to the junction
  const ROAD = { bridge: [-21, -14], deck: 6.5, under: 5.5, lane: { x: -8.6, z: [5.15, 7.6] } };

  // the signal: two arms over the pier, one for each train, and the wire from them down to a lever anyone could pull
  const ARMS = [-2.75, -0.75], PULL = [[-1.75, 8.6, -13.76], [-1.85, 5.3, -13.7], [-2.6, 4.9, -13.92], [-2.95, 1.2, -13.92], [-3.35, 0.35, -13.35]];

  // ---------- the six ----------
  // each: half sizes and the middle of its box (for the checks and the grey version), and at(w) => {x, y, z, yaw, roll, pitch}
  const run = (K) => { const f = keys(K); return (w) => f(w)[0]; };
  // the bus: from the right, its open platform side to us, leaning towards us. Rights itself as the passengers climb
  const busX = run([[-3.1, 16.4], [0, 1.45], [0.7, 1.0], [1.35, 0.78], [20, 0.78]]);
  const RIGHT = [1.32, 1.85], STOP = 2.24; // when the bus comes back on its wheels, when the taxi stops dead
  const busR = (w) => { if (w <= 0) return mix(0.05, 0.42, ease(-2.6, 0, w)); const a = 0.42 + 0.02 * sin(min(1, w / 0.4) * PI) + 0.012 * sin(w * 7) * ease(0, 0.4, w) * ease(RIGHT[0], RIGHT[0] - 0.2, w); if (w < RIGHT[0]) return a; const f = inv(RIGHT[0], RIGHT[1], w); if (f < 1) return 0.42 * (1 - f ** 2.6); const u = w - RIGHT[1]; return 0.055 * exp(-5 * u) * sin(u * 9) * -1; };
  const taxiX = run([[-3.1, -42], [-1.8, -28.5], [-1.0, -20.4], [0, -12.2], [1.0, -6.9], [1.9, -2.6], [STOP, -0.74], [STOP + 0.0001, -0.74], [20, -0.74]]);
  // the tram: a breath from the bus at the freeze. With no power it only glides, slower and slower, and stops an inch away
  const tramZ = run([[-3.1, -19.4], [-1, -6.9], [0, -0.95], [0.25, -0.72], [1.5, -0.2], [2.5, 0.12], [3.1, 0.36], [3.35, 0.4], [20, 0.4]]);
  const cartZ = run([[-3.1, 38.5], [-1.5, 33.5], [0, 27], [1, 20.6], [2.2, 11.6], [3.3, 2.4], [3.6, 0.1], [4.1, -3.6], [5.2, -8.4], [6.4, -10.2], [20, -10.4]]);
  // the telegraph man: up the street, cuts left, an inch under the leaning bus, then through the arch into the lane
  const boy = keys([[-3.1, -0.6, 21.4], [-2.1, 0.9, 15.6], [-1, 3.3, 9.2], [-0.45, 3.75, 5.6], [0, 2.7, 3.93], [0.2, 1.4, 3.75], [0.42, -0.9, 4.1], [0.64, -3.5, 5.05], [0.86, -6.3, 5.75], [1.06, -8.9, 5.98], [1.24, -11.3, 5.85], [1.5, -14.8, 5.8], [2.4, -25, 6.0], [4, -30, 6.2]]);
  const boyWay = (() => { const n = 720, A = [0]; for (let i = 1; i <= n; i++) { const [a, b] = boy(-3.1 + (i - 1) * 0.01), [c, d] = boy(-3.1 + i * 0.01); A.push(A[i - 1] + hypot(c - a, d - b)); } return (w) => { const q = clamp((w + 3.1) * 100, 0, n - 1), i = floor(q); return mix(A[i], A[i + 1], q - i); }; })();
  const V = {
    bus: { len: 8.6, wid: 2.4, hei: 4.35, base: 0.32, tag: 'FLEETRIGHT', ink: 'OX', at: (w) => { const r = busR(w); return { x: busX(w), y: 0, z: 1.75 + 1.2, yaw: 0, roll: r }; } }, // (turns about the bottom of its near wheels: x is its nose, z its near side)
    taxi: { len: 3.9, wid: 1.5, hei: 1.5, base: 0.2, tag: 'KAVACHPAY', ink: 'BRASS', at: (w) => { const u = w - STOP; return { x: taxiX(w), y: 0, z: -1.45, yaw: 0, pitch: u > 0 ? -0.13 * exp(-6 * u) * max(0, sin(min(PI, u * 7))) : 0 }; } },
    tram: { len: 9, wid: 2.1, hei: 3.3, base: 0.3, tag: 'BHARATTERMINAL', ink: 'GREEN', at: (w) => ({ x: 2.25, y: 0, z: tramZ(w), yaw: 0 }) },
    cart: { len: 2.1, wid: 1.34, hei: 1.1, base: 0.05, tag: 'NEUROFIN', ink: 'LIT', at: (w) => { const z = cartZ(w); return { x: 0.02 * sin(w * 9) * exp(-max(0, w)), y: slope(z), z, yaw: 0, roll: w <= 0 ? mix(-0.06, -0.3, ease(-3, 0, w)) : 0.03 * exp(-1.4 * w) * sin(w * 11), pitch: 0 }; } },
    boy: { len: 1.75, wid: 0.5, hei: 1.72, base: 0, tag: 'ARTC', ink: 'SKY', at: (w) => { const [x, z] = boy(w), [a, b] = boy(w - 0.03), [c, d] = boy(w + 0.03), h = atan2(-(c - a), -(d - b)), [e, f] = boy(w + 0.12), [g, i] = boy(w + 0.06), h2 = atan2(-(e - g), -(f - i)); return { x, y: slope(z), z, yaw: h, roll: clamp(((h2 - h + 3 * PI) % TAU - PI) * 1.1, -0.42, 0.42), way: boyWay(w) }; } },
    short: { len: 21, wid: 2.7, hei: 3.4, base: 0, tag: 'INFERSCALE', ink: 'TEAL', at: (w) => ({ x: run([[-3.1, -27], [-1.6, -10.4], [-0.8, -7.2], [0, -4.7], [0.5, -1.6], [1.2, 5], [1.9, 14], [2.42, 22.5], [2.74, 30.4], [3.4, 46], [20, 400]])(w), y: ROAD.deck, z: -17.5 }) },
    long: { len: 96, wid: 2.7, hei: 3.3, base: 0, tag: 'GOODS', ink: 'UMBER', at: (w) => ({ x: run([[-3.1, -25], [-1.6, -9.6], [-0.8, -7.0], [0, -5.1], [0.3, -4.82], [0.6, -4.75], [4.6, -4.75], [6.5, 2], [10, 20], [20, 74]])(w), y: ROAD.deck, z: -17.5 }) },
  };
  // both trains share the bridge's one line; west of it each has its own: how far off the middle line a train is at x
  const points = (which, x) => (which === 'short' ? 1 : -1) * 1.95 * ease(1.6, -6.6, x);

  // ---------- him: calm walks and stops; between them the camera passes something and he is already there ----------
  // [from T, to T, x, z, x, z, face (radians; 0 looks north, PI/2 west), pose]
  const HIM = [
    [11.75, 13.1, -0.95, 7.85, -3.0, 5.9, -1.23, 'walk'], [13.1, 14.15, -3.0, 5.9, -3.0, 5.9, -1.23, 'watch'], [14.15, 15.55, -3.0, 5.9, -6.3, 6.35, 1.6, 'walk'], [15.55, 17.05, -6.3, 6.35, -6.3, 6.35, 1.6, 'umbrella'],
    [17.05, 17.6, -8.45, 3.2, -10.55, 2.45, 2.44, 'walk'], [17.6, 18.35, -10.6, 2.42, -10.6, 2.42, -2.72, 'specs'], [18.35, 18.95, -11.8, 1.7, -14.1, 0.45, 0.5, 'walk'], [18.95, 20.6, -14.1, 0.25, -14.1, 0.25, -0.85, 'meter'],
    [20.95, 21.4, -5.3, -9.75, -5.3, -9.75, 2.2, 'card'], [21.4, 22.05, -5.0, -11.4, -4.2, -13.0, -0.4, 'walk'], [22.05, 24.15, -4.15, -13.05, -4.15, -13.05, -1.57, 'lever'],
    [24.15, 25.0, -0.4, -12.3, 2.2, -11.0, -0.8, 'walk'], [25.0, 26.75, 2.28, -10.95, 2.28, -10.95, 2.17, 'pole'],
    [27.5, 28.5, 11.2, -0.6, 10.75, 2.2, 3.0, 'walk'], [28.5, 30.0, 10.72, 2.3, 10.72, 2.3, 1.5, 'chain'], [30.2, 31.0, 9.0, 6.05, 9.0, 6.05, -2.3, 'lean'], [31.0, 31.55, 7.9, 7.05, 6.25, 7.95, 1.0, 'walk'], [31.55, 33.2, 6.2, 8.0, 6.2, 8.0, 0.5, 'watch'], [33.2, 34.3, 6.2, 8.0, 6.2, 8.0, 2.83, 'far'], [34.3, 36.9, 6.2, 8.0, 6.2, 8.0, 0, 'look'],
    [36.9, 39.0, 6.2, 8.1, 1.35, 25.4, PI, 'run'], [39.0, 39.5, 1.35, 25.5, 0.98, 27.25, 2.4, 'slide'], [39.5, 40.8, 0.95, 27.3, 0.95, 27.3, 1.4, 'mango'], [40.8, 44, 0.95, 27.3, 0.95, 27.3, 0.4, 'stand'],
    [51.0, 52.0, -3.3, -7.6, -1.55, -8.2, -1.7, 'walk'], [52.0, 60, -1.5, -8.2, -1.5, -8.2, 2.7, 'ledger'],
  ];
  const him = (T) => { for (let i = 0; i < HIM.length; i++) { const h = HIM[i]; if (T < h[0] || T >= h[1]) continue; const lin = h[7] === 'walk' || h[7] === 'run', u = lin ? inv(h[0], h[1], T) : ease(h[0], h[1], T), x = mix(h[2], h[4], u), z = mix(h[3], h[5], u), p = HIM[i - 1], go = atan2(-(h[4] - h[2]), -(h[5] - h[3])); const was = p && abs(p[1] - h[0]) < 0.02 && hypot(p[4] - h[2], p[5] - h[3]) < 0.4 ? (p[7] === 'walk' || p[7] === 'run' ? atan2(-(p[4] - p[2]), -(p[5] - p[3])) : p[6]) : null; return { x, z, y: slope(z), face: h[6], go, was, pose: h[7], t: T - h[0], d: h[1] - h[0], u, way: hypot(h[4] - h[2], h[5] - h[3]) * u }; } return null; };

  // ---------- the camera ----------
  // c(T, eye, looks at, lens (vertical), roll, on a phone: [eye, looks at, lens]). Close to him it is placed from his own body: right, up, behind
  const body = (x, z, yaw) => (v) => [x + v[0] * cos(yaw) + v[2] * sin(yaw), slope(z) + v[1], z - v[0] * sin(yaw) + v[2] * cos(yaw)];
  const c = (T, e, l, fov, roll = 0, tall = null) => ({ T, e, l, fov, roll, tall }), P1 = body(-3.0, 5.9, -1.23), P2 = body(6.2, 8.0, 2.83), P3 = (yaw) => body(6.2, 8.0, yaw);
  /** He turns round while the dial fills the frame: which way he faces at T. */
  const spin = (T) => mix(0.5, 2.83, ease(32.46, 32.98, T));
  // an empty line in the list is a hidden change of place: both sides of it are covered (his coat)
  const CAM = [[
    c(2.0, [0.4, 13, 47], [0.4, 9, 30], 52), c(2.6, [0.4, 8.4, 45.4], [0.3, 3, 32], 54), c(3.25, [0.9, 1.9, 42.6], [-0.1, 2.0, 30], 58, -2), c(4.05, [1.75, 1.25, 36.2], [-0.1, 1.35, 27], 58, -3), c(4.75, [-0.5, 0.9, 19.6], [1.3, 1.2, 10], 56, 3),
    c(5.45, [1.9, 0.85, 11.6], [11.8, 2.1, 3.0], 54, 3), c(5.85, [2.3, 1.2, 9.4], [11.0, 2.3, 2.4], 50, 1), c(6.5, [1.5, 4.6, 1.6], [-3.4, 6.6, -16], 54, -2), c(6.95, [0.7, 6.5, -4.4], [-5.6, 7.9, -17.5], 52), c(7.5, [0.35, 6.6, -5.0], [-5.2, 7.9, -17.5], 51), c(8.0, [-4.6, 3.0, -1.2], [-14.5, 1.6, -3.4], 48, -2), c(8.4, [-8.2, 0.85, 0.7], [-20, 1.05, -1.5], 38, -1), c(9.15, [-0.5, 2.6, 4.2], [1.6, 2.6, -6], 58, 1), c(9.8, [0.2, 0.46, 4.75], [2.5, 1.62, 1.6], 62, 3), c(9.95, [0.18, 0.45, 4.8], [2.45, 1.62, 1.6], 62, 3),
    c(11.0, [-0.55, 0.42, 6.5], [1.6, 1.75, 0.8], 58, 1), c(11.9, [-1.55, 0.42, 8.6], [0.1, 1.95, -3], 56), c(12.6, [-1.65, 0.42, 8.5], [-1.4, 1.6, 0.5], 54),
    c(13.15, P1([0.5, 1.62, 0.08]), P1([-0.02, 1.25, -0.42]), 44), c(13.5, P1([0.1, 1.5, -0.25]), P1([-0.075, 1.18, -0.42]), 38), c(13.8, P1([0.09, 1.5, -0.24]), P1([-0.07, 1.18, -0.42]), 37), c(14.2, [-5.0, 1.62, 7.1], [-2.6, 1.15, 5.9], 44), c(14.7, [-4.7, 1.62, 6.8], [-1.2, 1.4, 5.2], 46), c(15.1, [-7.6, 1.5, 6.5], [-3.5, 1.35, 5.9], 46), c(15.7, [-11.0, 1.12, 6.4], [-5.0, 1.25, 6.0], 45), c(16.4, [-11.15, 1.1, 6.35], [-5.0, 1.35, 6.0], 45), c(16.7, [-9.9, 1.15, 6.4], [-5.0, 1.3, 6.2], 45), c(17.05, [-6.75, 1.2, 6.38], [-3.5, 1.2, 6.3], 46),
  ], [
    c(17.05, [-8.2, 1.25, 3.25], [-10.4, 1.35, 3.0], 48), c(17.45, [-8.0, 1.5, 3.2], [-10.2, 1.42, 3.0], 46, -1), c(18.0, [-8.35, 1.5, 3.1], [-10.25, 1.42, 2.95], 42), c(18.6, [-10.6, 1.45, 1.7], [-13.6, 1.2, -0.3], 46), c(19.2, [-12.0, 1.34, 1.05], [-13.7, 1.3, -0.35], 42), c(20.2, [-12.32, 1.3, 0.66], [-13.5, 1.24, -0.44], 38), c(20.55, [-11.9, 1.5, 0.4], [-13.0, 1.6, -3.6], 43), c(20.95, [-9.7, 1.85, -1.2], [-8.3, 2.0, -9.5], 51, 2), c(21.35, [-4.9, 1.6, -6.4], [-5.5, 1.5, -10.4], 50, 1), c(21.75, [-2.7, 1.45, -9.2], [-4.3, 1.4, -13.1], 48), c(22.2, [-1.75, 1.35, -9.9], [-3.75, 1.3, -13.1], 46), c(22.85, [-1.6, 1.45, -9.6], [-3.65, 1.5, -13.2], 47), c(23.12, [-0.6, 3.9, -5.6], [-3.8, 3.9, -14.0], 57), c(23.42, [-0.7, 5.3, -2.9], [-3.9, 4.95, -14], 59), c(24.0, [-0.75, 5.35, -2.7], [-3.9, 5.0, -14], 58), c(24.5, [-2.3, 3.2, -6.2], [-0.2, 1.8, -12.0], 54), c(24.9, [-3.3, 1.35, -9.8], [1.6, 1.8, -11.0], 54), c(25.25, [-2.2, 0.95, -11.7], [2.2, 2.5, -9.8], 62), c(26.6, [-1.85, 0.95, -11.6], [2.25, 2.6, -9.75], 61), c(27.05, [-2.6, 5.6, -5.6], [2.0, 1.6, -7.6], 56, 1), c(27.55, [-0.4, 9.2, 10.5], [0.9, 1.2, -4.4], 56), c(28.05, [2.4, 9.4, 14.0], [2.0, 1.4, -4], 56), c(28.5, [5.6, 5.0, 11.4], [7.4, 1.6, 1.4], 52, -1), c(28.95, [8.3, 1.75, 7.0], [9.35, 1.75, 2.0], 46), c(29.35, [9.05, 1.6, 5.7], [9.6, 1.62, 1.95], 43), c(29.75, [9.0, 1.65, 6.0], [9.4, 2.0, 1.95], 45), c(30.05, [8.7, 1.65, 6.6], [9.4, 1.95, 3.0], 46),
    c(30.5, [7.4, 1.55, 8.5], [9.4, 1.5, 6.4], 46), c(30.95, [7.3, 1.58, 8.7], [9.3, 1.5, 6.4], 46), c(31.3, [6.75, 1.72, 9.75], [7.2, 1.45, 7.2], 45), c(31.68, P3(0.5)([0.42, 1.74, 0.28]), P3(0.5)([-0.02, 1.32, -0.6]), 44), c(32.02, P3(0.5)([0.0, 1.5, -0.30]), P3(0.5)([-0.045, 1.21, -0.45]), 30), c(32.25, P3(0.5)([-0.046, 1.43, -0.424]), P3(0.5)([-0.046, 1.216, -0.466]), 15), ...Array.from({ length: 9 }, (_, i) => { const T = 32.44 + i * 0.07, b = P3(spin(T)); return c(T, b([-0.046, 1.43, -0.424]), b([-0.046, 1.216, -0.466]), i ? 6.6 : 8); }), c(33.16, P2([-0.05, 1.46, -0.42]), P2([-0.05, 1.23, -0.54]), 21), c(33.42, [6.05, 1.5, 8.42], [6.0, 1.22, 8.66], 28), c(33.7, [5.86, 1.55, 8.36], [5.79, 1.43, 9.1], 37), c(33.95, [5.5, 1.62, 7.9], [5.48, 1.6, 8.9], 43), c(34.2, [5.42, 1.74, 6.7], [5.41, 1.725, 7.9], 43), c(34.45, [5.4, 1.76, 6.15], [5.35, 1.5, 18], 42), c(35.0, [5.92, 1.47, 5.85], [5.93, 1.47, 8.0], 34), c(35.7, [5.94, 1.45, 6.1], [5.95, 1.46, 8.0], 33), c(36.4, [5.97, 1.44, 6.32], [5.97, 1.46, 8.0], 32), c(36.95, [6.0, 1.45, 6.2], [5.85, 1.44, 9.0], 38), c(37.5, [6.5, 1.5, 11.2], [4.9, 1.25, 13.2], 50), c(38.1, [6.0, 1.3, 18.6], [3.4, 1.15, 18.4], 52, -1), c(38.7, [4.1, 1.0, 25.6], [2.0, 1.05, 23.4], 52, -2), c(39.15, [2.7, 0.8, 29.0], [1.0, 0.95, 26.2], 50), c(39.55, [2.3, 1.6, 30.6], [0.75, 1.35, 27.3], 46), c(39.95, [0.75, 2.0, 30.9], [0.5, 1.3, 27.2], 43), c(40.5, [0.15, 2.05, 30.8], [0.45, 1.28, 27.2], 43), c(41.0, [-0.35, 2.3, 30.4], [0.3, 1.7, 25.0], 48), // the payoff: one flight through all six
    c(41.4, [-0.75, 2.3, 26.6], [0.8, 1.6, 10], 52), c(41.75, [-0.8, 1.9, 18.0], [0.6, 1.5, 6.0], 52, 1), c(42.15, [-5.4, 1.35, 8.2], [0.4, 1.3, 4.2], 52, 2), c(42.45, [-9.6, 1.12, 6.45], [-3.5, 1.45, 5.6], 50, 1), c(42.75, [-11.25, 1.02, 6.4], [-5.0, 1.5, 5.75], 50), c(43.1, [-11.1, 1.02, 6.42], [-4.6, 1.5, 5.4], 51), c(43.4, [-6.6, 1.15, 6.3], [4.0, 1.7, 3.4], 55, -2),
    c(43.68, [3.6, 1.1, 6.1], [8.6, 1.5, 2.0], 54, -2), c(43.95, [7.6, 1.15, 4.6], [8.5, 1.45, 1.2], 53), c(44.3, [7.5, 1.2, 4.9], [8.3, 1.6, 1.1], 53), c(44.6, [5.0, 1.5, 8.2], [5.0, 1.95, 1.5], 54, 1), c(44.9, [3.0, 1.45, 7.6], [2.8, 1.75, 1.0], 54, 1), c(45.2, [0.2, 1.3, 3.2], [-3.4, 1.15, -1.0], 50, 2), c(45.5, [-0.95, 1.26, 0.95], [-2.15, 1.18, -0.75], 46), c(46.0, [-0.95, 1.27, 0.85], [-1.85, 1.17, -0.75], 45), c(46.35, [-0.9, 4.0, -1.2], [-0.8, 6.8, -15], 54, 1), c(46.75, [-1.4, 7.3, -6.4], [-0.6, 8.0, -17], 54), c(47.2, [-1.2, 7.5, -7.0], [1.6, 8.0, -17], 54),
    c(47.6, [-2.4, 5.4, -4.6], [1.8, 3.2, -7.0], 54, 1), c(47.95, [-3.1, 2.7, -0.9], [1.9, 1.7, -2.6], 52), c(48.3, [-2.5, 2.05, 0.35], [1.9, 1.35, -0.9], 50), c(48.65, [-1.7, 1.9, 2.8], [0.9, 1.3, -1.4], 48), c(49.0, [0.0, 1.42, 5.4], [0.1, 1.25, -2], 46), c(49.9, [0.0, 1.35, 2.7], [0.0, 1.2, -4], 48), c(50.6, [-0.1, 1.45, -0.9], [-0.2, 1.7, -10], 50), c(51.4, [-0.4, 1.5, -3.2], [-1.6, 1.6, -9.5], 48),
    c(52.2, [-0.75, 1.55, -5.6], [-1.55, 1.42, -8.3], 36), c(53.2, [-1.05, 1.5, -6.6], [-1.5, 1.32, -8.15], 28), c(54.1, [-0.8, 1.6, -5.9], [-1.5, 1.62, -8.2], 34), c(55.0, [-0.6, 8.6, -5.4], [-0.2, 14.5, -26], 48), c(56.2, [0, 15.4, -4.0], [0, 19.0, -34], 44), c(58.3, [0, 16, -4.9], [0, 19.4, -34], 43), c(60, [0, 16, -4.9], [0, 19.4, -34], 43),
  ]];
  const CUTS = CAM.slice(1).map((g) => g[0].T), shape = (ph) => CAM.map((g) => keys(g.map((k) => (ph && k.tall ? [k.T, ...k.tall[0], ...k.tall[1], k.tall[2], k.roll] : [k.T, ...k.e, ...k.l, k.fov + (ph ? 15 : 0), k.roll])))), wide = shape(false), tall = shape(true);
  /** Which stretch between hidden changes T is in; the camera at T, seen from that stretch. */
  const stretch = (T) => { let i = 0; while (i < CUTS.length && T >= CUTS[i]) i++; return i; }, camera = (T, phone, i = stretch(T)) => (phone ? tall : wide)[i](T);

  root.Second = Object.assign(root.Second || {}, { MARK, world, rate, slope, ROAD, ARMS, PULL, V, RIGHT, STOP, points, him, HIM, spin, camera, stretch, CUTS, CAM, keys, boyAt: boy, M: { clamp, mix, inv, ease, PI, TAU } });
})(typeof self !== 'undefined' ? self : globalThis);
