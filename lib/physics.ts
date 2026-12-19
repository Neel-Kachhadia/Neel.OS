/**
 * The people's physics (lib/people): only for people drawn on screen, only on the WebGL tiers (reduced motion and Still draw them at
 * rest). Everything is in body units (height 1, up +v, toward the face +u), so it is the same at any size.
 *
 * - Body: where each person is from frame to frame gives his velocity and acceleration (screen px / h); turning round takes ~0.35 s
 *   (the arms lag behind the turn); starting and stopping lean the body against the change, as weight does.
 * - Cloth: chains of points (a coat's tails, a dhoti's pleats, a sari's pallu, a dupatta, a strap) hang from a point on the body,
 *   pulled toward their rest shape, swung by gravity and by the body's own acceleration (inertia), with drag: follow-through.
 *   Verlet steps, fixed lengths between points. High tier 6 segments, Mid 3.
 * - Kicks: a walker stopping short scuffs a little dust off the ground.
 */
type V = [number, number];

export type Chain = { p: V[]; q: V[]; seg: number };
export type Body = {
  X: number; Y: number; vx: number; vy: number; ax: number; seen: number;
  face: number; turn: number; was: number; lean: number; gait: number;
  chains: Map<string, Chain>; dust: { u: number; v: number; r: number; a: number; vu: number }[];
};
const bodies = new Map<string, Body>();
/** Cloth segments per chain (6 on High, 3 on Mid); set by the room from the engine's tier. */
export const quality = { segs: 6, calm: false };

/** The person's body this frame (made on first sight), stepped from his new feet position. Bodies not seen for 4 s are dropped. */
export function body(id: string, X: number, Y: number, h: number, face: number, dt: number, gait: number, now: number): Body {
  let b = bodies.get(id);
  if (!b || now - b.seen > 1) { b = { X, Y, vx: 0, vy: 0, ax: 0, seen: now, face, turn: 1, was: face, lean: 0, gait, chains: b?.chains ?? new Map(), dust: [] }; bodies.set(id, b); }
  if (dt <= 0) { b.seen = now; return b; } // (no time passed: he stays exactly as he was; a held clock draws the same frame twice)
  const d = Math.max(1e-3, Math.min(0.1, dt)), vx = (X - b.X) / h / d, vy = (Y - b.Y) / h / d;
  // (screen px per second into body heights per second, smoothed: a frame's jitter is not a push)
  const ax = (vx - b.vx) / d; b.ax += (Math.max(-30, Math.min(30, ax)) - b.ax) * Math.min(1, d * 10);
  b.vx += (vx - b.vx) * Math.min(1, d * 14); b.vy += (vy - b.vy) * Math.min(1, d * 14); b.X = X; b.Y = Y; b.seen = now;
  if (face !== b.face) { b.was = b.face; b.face = face; b.turn = 0; } b.turn = Math.min(1, b.turn + d / 0.35);
  // weight: the body leans into a start and back from a stop (radians, toward the face), easing back upright
  const want = quality.calm ? 0 : Math.max(-0.12, Math.min(0.12, b.ax * face * 0.012));
  b.lean += (want - b.lean) * Math.min(1, d * 6);
  // a stop: a walker's gait falling fast while he was moving scuffs a little dust (a few motes thrown forward off the front foot)
  if (!quality.calm && b.gait > 0.6 && gait < b.gait - 0.12 * d * 60 && Math.abs(b.vx) > 0.05) for (let i = 0; i < 4; i++) b.dust.push({ u: 0.06 + i * 0.02, v: 0.01, r: 0.012 + 0.008 * Math.random(), a: 0.5, vu: 0.08 + 0.1 * Math.random() });
  b.gait = gait;
  b.dust = b.dust.filter((p) => { p.a -= d * 0.9; p.u += p.vu * d; p.v += d * 0.03; p.r += d * 0.03; return p.a > 0; });
  for (const [k, v] of bodies) if (now - v.seen > 4) bodies.delete(k);
  return b;
}

/**
 * A chain hanging from `anchor` along its `rest` shape (points from the anchor, body units; its length is the rest shape's), stepped
 * by `dt`. `stiff` pulls each point back toward its rest place (0 limp .. 1 stiff), `swing` scales the body's inertia on it.
 */
export function chain(b: Body | null, key: string, anchor: V, rest: V[], dt: number, o: { stiff?: number; swing?: number; t?: number } = {}): V[] {
  const n = Math.max(2, Math.min(rest.length - 1, quality.segs)), R = resample(rest, n), at = (i: number): V => [anchor[0] + R[i][0], anchor[1] + R[i][1]];
  if (!b || quality.calm || dt <= 0) return R.map((_, i) => at(i));
  let c = b.chains.get(key);
  if (!c || c.p.length !== n + 1) { c = { p: R.map((_, i) => at(i)), q: R.map((_, i) => at(i)), seg: 0 }; b.chains.set(key, c); }
  const d = Math.min(0.033, dt), k = o.stiff ?? 0.35, sw = o.swing ?? 1, damp = 0.9;
  // the forces in body units: gravity (a person ~1.7 m: 9.8 m/s² is ~5.8 heights/s²), the body's acceleration felt backward, a breath of air
  const g: V = [-b.ax * b.face * 0.09 * sw - b.vx * b.face * 0.6 * sw, -5.8 * 0.08 + 0.02 * Math.sin((o.t ?? 0) * 1.7 + key.length)];
  c.p[0] = at(0); c.q[0] = at(0);
  for (let i = 1; i <= n; i++) {
    const p = c.p[i], q = c.q[i], r = at(i), vx = (p[0] - q[0]) * damp, vy = (p[1] - q[1]) * damp;
    c.q[i] = [p[0], p[1]];
    const f: V = [g[0] * (i / n) + (r[0] - p[0]) * k * 60, g[1] * (i / n) * 0.2 + (r[1] - p[1]) * k * 60];
    c.p[i] = [p[0] + vx + f[0] * d * d * 9, p[1] + vy + f[1] * d * d * 9];
  }
  // lengths kept (two passes, from the anchor down)
  const L = R.slice(1).map((r, i) => Math.hypot(r[0] - R[i][0], r[1] - R[i][1]));
  for (let pass = 0; pass < 2; pass++) for (let i = 1; i <= n; i++) {
    const a = c.p[i - 1], p = c.p[i], dx = p[0] - a[0], dy = p[1] - a[1], l = Math.hypot(dx, dy) || 1e-6, e = L[i - 1] / l;
    c.p[i] = [a[0] + dx * e, a[1] + dy * e];
  }
  return c.p.map((p) => [p[0], p[1]] as V);
}
/** `pts` resampled to n segments of equal length (the rest shape, at the tier's detail). */
function resample(pts: V[], n: number): V[] {
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const T = L.at(-1)!, out: V[] = []; let j = 1;
  for (let i = 0; i <= n; i++) { const d = (T * i) / n; while (j < pts.length - 1 && L[j] < d) j++; const t = (d - L[j - 1]) / (L[j] - L[j - 1] || 1); out.push([pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * t, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * t]); }
  return out;
}
/** Tests: how many bodies the physics is keeping (people on screen recently). */
export const tracked = () => bodies.size;
