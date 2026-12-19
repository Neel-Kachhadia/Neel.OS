/**
 * The illustrated broker (prototype-feel, BharatTerminal): a drawn figure, not the block sprites. A white khadi kurta to the knee,
 * a dhoti wrapped to the mid-shin, a Gandhi cap, chappals. Built on a small bone rig (hips, knees, ankles; spine with the lean;
 * shoulders, elbows, wrists; neck and head) solved each frame from the same options as lib/sprites person (Who): walk phase and
 * gait, the signal (raise, palm, fingers), the shout, the pad and pen, a handshake's grip, the lean. Cloth is shaped around the
 * bones (the kurta's hem and the dhoti's tubes follow the thighs and shins) and folded with ink strokes; every part is outlined in
 * ink and shaded by hatching on the side away from the window (world left), lines that follow the part's form. Hands have five
 * fingers of three joints each, so the ring's signs read: palm in to buy, palm out to sell, the fingers held up for the quantity.
 *
 * Everything is in body units (height 1, feet at 0, up is +v, toward his face is +u) and drawn through one canvas transform.
 * `hand()` is exported for the comic close-up (components/bt-closeup), the same drawing at any size.
 */
import { feetAt, hash, recordFeet, C, type Who, type Drawn } from './sprites';

type V = [number, number];
const INK = '#16201C', PAPER = '#DDE4D6', SHADE = '#B9C4B2';
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]], sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]], mul = (a: V, k: number): V => [a[0] * k, a[1] * k];
const len = (a: V) => Math.hypot(a[0], a[1]) || 1e-9, norm = (a: V): V => mul(a, 1 / len(a)), perp = (a: V): V => [-a[1], a[0]], lerp = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const rot = (a: V, r: number): V => [a[0] * Math.cos(r) - a[1] * Math.sin(r), a[0] * Math.sin(r) + a[1] * Math.cos(r)];
const mix = (a: string, b: string, t: number) => { const p = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `#${A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('')}`; };

/** Two-bone IK: the middle joint for a limb from `a` reaching `b` (lengths l1, l2), bent to the side `bend` (+1: left of a->b). */
function ik(a: V, b: V, l1: number, l2: number, bend: number): [V, V] {
  let d = sub(b, a), L = len(d); const max = (l1 + l2) * 0.999; if (L > max) { d = mul(norm(d), max); L = max; b = add(a, d); }
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), y = Math.sqrt(Math.max(0, l1 * l1 - x * x)), u = norm(d);
  return [add(add(a, mul(u, x)), mul(perp(u), y * bend)), b];
}

/** A smooth closed (or open) curve through points (Catmull-Rom as Béziers) into a path. */
function curve(p: Path2D, pts: V[], closed = true, start = true) {
  const n = pts.length, at = (i: number) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  if (start) p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    p.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  if (closed) p.closePath(); return p;
}
/** A tube along a chain of points with a width at each: its outline, as one closed shape. */
function tube(pts: V[], w: number[]): V[] {
  const L: V[] = [], R: V[] = [];
  pts.forEach((p, i) => { const d = norm(sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)])), n = perp(d); L.push(add(p, mul(n, w[i] / 2))); R.push(add(p, mul(n, -w[i] / 2))); });
  return [...L, ...R.reverse()];
}
const bbox = (pts: V[]) => { let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity; for (const [x, y] of pts) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d]; };

/** What the drawing needs from the canvas: the ink width, the hatch spacing (both in body units, never under a screen px), mono. */
type Pen = { x: CanvasRenderingContext2D; lw: number; sp: number; mono?: string; light: V; px?: number; trace?: HandTrace[]; /** flat inks and outlines only (no hatching): small figures redrawn every frame */ plain?: boolean };
/** What a close-up hand drew (tests: the fingers held up per sign, in hand space). */
export type HandTrace = { extended: number[]; folded: number[]; tips: V[]; F: number[][]; thumb: 'tucked' | 'out'; view: 'palm' | 'back' }; // px: screen px per unit (the hand's detail)

/** Fill a part, hatch its shadow side (the band the light does not reach: the shape less itself moved toward the light), outline it. */
function part(P: Pen, pts: V[], fill: string, o: { hatch?: number; ang?: number; deep?: number; line?: number; open?: boolean } = {}) {
  const { x } = P, path = curve(new Path2D(), pts, true);
  x.fillStyle = P.mono ?? fill; x.fill(path); if (P.mono) return path;
  if (o.hatch && !P.plain) shadeIn(P, path, bbox(pts), o.hatch, o.ang ?? 0.9, o.deep ?? 0);
  if (o.line !== 0) { x.strokeStyle = INK; x.lineWidth = P.lw * (o.line ?? 1); x.lineJoin = 'round'; x.stroke(path); }
  return path;
}
/** Hatching on the side away from the light: lines at `ang` (radians, body space) through the part's shadow band `d` deep; a second
 *  set crossing them where it is deepest (`deep`, a share of d). */
function shadeIn(P: Pen, path: Path2D, bb: number[], d: number, ang: number, deep: number) {
  const { x } = P, [a, b, c, e] = bb, pad = 0.05, big = new Path2D(); big.rect(a - pad - 1, b - pad - 1, c - a + 2 * pad + 2, e - b + 2 * pad + 2);
  const lines = (dd: number, an: number, sp: number) => {
    x.save(); x.clip(path); const sh = mul(P.light, dd), m = new Path2D(); m.addPath(big); m.addPath(path, new DOMMatrix([1, 0, 0, 1, sh[0], sh[1]])); x.clip(m, 'evenodd');
    const cx = (a + c) / 2, cy = (b + e) / 2, R = Math.hypot(c - a, e - b) / 2 + 0.01, dir: V = [Math.cos(an), Math.sin(an)], nn = perp(dir);
    x.beginPath(); for (let s = -R; s <= R; s += sp) { const o = add([cx, cy], mul(nn, s)); x.moveTo(o[0] - dir[0] * R, o[1] - dir[1] * R); x.lineTo(o[0] + dir[0] * R, o[1] + dir[1] * R); }
    x.strokeStyle = INK; x.lineWidth = P.lw * 0.5; x.stroke(); x.restore(); };
  lines(d, ang, P.sp); if (deep) lines(d * deep, ang + 1.1, P.sp * 1.15);
}
/** A tapered ink stroke along points (a fold, a crease, a brow): widest in the middle. */
function ink(P: Pen, pts: V[], w: number, taper = 1) {
  if (P.mono || pts.length < 2) return; const { x } = P, L: V[] = [], R: V[] = [], n = pts.length;
  pts.forEach((p, i) => { const t = i / (n - 1), k = (1 - taper) + taper * Math.pow(Math.sin(Math.PI * Math.max(0.08, Math.min(0.92, t))), 0.7), d = norm(sub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)])), q = perp(d); L.push(add(p, mul(q, (w * k) / 2))); R.push(add(p, mul(q, (-w * k) / 2))); });
  x.fillStyle = INK; x.fill(curve(new Path2D(), [...L, ...R.reverse()], true));
}
const dot = (P: Pen, p: V, r: number, c = INK) => { if (P.mono) return; P.x.fillStyle = c; P.x.beginPath(); P.x.ellipse(p[0], p[1], r, r, 0, 0, 7); P.x.fill(); };

export type HandPose = { view: 'palm' | 'back'; curl: number[]; thumb: number; spread?: number };
/** A signalling hand: `n` fingers held up (index first; 5 = the open hand, 0 = a fist), the rest folded, the thumb across them unless all five. */
export const sign = (n: number, palm: 'in' | 'out'): HandPose => ({ view: palm === 'out' ? 'palm' : 'back', curl: [0, 1, 2, 3].map((i) => (i < n ? 0 : 1)), thumb: n >= 5 ? 0 : 1, spread: n >= 5 ? 0.16 : n > 1 ? 0.07 : 0 });
export const RELAXED: HandPose = { view: 'back', curl: [0.28, 0.34, 0.4, 0.46], thumb: 0.35, spread: 0.02 };
export const GRIP: HandPose = { view: 'back', curl: [0.75, 0.8, 0.85, 0.9], thumb: 0.55, spread: 0 };

/** A capsule along a chain of points: widths at each, a round end at the last (and at the first if `round0`). */
function capsule(pts: V[], w: number[], round0 = false): V[] {
  const n = pts.length, L: V[] = [], R: V[] = [];
  pts.forEach((p, i) => { const d = norm(sub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)])), q = perp(d); L.push(add(p, mul(q, w[i] / 2))); R.push(add(p, mul(q, -w[i] / 2))); });
  const arc = (c: V, d: V, r: number): V[] => { const a0 = Math.atan2(d[1], d[0]); return [1.25, 0.75, 0.25, -0.25, -0.75, -1.25].map((k) => add(c, mul([Math.cos(a0 + k), Math.sin(a0 + k)], r))); };
  const dEnd = norm(sub(pts[n - 1], pts[n - 2])), dStart = norm(sub(pts[0], pts[1]));
  return [...L, ...arc(pts[n - 1], dEnd, w[n - 1] / 2), ...R.reverse(), ...(round0 ? arc(pts[0], dStart, w[0] / 2) : [])];
}

/**
 * A hand: the wrist at `w`, pointing along `ang` (radians), `L` long (the wrist's crease to the tip of the middle finger), in the
 * pen's units. Hand space: x across the palm (the thumb's side +, or - with `side` -1), y along the fingers. The palm with the thumb's
 * mound; four fingers of three joints and the thumb of two, round at the tips. A finger's joints bend in turn: seen face on, a bent
 * finger foreshortens; folded, it lies over the palm (seen from the palm) or shows only its knuckle (seen from the back), and a
 * tucked thumb crosses the folded fingers. Nails on the back, creases on the palm, ink outlines, hatching on the shadow side.
 */
export function hand(P: Pen, w: V, ang: number, L: number, pose: HandPose, skin: string, side = 1) {
  const fw = (v: V): V => add(w, rot([v[0] * L * side, v[1] * L], ang - Math.PI / 2));
  const back = pose.view === 'back', palmC = mix(skin, '#E2B48E', 0.34), nail = mix(skin, '#E8CDB4', 0.55), hz = 0.075 * L;
  // at room size (a hand under ~18 px long) the fingers cannot each be drawn: the hand is its silhouette, the palm and the fingers in
  // one mitten (shortened as they curl), the thumb apart, the fingers' gaps inked where there is room for them
  const S = L * (P.px ?? 1e3);
  if (S < 18) {
    const c = [0, 1, 2, 3].reduce((a, i) => a + Math.max(0, Math.min(1, pose.curl[i] ?? 0)), 0) / 4, fl = 0.5 - c * 0.3, sp = (pose.spread ?? 0.03) * 0.6;
    const m: V[] = [[-0.15, 0], [0.13, 0], [0.19, 0.16], [0.2, 0.5], [0.19 + sp, 0.5 + fl * 0.8], [0.1 + sp * 0.5, 0.5 + fl], [0.0, 0.5 + fl * 1.04], [-0.1 - sp * 0.5, 0.48 + fl * 0.92], [-0.18 - sp, 0.45 + fl * 0.6], [-0.2, 0.3], [-0.17, 0.06]];
    part(P, m.map(fw), back ? skin : palmC, { hatch: S > 9 ? hz * 0.7 : 0, ang, line: 0.85 });
    if (S > 9 && c < 0.6) for (const gx of [0.1, 0.0, -0.1]) ink(P, [fw([gx, 0.5 + fl * 0.3]), fw([gx + sp * (gx * 6), 0.5 + fl * 0.95])], 0.012 * L, 0.9);
    const t = Math.max(0, Math.min(1, pose.thumb)), tip: V = lerp([0.33, 0.38], [0.05, 0.34], t);
    part(P, capsule([[0.12, 0.14], lerp([0.25, 0.27], [0.12, 0.26], t), tip], [0.15, 0.12, 0.1]).map(fw), skin, { line: 0.8 });
    return;
  }
  // the fingers: index, middle, ring, little (base on the knuckle line x, y; width; length; fan angle toward the thumb's side).
  // Lengths differ (the middle longest, the little shortest); widths slim, so a raised finger never merges with its neighbour.
  const F = [[0.125, 0.5, 0.074, 0.37, 0.11], [0.04, 0.522, 0.078, 0.41, 0.03], [-0.048, 0.506, 0.072, 0.385, -0.06], [-0.13, 0.462, 0.06, 0.3, -0.15]];
  const curl = (i: number) => Math.max(0, Math.min(1, pose.curl[i] ?? 0));
  const folded = [0, 1, 2, 3].filter((i) => curl(i) > 0.6), open = [0, 1, 2, 3].filter((i) => curl(i) <= 0.6);
  const fan = 0.5 + (pose.spread ?? 0.03) * 4, tuck = Math.max(0, Math.min(1, pose.thumb));
  const draw = (pts: V[], col: string, o: { hatch?: number; deep?: number; line?: number; a?: number } = {}) => part(P, pts.map(fw), col, { hatch: o.hatch ?? hz * 0.6, ang: ang + (o.a ?? 0) * side, deep: o.deep, line: o.line ?? 0.8 });
  const crease = (pts: V[], k = 1) => ink(P, pts.map(fw), 0.009 * L * k, 0.9);
  const tips: V[] = [];
  const finger = (i: number) => {
    const [bx, by, fwd, fl, fa] = F[i], c = curl(i);
    if (c > 0.6) {
      if (!back) { // folded toward us: the bent finger lies over the top of the palm, its rounded knuckle no higher than the knuckle line
        const pts: V[] = [[bx, by - 0.03], [bx * 0.96, by - 0.11], [bx * 0.92, by - 0.19]];
        draw(capsule(pts, [fwd * 1.12, fwd * 1.1, fwd * 1.02], true), skin, { hatch: hz * 0.45, deep: 0.25 });
        crease([[bx * 0.96 - fwd * 0.4, by - 0.095], [bx * 0.96, by - 0.103], [bx * 0.96 + fwd * 0.4, by - 0.095]], 0.8);
        part(P, capsule([[bx * 0.92, by - 0.17], [bx * 0.92, by - 0.2]], [fwd * 0.6, fwd * 0.56], true).map(fw), nail, { line: 0.45 });
        tips[i] = [bx * 0.92, by - 0.19]; return; }
      // from the back: only the knuckle's rounded bump shows over the knuckle line, turned away and in shadow
      draw(capsule([[bx, by - 0.07], [bx, by - 0.03]], [fwd * 1.16, fwd * 1.16], false), skin, { hatch: hz * 0.4, deep: 0.45 });
      tips[i] = [bx, by + 0.03]; return;
    }
    // held up (or half bent): three joints foreshortened by their bends, tapering to a round tip, fuller at each joint
    let p: V = [bx, by], a = fa * fan; const pts: V[] = [[bx, by - 0.05], p];
    [0.45, 0.31, 0.24].forEach((sl, j) => { const k = Math.cos(Math.min(1.45, [1.0, 2.5, 3.4][j] * c)); a += c * 0.04 * (i - 1.5); const q = add(p, mul([Math.sin(a), Math.cos(a)], sl * fl * Math.max(0.15, k)));
      if (j < 2) pts.push(lerp(p, q, 0.5)); p = q; pts.push(p); });
    tips[i] = p;
    const ws = [fwd * 1.04, fwd, fwd * 0.93, fwd * 0.92, fwd * 0.85, fwd * 0.83, fwd * 0.64];
    draw(capsule(pts, ws), skin, { hatch: hz * 0.45, a: a });
    const J = [pts[3], pts[5]], d = norm(sub(pts[6], pts[5])), n = perp(d);
    if (back) { // the nail on the last joint, the fine wrinkles over each joint
      const n0 = lerp(pts[5], pts[6], 0.42), n1 = add(pts[6], mul(d, -0.004));
      part(P, capsule([n0, n1], [fwd * 0.5, fwd * 0.44], true).map(fw), nail, { line: 0.45 });
      crease([add(n0, mul(n, fwd * 0.2)), add(n0, mul(d, -0.006)), add(n0, mul(n, -fwd * 0.2))], 0.4);
      J.forEach((q, j) => { for (let k = 0; k < 3 - j; k++) crease([add(q, add(mul(n, -fwd * 0.17), mul(d, k * 0.006 - 0.004))), add(q, mul(d, k * 0.006)), add(q, add(mul(n, fwd * 0.17), mul(d, k * 0.006 - 0.004)))], 0.42); });
    } else J.forEach((q) => crease([add(q, mul(n, -fwd * 0.34)), add(q, mul(d, -0.004)), add(q, mul(n, fwd * 0.34))], 0.65)); // the pad's creases
  };
  // the thumb: open, out from the mound at ~40 degrees; tucked, bent across the folded fingers (or the palm, for four), its nail toward us
  const fx = folded.length ? folded.reduce((s, i) => s + F[i][0], 0) / folded.length : -0.06, ty = folded.length && !back ? 0.36 : 0.3;
  const thumbPts = (): V[] => [lerp([0.15, 0.1], [0.13, 0.11], tuck), lerp([0.235, 0.22], [0.15, 0.24], tuck), lerp([0.29, 0.32], [(0.15 + fx) / 2 + 0.03, ty + 0.02], tuck), lerp([0.33, 0.41], [fx + 0.01, ty], tuck)];
  const thumb = () => {
    const t = thumbPts(), d = norm(sub(t[3], t[2]));
    draw(capsule(t, [0.15, 0.1, 0.086, 0.068]), skin, { hatch: hz * 0.45, a: -0.6 });
    crease([add(t[2], mul(perp(d), -0.036)), add(t[2], mul(perp(d), 0.036))], 0.6); // its joint
    if (back ? tuck < 0.5 : tuck > 0.5) part(P, capsule([lerp(t[2], t[3], 0.45), add(t[3], mul(d, -0.004))], [0.046, 0.042], true).map(fw), nail, { line: 0.45 });
  };
  // the palm (the back of the hand from behind): the heel at the wrist, the thumb's pad swelling out on its side, the knuckles'
  // arc, the little finger's fuller edge
  const palm: V[] = [[-0.13, 0], [0.1, 0], [0.165, 0.045], [0.21, 0.13], [0.212, 0.24], [0.19, 0.35], [0.17, 0.46], [0.13, 0.51], [0.05, 0.535], [-0.05, 0.52], [-0.13, 0.485], [-0.18, 0.42], [-0.196, 0.3], [-0.19, 0.15], [-0.165, 0.05]];
  if (back) {
    if (tuck > 0.5) thumb(); // tucked behind: only its side shows past the palm
    open.forEach(finger); draw(palm, skin, { hatch: hz * 0.55, deep: 0.35 }); folded.forEach(finger);
    // the tendons fanning to the knuckles, and each raised finger's knuckle
    for (const i of open) { crease([[F[i][0] * 0.45, 0.16], [F[i][0] * 0.92, 0.43]], 0.42); crease([[F[i][0] - F[i][2] * 0.3, F[i][1] - 0.03], [F[i][0], F[i][1] - 0.018], [F[i][0] + F[i][2] * 0.3, F[i][1] - 0.03]], 0.55); }
    if (tuck <= 0.5) thumb();
  } else {
    open.forEach(finger); if (tuck <= 0.5) thumb(); draw(palm, palmC, { hatch: hz * 0.45, deep: 0.3 });
    // the thumb's pad (its edge curving down to the wrist), the heart and head lines
    part(P, ([[0.2, 0.3], [0.17, 0.36], [0.1, 0.3], [0.06, 0.16], [0.07, 0.04], [0.12, 0.02], [0.175, 0.07], [0.205, 0.17]] as V[]).map(fw), mix(palmC, skin, 0.25), { hatch: hz * 0.5, ang: ang - 0.5 * side, line: 0 });
    crease([[0.17, 0.37], [0.09, 0.27], [0.055, 0.14], [0.07, 0.04]], 0.85); crease([[-0.18, 0.43], [-0.05, 0.45], [0.1, 0.42]], 0.75); crease([[-0.17, 0.33], [-0.02, 0.36], [0.13, 0.33]], 0.65);
    folded.forEach(finger); if (tuck > 0.5) thumb();
  }
  P.trace?.push({ extended: open.filter((i) => curl(i) < 0.3), folded, tips, F: F.map((f) => [f[0], f[1], f[2]]), thumb: tuck > 0.5 ? 'tucked' : 'out', view: pose.view });
}

/** Sizes of the rig (body heights). */
const THIGH = 0.238, SHIN = 0.236, ANKLE = 0.034, UPPER = 0.168, FORE = 0.152, HANDL = 0.098;

/**
 * Draw the broker with his feet at (X, Y) screen px, `h` px tall, as Who says (the same as lib/sprites person). Returns where his
 * hands are (screen px). `look` (-1..1, toward the screen's right) turns his head and eyes toward that side.
 */
export function broker(x: CanvasRenderingContext2D, X: number, Y: number, h: number, w: Who): Drawn {
  if (!w.mono) recordFeet(x, X, Y, h, w);
  const face = w.face ?? 1, t = w.t ?? 0, seed = w.seed ?? 10, pose = w.pose ?? 'stand', walk = pose === 'walk', gw = walk ? Math.max(0, Math.min(1, w.gait ?? 1)) : 0;
  // the rim: his silhouette in the warm light, a hair to each side and above, under him (as person)
  if (w.rim && !w.mono) { const a = x.globalAlpha, d = Math.max(1.2, h * 0.012) * Math.max(1, w.rim); x.globalAlpha = a * Math.min(0.9, 0.6 * w.rim); /* (over 1: the room first action, J01: warmer, wider) */ for (const [ox, oy] of [[-d, 0], [d, 0], [0, -d]]) broker(x, X + ox, Y + oy, h, { ...w, rim: 0, mono: '#F4DFA0' }); x.globalAlpha = a; }
  const skin = w.skin ?? '#7A5236', cloth = w.mono ?? PAPER, dh = w.mono ?? (w.dhoti ?? PAPER);
  const P: Pen = { x, lw: Math.max(0.0052, 1.05 / h), sp: Math.max(0.0085, 2.3 / h), mono: w.mono, light: norm([-face, 0.45]), px: h };
  const ft = walk ? feetAt(w.phase ?? 0, gw) : null;
  const breath = 0.005 * Math.sin((t / 3.6 + hash(seed, 3)) * Math.PI * 2), bob = ft ? (1 - Math.abs(ft.near.u - ft.far.u) / 0.28) * 0.01 * gw : 0;
  const sway = walk || w.grip ? 0 : 0.012 * Math.sin((t / 8.5 + hash(seed, 4)) * Math.PI * 2);
  // the legs: feet planted (or stepping), hips over them, knees bent forward
  const fN: V = ft ? [ft.near.u, ft.near.lift] : [0.042, 0], fF: V = ft ? [ft.far.u, ft.far.lift] : [-0.03, 0];
  const pel: V = [sway, 0.5 + bob], hN = add(pel, [0.03, -0.004]), hF = add(pel, [-0.036, 0.002]);
  const [kN, aN] = ik(hN, add(fN, [0.004, ANKLE]), THIGH, SHIN, -1), [kF, aF] = ik(hF, add(fF, [0.004, ANKLE]), THIGH, SHIN, -1);
  // the upper body: the lean turns it about the hips; the breath lifts the chest
  const ln = w.lean ?? 0, up = (p: V): V => { const q = sub(p, pel); return add(pel, rot([q[0], q[1] * (q[1] > 0.1 ? 1 + breath : 1)], -ln)); };
  const sN = up([0.058, 0.79]), sF = up([-0.074, 0.795]), neck = up([0.006, 0.83]), headC = up([0.02, 0.918]);
  // the arms: where each hand goes (body space, before the lean), as person places them
  const swing = ft ? (ft.near.u / 0.14) * gw : 0, sc = w.scribble ?? 0, ra = Math.max(0, Math.min(1, w.raise ?? 0));
  let hNear: V = walk ? [0.07 - swing * 0.09, 0.5] : [0.068, 0.47], hFar: V = walk ? [-0.08 + swing * 0.09, 0.5] : [-0.09, 0.48];
  if (w.pad) { hFar = [0.03, 0.62]; hNear = [0.06 + 0.016 * Math.sin(t * 9 + seed) * sc, 0.655 + 0.008 * Math.sin(t * 13 + seed * 2) * sc]; }
  if (ra > 0) hNear = lerp(hNear, [0.17, 1.03], ra);
  if (w.grip) { const g: V = [(w.grip[0] - X) / (h * face), (Y - w.grip[1]) / h], q = rot(sub(g, pel), ln); hNear = add(pel, q); }
  const wN = up(hNear), wF = up(hFar);
  // (holding the pad at the chest the forearms come toward us: drawn shorter, foreshortened)
  const fs = w.pad ? 0.62 : 1, [eN] = ik(sN, wN, UPPER, FORE * fs, ra > 0.3 || w.pad ? -1 : 1), [eF] = ik(sF, wF, UPPER, FORE * fs, w.pad ? -1 : 1);
  const out: Drawn = { near: [X + wN[0] * h * face, Y - wN[1] * h], far: [X + wF[0] * h * face, Y - wF[1] * h], papers: [] };

  x.save(); x.translate(X, Y); x.scale(h * face, -h);
  if (!w.mono) { x.globalAlpha *= 0.32; x.fillStyle = INK; x.beginPath(); x.ellipse(0.005, 0, 0.11, 0.016, 0, 0, 7); x.fill(); x.globalAlpha /= 0.32; } // his shadow on the floor

  // the far arm, behind him: the sleeve to the wrist, the hand hanging or holding the pad
  const sleeve = (s: V, e: V, wr: V, col: string, wide = 1) => { const mid = lerp(s, e, 0.5); part(P, tube([s, mid, e, lerp(e, wr, 0.5), wr], [0.066 * wide, 0.058 * wide, 0.052 * wide, 0.047 * wide, 0.044 * wide]), col, { hatch: 0.03, ang: Math.atan2(e[1] - s[1], e[0] - s[0]) + 1.4, deep: 0.4 });
    // the cloth bunched at the elbow
    const d = norm(sub(wr, s)), n = perp(d); ink(P, [add(e, mul(n, 0.02)), add(e, add(mul(d, 0.012), mul(n, 0.004))), add(e, mul(n, -0.012))], 0.005); };
  const handAt = (wr: V, e: V, pz: ReturnType<typeof sign>, sd: number, k = 1) => hand(P, wr, Math.atan2(wr[1] - e[1], wr[0] - e[0]), HANDL * k, pz, skin, sd);
  const farArm = () => { sleeve(sF, eF, wF, mix(cloth, SHADE, w.pad ? 0.2 : 0.55)); if (w.pad) { const pad: V[] = [add(wF, [-0.02, 0.06]), add(wF, [0.075, 0.07]), add(wF, [0.08, -0.025]), add(wF, [-0.015, -0.035])]; part(P, pad, w.pad, { line: 0.8 }); out.papers.push({ poly: pad.map(([u, v]) => [X + u * h * face, Y - v * h]) as [number, number][], hand: out.far });
    for (let i = 0; i < 4; i++) ink(P, [add(pad[0], [0.012, -0.018 - i * 0.017]), add(pad[1], [-0.015, -0.018 - i * 0.017])], 0.0035, 0.3); }
  handAt(wF, eF, w.pad ? GRIP : RELAXED, -1, 0.95); };
  if (!w.pad) farArm(); // (holding the pad, the far arm comes across in front of him: drawn after the kurta)

  // the shins and feet (bare under the dhoti), far then near; chappals
  const leg = (hp: V, k: V, a: V, f: V, far: boolean) => { const col = far ? mix(skin, INK, 0.18) : skin;
    part(P, tube([lerp(k, a, 0.1), lerp(k, a, 0.6), a], [0.046, 0.04, 0.032]), col, { hatch: 0.02, ang: 0.2 });
    const toe = add(f, [0.075, 0.002]), heel = add(f, [-0.025, 0.002]);
    part(P, [heel, add(heel, [0, 0.03]), add(a, [0.018, 0.0]), add(toe, [-0.01, 0.018]), toe, add(toe, [0, -0.002])], col, { line: 0.9 });
    part(P, [add(heel, [-0.006, -0.004]), add(toe, [0.008, -0.004]), add(toe, [0.008, 0.006]), add(heel, [-0.006, 0.006])], '#3A2A1C', { line: 0.7 });
    ink(P, [add(a, [0.004, -0.012]), add(toe, [-0.03, 0.01])], 0.006); void hp; };
  leg(hF, kF, aF, fF, true); leg(hN, kN, aN, fN, false);
  // the dhoti: each leg in a loose tube of cloth to below the knee, wrapped (folds running up from the inside of the knee to the hip)
  const hem = (k: V, a: V) => lerp(k, a, 0.74);
  const dhotiLeg = (hp: V, k: V, a: V, far: boolean) => { const hm = hem(k, a), col = far ? mix(dh, SHADE, 0.5) : dh, kk = add(k, [0.008, 0]);
    const s = tube([add(hp, [0, 0.03]), lerp(hp, kk, 0.55), kk, lerp(kk, hm, 0.5), hm], [0.118, 0.108, 0.094, 0.088, 0.084]); part(P, s, col, { hatch: 0.03, ang: 1.15, deep: 0.35 });
    const d = norm(sub(kk, hp)), n = perp(d); // the wrap's folds and the sag behind the knee
    for (const f of [0.25, 0.5, 0.75]) ink(P, [add(lerp(kk, hm, 0.2), mul(n, 0.04)), add(lerp(hp, kk, 1 - f * 0.6), mul(n, -0.01)), add(lerp(hp, kk, 0.9 - f * 0.8), mul(n, -0.05))], 0.0065, 0.9);
    ink(P, [add(hm, mul(n, -0.05)), add(hm, add(mul(d, -0.008), mul(n, 0))), add(hm, mul(n, 0.05))], 0.005, 0.5); };
  dhotiLeg(hF, kF, aF, true); dhotiLeg(hN, kN, aN, false);
  // the pleated front of the dhoti, hanging from the waist between the knees, swinging a little behind the legs
  { const lag = ft ? (ft.near.u - ft.far.u) * 0.12 : 0, top: V = add(pel, [0.01, 0.02]), bot: V = add(lerp(kN, kF, 0.5), [0.01 - lag, -0.06]);
    const pl: V[] = [add(top, [-0.03, 0]), add(top, [0.035, 0]), add(bot, [0.04, 0.01]), add(bot, [0.022, -0.012]), add(bot, [0.004, 0.006]), add(bot, [-0.014, -0.012]), add(bot, [-0.03, 0.008])];
    part(P, pl, dh, { hatch: 0.02, ang: 1.5 }); for (const f of [0.25, 0.5, 0.75]) ink(P, [lerp(top, add(top, [0.035, 0]), f), lerp(add(bot, [-0.03, 0]), add(bot, [0.04, 0]), f)], 0.004, 0.8); }

  // the kurta: shoulders to the knee, loose, slit at the sides; the hem follows the thighs
  const hemN = add(lerp(hN, kN, 0.82), [0.06, 0]), hemF = add(lerp(hF, kF, 0.82), [-0.055, 0]), hemC = lerp(hemN, hemF, 0.5);
  const body: V[] = [up([0.028, 0.832]), up([0.05, 0.818]), up([0.078, 0.792]), up([0.084, 0.74]), up([0.078, 0.66]), up([0.074, 0.58]), up([0.084, 0.5]), add(hemN, [0.008, 0.02]), add(hemN, [-0.005, -0.004]), add(hemC, [0.01, -0.012]), add(hemF, [0.004, -0.006]), add(hemF, [-0.008, 0.02]), up([-0.096, 0.52]), up([-0.09, 0.62]), up([-0.094, 0.72]), up([-0.094, 0.79]), up([-0.06, 0.818]), up([-0.03, 0.833])];
  part(P, body, cloth, { hatch: 0.032, ang: 1.05, deep: 0.4 });
  // its folds: from the near armpit down across the chest, the drape down the front panel over the thighs, the placket and buttons
  ink(P, [up([0.075, 0.74]), up([0.05, 0.66]), up([0.035, 0.6])], 0.006); ink(P, [up([-0.085, 0.73]), up([-0.06, 0.65]), up([-0.05, 0.6])], 0.005);
  ink(P, [up([0.03, 0.52]), lerp(up([0.03, 0.5]), add(hemN, [-0.02, 0]), 0.5), add(hemN, [-0.025, 0.01])], 0.006); ink(P, [up([-0.03, 0.53]), lerp(up([-0.03, 0.5]), add(hemC, [-0.01, 0]), 0.5), add(hemC, [-0.012, 0.01])], 0.005);
  ink(P, [up([-0.06, 0.5]), up([-0.04, 0.47]), add(hemF, [0.02, 0.06])], 0.0045);
  ink(P, [up([0.022, 0.82]), up([0.02, 0.7])], 0.0045, 0.3); for (const v of [0.8, 0.765, 0.73]) { dot(P, up([0.028, v]), 0.0065, '#E9EDE4'); if (!P.mono) { x.strokeStyle = INK; x.lineWidth = P.lw * 0.6; x.beginPath(); const c0 = up([0.028, v]); x.ellipse(c0[0], c0[1], 0.0065, 0.0065, 0, 0, 7); x.stroke(); } }
  if (w.badge) { const b0 = up([0.05, 0.7]); part(P, [add(b0, [-0.012, 0.012]), add(b0, [0.012, 0.012]), add(b0, [0.012, -0.012]), add(b0, [-0.012, -0.012])], w.badge, { line: 0.7 }); }
  if (w.pad) farArm();
  // the collar: a band standing round the neck
  part(P, [up([-0.032, 0.818]), up([0.034, 0.815]), up([0.036, 0.835]), up([0.004, 0.84]), up([-0.034, 0.837])], cloth, { line: 0.9 });

  // the neck and the head, turned toward `look` and toward what he shouts at
  const lk = Math.max(-1, Math.min(1, w.look ?? 0)) * face, mo = Math.max(0, Math.min(1, w.mouth ?? 0));
  part(P, tube([neck, up([0.016, 0.868])], [0.05, 0.047]), mix(skin, INK, 0.12), { hatch: 0.01, ang: 1.2, line: 0.8 });
  x.save(); x.translate(headC[0], headC[1]); x.rotate(-ln * 0.6 + lk * 0.07 + 0.03 * Math.sin(t / 5 + seed)); head(P, skin, mo, lk, t, seed); x.restore();

  // the near arm, in front: hanging, writing, shaking a hand, or raised with the signal
  sleeve(sN, eN, wN, cloth, 1.02);
  const sig = ra > 0.55 && w.fingers !== undefined;
  if (sig) handAt(wN, eN, sign(w.fingers ?? 5, w.palm ?? 'in'), w.palm === 'out' ? 1 : -1, 1.06);
  else if (w.pad) { handAt(wN, eN, GRIP, 1); const tip = add(wN, [0.03, 0.035]); ink(P, [add(tip, [-0.03, -0.04]), tip], 0.007, 0.2); }
  else handAt(wN, eN, w.grip ? GRIP : RELAXED, 1);
  x.restore();
  return out;
}

/** The head in three-quarter view toward +u, centred at the origin (body units, ~0.13 chin to crown): skull and face in one
 *  outline (brow, the bridge of the nose, its tip, lips, chin, jaw), the ear behind the jaw, the features, the Gandhi cap. */
function head(P: Pen, skin: string, mo: number, lk: number, t: number, seed: number) {
  const f = lk * 0.005, hair = '#1A1512', blink = ((t + hash(seed, 9) * 5) % 4.3) < 0.12, jaw = mo * 0.014;
  const out: V[] = [[-0.05, 0.034], [-0.057, 0.004], [-0.052, -0.026], [-0.034, -0.044], [-0.014, -0.056 - jaw * 0.5], [0.012, -0.066 - jaw], [0.031, -0.064 - jaw], [0.041, -0.053 - jaw],
    [0.043, -0.045 - jaw * 0.7], [0.047, -0.038], [0.05, -0.03], [0.051 + f, -0.023], [0.059 + f, -0.017], [0.064 + f, -0.008], [0.058 + f, 0.004], [0.052 + f, 0.012], [0.056 + f, 0.023],
    [0.055, 0.04], [0.042, 0.056], [0.012, 0.066], [-0.024, 0.06]];
  part(P, out, skin, { hatch: 0.011, ang: 0.35, deep: 0 });
  // the ear, behind the jaw, and the hair at the temple and the nape under the cap
  part(P, [[-0.028, 0.012], [-0.018, 0.016], [-0.013, 0.004], [-0.016, -0.012], [-0.024, -0.02], [-0.031, -0.01], [-0.032, 0.004]], skin, { hatch: 0.006, line: 0.75 });
  ink(P, [[-0.024, 0.008], [-0.019, 0.0], [-0.022, -0.01]], 0.0028, 0.7);
  part(P, [[-0.054, 0.034], [-0.03, 0.036], [-0.034, 0.018], [-0.044, 0.004], [-0.056, 0.002]], hair, { line: 0.6 });
  part(P, [[-0.004, 0.035], [0.006, 0.034], [0.004, 0.018], [-0.003, 0.02]], hair, { line: 0 }); // the sideburn
  if (P.mono) { cap(P); return; }
  // the jaw's line and the cheekbone
  ink(P, [[-0.022, -0.024], [-0.004, -0.046], [0.02, -0.058]], 0.0026, 0.8); ink(P, [[0.008, -0.006], [0.02, -0.014]], 0.0024, 0.9);
  // the brows: thick, raised and drawn together when he shouts
  const br = mo * 0.005; ink(P, [[0.006 + f, 0.021 + br * 0.5], [0.02 + f, 0.027 + br], [0.04 + f, 0.023 + br * 0.4]], 0.0072); ink(P, [[0.047 + f, 0.022 + br * 0.4], [0.054 + f, 0.021]], 0.0052);
  // the eyes: the near one full, the far one narrow past the bridge of the nose; both turned toward lk
  if (blink) { ink(P, [[0.012 + f, 0.009], [0.022 + f, 0.006], [0.032 + f, 0.009]], 0.003); ink(P, [[0.046 + f, 0.008], [0.052 + f, 0.007]], 0.0025); }
  else { const e: V = [0.022 + f, 0.009], o = mo * 0.0015;
    part(P, [add(e, [-0.011, 0]), add(e, [-0.002, 0.0055 + o]), add(e, [0.01, 0.002]), add(e, [0.002, -0.0035 - o])], '#E3DFCF', { line: 0.6 });
    dot(P, add(e, [0.002 + lk * 0.004, 0.0008]), 0.0043, '#2A1D15'); dot(P, add(e, [0.0035 + lk * 0.004, 0.002]), 0.0012, '#F2EEE2');
    ink(P, [add(e, [-0.012, 0.0005]), add(e, [-0.002, 0.0068 + o]), add(e, [0.011, 0.0025])], 0.0034, 0.45); // the upper lid's heavy line
    ink(P, [add(e, [-0.008, 0.0095 + o]), add(e, [0.006, 0.009 + o])], 0.0014, 0.9); // the crease above it
    const e2: V = [0.051 + f, 0.009]; part(P, [add(e2, [-0.0045, 0]), add(e2, [0.001, 0.0045]), add(e2, [0.005, 0.001]), add(e2, [0.0005, -0.0028])], '#E3DFCF', { line: 0.5 });
    dot(P, add(e2, [0.0012 + lk * 0.002, 0.0006]), 0.0028, '#2A1D15'); }
  // the nose: the shadowed side of its bridge, the wing round the nostril, the nostril; the fold from it to the mouth
  ink(P, [[0.043 + f, 0.012], [0.046 + f, -0.002], [0.052 + f, -0.012]], 0.0024, 0.6);
  ink(P, [[0.044 + f, -0.008], [0.042 + f, -0.014], [0.047 + f, -0.019], [0.054 + f, -0.018]], 0.0038, 0.5); dot(P, [0.053 + f, -0.0165], 0.0021, '#2A1D15');
  ink(P, [[0.038 + f, -0.015], [0.035 + f, -0.027], [0.037 + f, -0.038]], 0.0028, 0.8);
  // the moustache, thick and trimmed; the mouth shut, or open mid-shout under it (teeth, the dark of it), the lower lip, the chin
  part(P, [[0.033 + f, -0.022], [0.044 + f, -0.019], [0.052 + f, -0.021], [0.058 + f, -0.025], [0.054 + f, -0.029], [0.045 + f, -0.027], [0.034 + f, -0.029]], hair, { line: 0.5 });
  if (mo > 0.08) { part(P, [[0.037 + f, -0.031], [0.052 + f, -0.03], [0.054 + f, -0.035 - jaw * 0.6], [0.047 + f, -0.043 - jaw], [0.038 + f, -0.038 - jaw * 0.7]], '#3B1614', { line: 0.75 });
    part(P, [[0.039 + f, -0.0315], [0.051 + f, -0.0305], [0.0505 + f, -0.034], [0.04 + f, -0.0345]], '#E6E2D2', { line: 0 }); }
  else { ink(P, [[0.037 + f, -0.033], [0.045 + f, -0.0325], [0.051 + f, -0.0345]], 0.0036); ink(P, [[0.04 + f, -0.039], [0.048 + f, -0.039]], 0.0022, 0.9); }
  ink(P, [[0.03 + f, -0.051 - jaw], [0.038 + f, -0.053 - jaw]], 0.0024, 0.7);
  cap(P);
}
/** The Gandhi cap: white khadi folded into a boat, low on the brow and tilted a little forward; its band, and the crown pinched to a
 *  crease along the top from the front peak to the back. */
function cap(P: Pen) {
  const c: V[] = [[-0.06, 0.028], [-0.02, 0.034], [0.02, 0.035], [0.056, 0.028], [0.066, 0.04], [0.071, 0.07], [0.058, 0.066], [0.03, 0.063], [0.0, 0.064], [-0.03, 0.068], [-0.056, 0.074], [-0.068, 0.08], [-0.066, 0.05]];
  part(P, c, P.mono ?? '#E8ECE2', { hatch: 0.014, ang: 1.65, deep: 0 });
  ink(P, [[-0.064, 0.047], [-0.02, 0.05], [0.03, 0.05], [0.066, 0.046]], 0.0034, 0.35); // where the band turns up into the crown
  ink(P, [[-0.06, 0.072], [-0.03, 0.066], [0.0, 0.0625], [0.03, 0.062], [0.06, 0.064]], 0.0026, 0.7); // the crown pinched to a crease
  ink(P, [[0.061, 0.05], [0.067, 0.066]], 0.0022, 0.6); ink(P, [[-0.062, 0.054], [-0.064, 0.072]], 0.0022, 0.6); // the folds at the peaks
}
/**
 * The close-up (the comic panel during his signal): his raised hand filling a W x H panel, the kurta's sleeve coming up from below,
 * the fingers for the quantity, palm toward us to sell or its back to buy, with a few ink strokes off it for the shout. `t` (s since
 * the panel opened) shakes the hand once, as he calls it.
 */
export function handPanel(x: CanvasRenderingContext2D, W: number, H: number, o: { fingers: number; palm: 'in' | 'out'; skin?: string; t: number }) {
  x.save(); x.beginPath(); x.rect(0, 0, W, H); x.clip(); x.fillStyle = '#C9D3BF'; x.fillRect(0, 0, W, H);
  x.translate(W / 2, H * 1.02); x.scale(H, -H);
  const P: Pen = { x, lw: 2.4 / H, sp: 4.6 / H, light: norm([0.6, 0.5]), px: H }, side = o.palm === 'out' ? 1 : -1;
  const shake = 0.06 * Math.sin(Math.min(o.t, 0.9) * 15) * Math.max(0, 1 - o.t / 0.9), wr: V = [0.03 * side, 0.2], ang = Math.PI / 2 + 0.1 * side + shake;
  // the shout: short strokes round the fingertips (drawn first, behind the hand)
  const c: V = add(wr, [0, 0.42]); for (let i = 0; i < 7; i++) { const a = Math.PI / 2 + (i - 3) * 0.36, r0 = 0.47, d: V = [Math.cos(a), Math.sin(a)]; ink(P, [add(c, mul(d, r0)), add(c, mul(d, r0 + 0.09 + 0.03 * (i % 2)))], 0.012); }
  // the sleeve: the kurta's cuff and forearm rising from the bottom edge, folds at the cuff
  const el: V = [0.14 * side, -0.14]; part(P, tube([el, lerp(el, wr, 0.55), add(wr, mul(norm(sub(el, wr)), 0.03))], [0.27, 0.25, 0.22]), PAPER, { hatch: 0.06, ang: 1.1, deep: 0.35 });
  const d = norm(sub(wr, el)), n = perp(d); for (const k of [0.15, 0.45]) ink(P, [add(lerp(el, wr, k), mul(n, 0.09)), add(lerp(el, wr, k + 0.08), mul(n, 0.02)), add(lerp(el, wr, k + 0.03), mul(n, -0.075))], 0.009);
  hand(P, wr, ang, 0.64, sign(Math.max(1, Math.min(5, o.fingers)), o.palm), o.skin ?? '#7A5236', side);
  x.restore();
}

export { C };
/** The drawing kit (lib/people: the illustrated people of every room share it). */
export { ik, curve, tube, part, shadeIn, ink, capsule, dot, bbox, INK, PAPER, SHADE, mix, add, sub, mul, len, norm, perp, lerp, rot };
export type { Pen, V };
