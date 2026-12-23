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
  const MARK = { fall: 2.2, rush: 3, click: 11, shoes: 11.7, watch: 13.1, moves: 14.2, umbrella: 16.2, taxi: 20.4, lever: 24.3, pole: 27.2, chain: 31.6, crack: 34.4, far: 36.1, look: 37.4, ask: 39, mango: 42.2, go: 43, nobody: 51, ledger: 51.9, hat: 54, board: 54.6, rupee: 58.2, end: 60 };
  // the payoff: slow at each miss, quick between, slowest at the last
  const W = keys([[0, -3.05], [3, -2.95], [6, -2.2], [9.2, -1.32], [10.2, -0.72], [11, 0], [43, 0.0], [43.5, 0.16], [44.4, 0.62], [45.3, 1.05], [46.1, 1.5], [47, 2.16], [48, 2.78], [48.9, 3.32], [49.8, 3.62], [50.4, 3.9], [51, 4.4], [60, 13.4]]);
  /** World time at film time T. Stopped means stopped: within one frame. */
  const world = (T) => (T >= 11 && T < 43 ? 0 : W(T)[0]);

  // ---------- the ground ----------
  const slope = (z) => (z > 12 ? 0.075 * ((z - 12) - 3 * (1 - exp(-(z - 12) / 3))) : 0); // the south street comes down to the junction
  const ROAD = { bridge: [-20, -15], deck: 6.5, under: 5.5, lane: { x: -8.4, z: [4.6, 7.6] } };

  // ---------- the six ----------
  // each: half sizes and the middle of its box (for the checks and the grey version), and at(w) => {x, y, z, yaw, roll, pitch}
  const run = (K) => { const f = keys(K); return (w) => f(w)[0]; };
  // the bus: from the right, its open platform side to us, leaning towards us. Rights itself as the passengers climb
  const busX = run([[-3.1, 16.4], [0, 1.45], [0.7, 1.0], [1.35, 0.78], [20, 0.78]]);
  const busR = (w) => { if (w <= 0) return mix(0.05, 0.42, ease(-2.6, 0, w)); const a = 0.42 + 0.025 * sin(min(1, w / 0.3) * PI) * (w < 0.3); if (w < 0.45) return a - 0.02 * ease(0.2, 0.45, w); const f = inv(0.45, 1.22, w); if (f < 1) return 0.4 * (1 - f ** 2.6); const u = w - 1.22; return 0.055 * exp(-5 * u) * sin(u * 9) * -1; };
  const taxiX = run([[-3.1, -41], [0, -12.2], [0.5, -7.9], [1.0, -4.0], [1.48, -0.74], [1.4801, -0.74], [20, -0.74]]);
  const tramZ = run([[-3.1, -18], [0, -5.6], [0.6, -3.6], [1.3, -1.9], [2.1, -0.5], [2.8, 0.28], [3.15, 0.4], [20, 0.4]]);
  const cartZ = run([[-3.1, 38.5], [-1.5, 33.5], [0, 27], [1, 20.6], [2.2, 11.6], [3.3, 2.4], [3.6, 0.1], [4.1, -3.6], [5.2, -8.4], [6.4, -10.2], [20, -10.4]]);
  // the boy: up the street, cuts left, an inch under the leaning bus, then into the lane
  const boy = keys([[-3.1, -0.6, 21.4], [-2.1, 0.9, 15.6], [-1, 3.3, 9.2], [-0.45, 3.75, 5.6], [0, 2.7, 3.93], [0.22, 1.6, 3.75], [0.6, -1.0, 4.2], [1.1, -4.4, 5.4], [1.6, -7.9, 6.2], [2.4, -14, 6.3], [4, -26, 6.4]]);
  const V = {
    bus: { len: 8.6, wid: 2.4, hei: 4.35, base: 0.32, tag: 'FLEETRIGHT', ink: 'OX', at: (w) => { const r = busR(w); return { x: busX(w), y: 0, z: 1.75 + 1.2, yaw: 0, roll: r }; } }, // (turns about the bottom of its near wheels: x is its nose, z its near side)
    taxi: { len: 3.9, wid: 1.5, hei: 1.5, base: 0.2, tag: 'KAVACHPAY', ink: 'BRASS', at: (w) => { const u = w - 1.48; return { x: taxiX(w), y: 0, z: -1.45, yaw: 0, pitch: u > 0 ? -0.13 * exp(-6 * u) * max(0, sin(min(PI, u * 7))) : 0 }; } },
    tram: { len: 9, wid: 2.1, hei: 3.3, base: 0.3, tag: 'BHARATTERMINAL', ink: 'GREEN', at: (w) => ({ x: 2.25, y: 0, z: tramZ(w), yaw: 0 }) },
    cart: { len: 2.1, wid: 1.34, hei: 1.1, base: 0.05, tag: 'NEUROFIN', ink: 'LIT', at: (w) => { const z = cartZ(w); return { x: 0.02 * sin(w * 9) * exp(-max(0, w)), y: slope(z), z, yaw: 0, roll: w <= 0 ? mix(-0.04, -0.2, ease(-3, 0, w)) : -0.2 * (1 - ease(0, 0.5, w)) + 0.03 * exp(-1.4 * w) * sin(w * 11), pitch: 0 }; } },
    boy: { len: 1.75, wid: 0.5, hei: 1.72, base: 0, tag: 'ARTC', ink: 'SKY', at: (w) => { const [x, z] = boy(w), [a, b] = boy(w - 0.03), [c, d] = boy(w + 0.03), h = atan2(-(c - a), -(d - b)), [e, f] = boy(w + 0.12), [g, i] = boy(w + 0.06), h2 = atan2(-(e - g), -(f - i)); return { x, y: slope(z), z, yaw: h, roll: clamp(((h2 - h + 3 * PI) % TAU - PI) * 1.1, -0.42, 0.42), way: w * 5 }; } },
    short: { len: 21, wid: 2.7, hei: 3.4, base: 0, tag: 'INFERSCALE', ink: 'TEAL', at: (w) => ({ x: run([[-3.1, -48], [0, -13.9], [0.9, -3], [2.2, 17.5], [3.4, 42], [20, 400]])(w), y: ROAD.deck, z: -17.4 }) },
    long: { len: 96, wid: 2.7, hei: 3.3, base: 0, tag: 'GOODS', ink: 'UMBER', at: (w) => ({ x: run([[-3.1, -41], [0, -14.1], [0.3, -13.75], [0.6, -13.65], [4.3, -13.65], [6, -7], [10, 12], [20, 62]])(w), y: ROAD.deck, z: -17.4 }) },
  };
  // both trains share the bridge's one line; west of it each has its own: how far off the middle line a train is at x
  const points = (which, x) => (which === 'short' ? 1 : -1) * 1.95 * ease(-8, -16.5, x);

  // ---------- him: calm walks and stops; between them the camera passes something and he is already there ----------
  // [from T, to T, x, z, x, z, face (radians; 0 looks north, PI/2 west), pose]
  const HIM = [
    [11.55, 13.0, -1.0, 11.6, -2.3, 9.9, 0.55, 'walk'], [13.0, 14.3, -2.3, 9.9, -2.3, 9.9, 0.5, 'watch'], [14.3, 16.2, -2.3, 9.9, -6.0, 7.15, 0.95, 'walk'], [16.2, 18.4, -6.0, 7.15, -6.0, 7.15, 1.3, 'umbrella'],
    [18.7, 19.9, -9.9, 2.6, -11.0, 0.9, 0.5, 'walk'], [19.9, 22.3, -11.35, 0.05, -11.35, 0.05, 0, 'meter'],
    [23.0, 24.2, -4.4, -10.9, -3.3, -13.2, -0.4, 'walk'], [24.2, 26.1, -3.2, -13.6, -3.2, -13.6, -0.35, 'lever'],
    [26.4, 27.2, 0.0, -14.0, 0.75, -15.0, -0.8, 'walk'], [27.2, 28.9, 0.85, -15.2, 0.85, -15.2, -1.2, 'pole'],
    [30.4, 31.5, 6.3, 4.9, 8.1, 4.55, -1.3, 'walk'], [31.5, 33.2, 8.45, 4.15, 8.45, 4.15, 0.1, 'chain'], [33.2, 34.3, 8.1, 5.0, 7.3, 6.2, 1.9, 'lean'], [34.3, 37.3, 7.0, 6.6, 7.0, 6.6, 2.6, 'watch'], [37.3, 39.2, 6.8, 7.0, 6.4, 7.6, PI, 'look'],
    [39.2, 41.7, 6.4, 7.6, 1.2, 25.4, PI, 'run'], [41.7, 42.3, 1.2, 25.4, 0.95, 27.1, 2.4, 'slide'], [42.3, 43.5, 0.95, 27.1, 0.95, 27.1, 1.2, 'mango'], [43.5, 46, 0.95, 27.1, 1.5, 27.6, 0.4, 'stand'],
    [51.0, 52.0, -3.3, -7.6, -1.55, -8.2, -1.7, 'walk'], [52.0, 60, -1.5, -8.2, -1.5, -8.2, 2.7, 'ledger'],
  ];
  const him = (T) => { for (const h of HIM) if (T >= h[0] && T < h[1]) { const lin = h[7] === 'walk' || h[7] === 'run', u = lin ? inv(h[0], h[1], T) : ease(h[0], h[1], T), x = mix(h[2], h[4], u), z = mix(h[3], h[5], u); return { x, z, y: slope(z), face: h[6], pose: h[7], t: T - h[0], d: h[1] - h[0], u, way: hypot(h[4] - h[2], h[5] - h[3]) * u }; } return null; };

  // ---------- the camera: [T, eye x y z, looks at x y z, lens (vertical, 1440 x 900), roll] ----------
  const CAM = [
    [2.4, 0.4, 13, 47, 0.4, 9, 30, 52, 0], [3.0, 0.4, 8.4, 45.4, 0.3, 3, 32, 54, 0], [3.7, 0.9, 1.9, 42.6, -0.1, 2.0, 30, 58, -2],
    [4.6, 1.75, 1.25, 36.2, -0.1, 1.35, 27, 58, -3], [5.5, -0.9, 0.95, 21.6, -0.4, 1.35, 8, 58, 3], [6.35, 0.4, 0.75, 12.6, 6.5, 2.3, 1.6, 60, 4], [7.1, -1.2, 1.0, 7.2, -9, 1.2, -2.2, 60, -4], [7.9, -0.4, 1.35, 1.0, 1.9, 2.2, -12, 58, 2],
    [8.7, -2.6, 3.9, -5.4, -8, 8.4, -18.5, 58, 2], [9.5, -1.6, 5.2, -1.5, -2.5, 16, -34, 56, 0], [10.35, 0.1, 1.7, 11.5, 0.3, 4.0, -12, 57, 0], [11.0, 0.5, 0.5, 14.4, -0.3, 2.75, -8, 57, 0],
    [12.0, 0.45, 0.42, 14.1, -0.5, 2.3, -8, 56, 0], [12.9, 0.1, 0.62, 13.2, -1.4, 1.9, -4, 52, 0], [13.6, -1.25, 1.34, 10.75, -2.5, 1.18, 9.45, 38, 0], [14.3, -1.0, 1.42, 11.0, -2.75, 1.25, 9.2, 40, 0],
    [15.4, -2.1, 1.3, 11.3, -5.0, 1.25, 6.6, 46, 1], [16.4, -3.2, 1.05, 9.7, -7.3, 0.95, 6.1, 46, 0], [17.9, -4.1, 1.2, 9.0, -7.7, 1.25, 5.9, 44, 0], [18.7, -6.4, 1.55, 4.9, -10.5, 1.3, 0.2, 50, -2],
    [19.8, -8.0, 1.5, 2.3, -11.6, 1.2, -0.9, 46, 0], [21.0, -9.9, 1.42, -0.1, -11.85, 1.16, -0.95, 36, 0], [22.2, -9.6, 1.5, 0.3, -11.6, 1.2, -0.95, 40, 0], [23.0, -5.6, 1.9, -5.6, -3.4, 1.8, -14, 54, 3],
    [24.1, -4.8, 1.5, -10.4, -2.7, 1.9, -15.0, 50, 0], [25.0, -4.9, 1.2, -10.8, -4.0, 4.4, -16.0, 56, 0], [25.9, -4.6, 1.3, -10.6, -7.2, 7.6, -17.4, 54, 0], [26.7, -1.7, 1.8, -10.4, 0.8, 2.2, -15.6, 52, 0],
    [27.6, -1.5, 1.35, -12.2, 1.6, 3.3, -14.9, 56, 0], [28.6, -1.3, 1.5, -11.6, 1.9, 3.5, -14.0, 56, 0], [29.3, 0.35, 1.25, -5.0, 1.2, 1.2, 1.0, 58, -3], [29.9, 0.9, 0.62, -0.6, 2.6, 0.7, 4.0, 60, -5], [30.3, 1.0, 0.7, 4.6, 5.4, 0.95, 4.2, 58, -2], [30.7, 3.2, 0.9, 6.3, 7.5, 1.3, 4.2, 54, 2],
    [31.4, 5.6, 1.35, 7.5, 8.7, 1.5, 3.4, 48, 0], [32.7, 6.2, 1.5, 7.0, 8.9, 1.7, 2.9, 42, 0], [33.6, 5.0, 1.55, 8.6, 7.4, 1.5, 5.8, 44, 0], [34.4, 5.9, 1.4, 7.9, 6.9, 1.2, 6.55, 34, 0], [35.6, 6.15, 1.36, 7.55, 6.87, 1.2, 6.62, 30, 0],
    [36.2, 5.4, 1.7, 8.9, 3.0, 2.0, 18.0, 50, 0], [37.0, 5.0, 1.75, 9.3, 0.6, 2.0, 27.0, 34, 0], [37.8, 5.2, 1.66, 9.5, 6.7, 1.58, 7.2, 40, 0], [39.1, 5.75, 1.63, 8.9, 6.42, 1.62, 7.6, 34, 0],
    [40.0, 4.4, 1.35, 14.6, 5.2, 1.35, 9.6, 50, 0], [41.0, 1.0, 1.7, 26.0, 2.6, 1.6, 18.5, 52, 2], [41.9, -1.25, 1.85, 29.7, 0.6, 1.75, 26.4, 50, 0], [42.6, -0.55, 2.35, 28.9, 0.32, 2.0, 27.15, 38, 0], [43.0, -0.4, 2.45, 30.0, 0.15, 1.95, 25.0, 48, 0],
    [43.7, -0.1, 2.9, 30.6, 0.1, 1.9, 12, 48, 0], [44.5, -0.2, 2.7, 27.4, 1.1, 2.1, 5, 40, 0], [45.4, -0.1, 2.5, 23.6, 0.9, 2.2, 3, 38, 0], [46.2, -0.3, 2.3, 20.0, -0.4, 2.2, 0, 40, 0], [47.0, -0.2, 1.9, 15.2, 0.2, 4.4, -12, 48, 0],
    [48.0, -0.1, 1.55, 10.4, 0.9, 1.7, -2, 46, 0], [49.0, 0.0, 1.42, 5.4, 0.1, 1.25, -2, 46, 0], [49.9, 0.0, 1.35, 2.7, 0.0, 1.2, -4, 48, 0], [50.6, -0.1, 1.45, -0.9, -0.2, 1.7, -10, 50, 0], [51.4, -0.4, 1.5, -3.2, -1.6, 1.6, -9.5, 48, 0],
    [52.2, -0.75, 1.55, -5.6, -1.55, 1.42, -8.3, 36, 0], [53.2, -1.05, 1.5, -6.6, -1.5, 1.32, -8.15, 28, 0], [54.1, -0.8, 1.6, -5.9, -1.5, 1.62, -8.2, 34, 0], [55.0, -0.6, 8.6, -5.4, -0.2, 14.5, -26, 48, 0], [56.2, 0, 15.4, -4.0, 0, 19.0, -34, 44, 0], [58.3, 0, 16, -4.9, 0, 19.4, -34, 43, 0], [60, 0, 16, -4.9, 0, 19.4, -34, 43, 0],
  ];
  // a phone stands up: wider lens, and where a tall frame needs another place, its own moment
  const TALL = { 11.0: [0.4, 0.55, 16.4, -0.1, 3.9, -8, 66], 12.0: [0.3, 0.45, 15.6, -0.8, 3.2, -6, 66], 12.9: [-0.2, 0.62, 14.2, -1.8, 2.4, 0, 62], 37.8: [5.3, 1.6, 10.1, 6.6, 1.5, 7.3, 50], 39.1: [5.75, 1.62, 9.4, 6.42, 1.55, 7.6, 46], 45.4: [-0.6, 2.5, 25.4, 0.5, 2.6, 3, 50], 55.0: [-0.3, 9, -3, 0, 15, -26, 64], 56.2: [0, 16, 4, 0, 19.6, -34, 62], 58.3: [0, 16, 3, 0, 19.8, -34, 61], 60: [0, 16, 3, 0, 19.8, -34, 61] };
  const wide = keys(CAM), tall = keys(CAM.map((k) => { const t = TALL[k[0]]; return t ? [k[0], ...t, k[8]] : [...k.slice(0, 7), k[7] + 15, k[8]]; }));
  const camera = (T, phone) => (phone ? tall : wide)(T);

  root.Second = Object.assign(root.Second || {}, { MARK, world, slope, ROAD, V, points, him, HIM, camera, CAM, keys, boyAt: boy, M: { clamp, mix, inv, ease, PI, TAU } });
})(typeof self !== 'undefined' ? self : globalThis);
