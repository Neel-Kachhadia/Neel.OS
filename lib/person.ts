// The people. Each is a real body (MakeHuman, CC0) that we built, dressed for Bombay of 1950 to 1960, posed by weight and lit ourselves in
// Blender; what the site draws is only the cut outlines we took from it, in our colours, with the same paper grain as everything else.
// public/people/<room>.json: for each person their colours and their poses; a pose is its pieces from back to front, each with its lit
// outlines and its shaded ones, and where the hands, the head and the feet are. Units: 1000 is his height; the feet stand at 0.
import { cut, dark, type XY } from './actor';
import { life } from './pace';
import { fromHints, hints, override } from './tier';
type Pose = { l: [string, number[][], number[][]][]; h: number[] };
/** A walk's measures, read from its own drawings (scripts/people/pin.py), in the same units, each per foot (near, far). s: how far he gets in
 *  one full cycle; mid: the moment (0..1) the foot stands right under him; half: how long it is down, either side of that; then for each
 *  drawing: t, where its toe is; e, how far the foot has to go to stand on its own mark; v, how much further until the next drawing; y, how
 *  far its sole has to come down to the ground; down: whether it carries him. */
export type Walk = { n: number; s: number; mid: number[]; half: number[]; t: number[][]; e: number[][]; v: number[][]; y: number[][]; down: number[][] };
export type Someone = { c: Record<string, string>; p: Record<string, Pose>; g?: Record<string, Walk> };
export type Crowd = Record<string, Someone>;
const got = new Map<string, Crowd>(), asked = new Map<string, Promise<Crowd>>();
/** The files give each outline as its first point and then the steps from it; here they become places. */
const unfold = (c: Crowd): Crowd => { for (const w of Object.values(c)) for (const q of Object.values(w.p)) for (const [, lit, dark] of q.l) for (const r of [...lit, ...dark]) for (let i = 2; i < r.length; i++) r[i] += r[i - 2]; return c; };
/** The people of a room, once they are here. */
export const folk = (room: string): Crowd | undefined => { const c = got.get(room); if (c) return c; const baked = (globalThis as { __people?: Record<string, Crowd> }).__people?.[room]; if (baked) got.set(room, unfold(baked)); return baked; };
/** In the Still version nobody walks, so it gets the standing drawings only (public/people/still, a quarter of the size); once the visitor turns
 *  movement on, the rest follows and takes their place. */
const MOVERS = ['street', 'artc', 'inferscale', 'fleetright'], few = new Set<string>(); let calm = typeof window !== 'undefined' && (override() ?? fromHints(hints())) === 'lite';
const ask = (room: string, still: boolean) => fetch(`/people/${still ? 'still/' : ''}${room}.json`).then((r) => { if (!r.ok) throw new Error(`people/${room}: ${r.status}`); return r.json() as Promise<Crowd>; }).then((j) => { const c = got.get(room); if (!c) got.set(room, unfold(j)); else if (!still) Object.assign(c, unfold(j)); return got.get(room)!; });
/** Asks for them (once). */
export const people = (room: string): Promise<Crowd> => { let p = asked.get(room); if (!p) { const q = folk(room), still = calm && MOVERS.includes(room); if (still) few.add(room); p = q ? Promise.resolve(q) : ask(room, still); asked.set(room, p); p.catch(() => asked.delete(room)); } return p; };
/** The pictures move (or hold still) from now on. */
export const moving = (on: boolean) => { calm = !on; if (on) for (const room of few) { few.delete(room); ask(room, false).catch(() => few.add(room)); } };
export type At = { near: XY; far: XY; head: XY };
/** Somebody walking: which drawings (w, u under an umbrella, b with a basket), how far he has come and how long the whole way is (body
 *  heights): his steps are made a little longer or shorter so that he sets off and arrives with his feet together. Or (`ph`, `s`): how
 *  many cycles he has done and how far each of them takes him. `rise`: how much higher on the screen the ground is, so far in front of him (a
 *  way that leads into the picture); `level`: how far over his own place each foot's ground is (a step). Both in thousandths of his height. */
export type Going = { as?: string; d?: number; of?: number; ph?: number; s?: number; rise?: (ahead: number) => number; level?: number[] };
const wrap = (v: number) => v - Math.floor(v), near0 = (v: number) => wrap(v + 0.5) - 0.5;
/** Where in the walk he is, and where each foot has to go from its drawing so that the one that carries him stands still on the ground. */
export function going(g: Walk, o: Going) {
  const S = g.s / 1000, cyc = o.of === undefined ? 0 : Math.max(1, Math.round((2 * o.of) / S)) / 2, s = o.s ?? (cyc ? o.of! / cyc : S), ph = (o.ph ?? (o.d ?? 0) / s) + g.mid[0], f = wrap(ph) * g.n, k = Math.floor(f) % g.n, u = f - Math.floor(f);
  // (longer steps than drawn: the foot on the ground trails further behind, the one in the air goes further ahead)
  const more = (i: number) => { const d = near0(ph - g.mid[i]), h = g.half[i]; return (Math.abs(d) <= h ? -d : d > 0 ? -h + ((d - h) / (0.5 - h)) * h : h - ((-h - d) / (0.5 - h)) * h) * (s * 1000 - g.s); };
  // (each foot whole, on the height of the ground under it)
  const foot = (i: number) => { const dx = g.e[i][k] + u * g.v[i][k] + more(i), ground = (o.level?.[i] ?? 0) + (o.rise ? o.rise(g.t[i][k] + dx - 90) : 0); return [dx, g.y[i][k] + ground, ground]; };
  return { k, near: foot(0), far: foot(1), toe: [g.t[0][k], g.t[1][k]], down: [!!g.down[0][k], !!g.down[1][k]], cycles: ph, stride: s };
}
/** Where a standing person's point goes as he breathes, shifts his weight and looks about. Everybody at his own time, never in step. */
function alive(seed: number, neck: number) {
  const t = life.t; if (!t) return null; const a = seed * 2.399, sway = 11 * Math.sin(t * 0.71 + a) + 7 * Math.sin(t * 0.37 + a * 1.7), breath = Math.sin(t * 1.65 + a * 3), lean = 7 * Math.sin(t * 0.23 + a * 2.3);
  // (he looks about now and then, and holds the look: a turn of a second, a rest of two or three)
  const q = Math.sin(t * 0.43 + a * 1.3) + 0.6 * Math.sin(t * 0.29 + a * 2.9), look = Math.max(-1, Math.min(1, q * 2.2)) * 0.085, c = Math.cos(look), n = Math.sin(look);
  return (x: number, y: number): XY => { const k = Math.max(0, Math.min(1, y / 500)), w = k * k * (3 - 2 * k); let X = x + sway * w * (y > 500 ? 1 - Math.min(1, (y - 500) / 900) : 1) + (y > 500 ? lean * (y - 500) / 400 : 0), Y = y + (y > 450 ? breath * 5 * Math.min(1, (y - 450) / 250) : 0);
    const h = Math.max(0, Math.min(1, (y - neck + 20) / 45)); if (h > 0) { const dx = X - 10, dy = Y - neck; X += h * (dx * c + dy * n + 10 - X); Y += h * (-dx * n + dy * c + neck - Y); } return [X, Y]; };
}
const seeds = new WeakMap<Someone, number>(); let many = 0;
const seedOf = (w: Someone) => { let n = seeds.get(w); if (n === undefined) seeds.set(w, (n = ++many)); return n; };
/** The tests' measure, taken from the drawn outline itself: where each shoe's tip and its lowest point are now, and whether it carries him
 *  (null while the other foot hides it). */
type Mark = [number, number, number] | null;
const marks = (q: Pose, to: (x: number, y: number) => XY, g: { toe: number[]; down: boolean[] }): Mark[] => g.toe.map((t, n) => { let tip: XY | null = null, best = 2.6, shoe: number[] = []; for (const [k, lit] of q.l) if (k === 'shoe') for (const r of lit) for (let j = 0; j < r.length; j += 2) { const d = Math.abs(r[j] - t); if (d < best) { best = d; tip = to(r[j], r[j + 1]); shoe = r; } }
  let low = 1e9; for (let j = 0; j < shoe.length; j += 2) low = Math.min(low, to(shoe[j], shoe[j + 1])[1]); return tip && [tip[0], low, g.down[n] ? 1 : 0]; });
/** What the last drawn person's feet were (the street's log reads it). */
export const last = { on: false, marks: [] as (number[] | null)[], walking: false, cycles: 0 };
/** Draws one pose with the feet at (X, Y), h px tall. face -1 mirrors it (the pose named with ~ is lit for that). `hold` draws what the
 *  near hand holds: under the fingers, over everything else. `col` changes some of his colours. */
export function stand(x: CanvasRenderingContext2D, w: Someone, pose: string, X: number, Y: number, h: number, o: { face?: number; col?: Record<string, string>; hold?: (at: At) => void; /** the hand that holds it (the other one stays behind it) */ by?: 'near' | 'far'; shadow?: false | number; mono?: string; /** he walks */ go?: Going; /** he stands and is alive: his own number (false: he holds quite still) */ seed?: number | false } = {}): At {
  const f = o.face ?? 1, as = o.go ? o.go.as ?? 'w' : '', G = o.go && w.g ? w.g[as] ?? w.g.w : undefined, now = G && going(G, o.go!); if (o.go) pose = `${G && !w.p[as + '0'] && !w.p[as + '0~'] ? 'w' : as}${now ? now.k : 0}`;
  const q = (f < 0 ? w.p[pose + '~'] : undefined) ?? w.p[pose] ?? w.p[pose + '~'] ?? Object.values(w.p)[0], s = h / 1000, H = q.h;
  // every point of the drawing goes through here: the legs reach for where the feet stand, or the whole of him breathes
  const idle = now || o.mono || o.seed === false ? null : alive(o.seed ?? seedOf(w), H[5] - 15);
  // (which leg a point belongs to: by its side of the gap between the back foot's toe and the front foot's heel, the whole of the foot on the
  // ground with that foot; where one foot passes the other there is no gap, and both go with the one on the ground)
  const legs = now && (() => { const front = now.toe[0] > now.toe[1] ? 0 : 1, A = front ? [now.near, now.far] : [now.far, now.near], a = now.toe[1 - front], b = now.toe[front] - 142, pass = now.down[0] && now.down[1] ? 0 : Math.max(0, Math.min(1, 0.5 - (b - a) / 30)), P = now.down[front] ? A[1] : A[0], m = (q: number[]) => q.map((v, n) => v + (P[n] - v) * pass); return { back: m(A[0]), front: m(A[1]), from: a + 1, over: Math.max(6, b - a - 2) }; })();
  const to = (x: number, y: number): XY => { if (!legs) return idle ? idle(x, y) : [x, y]; const k = Math.max(0, Math.min(1, (480 - y) / 390)); if (!k) return [x, y]; const u = Math.max(0, Math.min(1, (x - legs.from) / legs.over)), { back: B, front: F } = legs, dx = B[0] + (F[0] - B[0]) * u, dy = B[1] + (F[1] - B[1]) * u, v = k * k * (3 - 2 * k); return [x + dx * v, y + dy * v]; };
  const pt = (i: number): XY => { const [a, b] = to(H[i], H[i + 1]); return [X + a * s * f, Y - b * s]; }, at: At = { near: pt(0), far: pt(2), head: pt(4) };
  const ring = (r: number[]): XY[] => { const a: XY[] = []; for (let i = 0; i < r.length; i += 2) { const [x1, y1] = to(r[i], r[i + 1]); a.push([X + x1 * s * f, Y - y1 * s]); } return a; };
  // tests only (window.__feet; the engine marks a room's surface): who stands where, how tall, walking or not, how far his lowest sole is off the ground
  { const t = x as unknown as { __rec?: string; __inv?: DOMMatrix }, log = t.__rec && t.__inv && o.shadow !== false && !o.mono ? (window as unknown as { __feet?: unknown[] }).__feet : undefined;
    if (log) { const m = t.__inv!.multiply(x.getTransform()), g = m.transformPoint(new DOMPoint(X, Y)); let low = 1e9; for (const [k, lit] of q.l) if (k !== 'specs') for (const r of lit) for (let i = 0; i < r.length; i += 2) low = Math.min(low, to(r[i], r[i + 1])[1]); log.push([t.__rec, g.x, g.y, h * Math.hypot(m.b, m.d), !!now, false, 'person', low / 1000, w, now ? marks(q, to, now).map((w) => { if (!w) return null; const p = m.transformPoint(new DOMPoint(X + w[0] * s * f, Y - w[1] * s)); return [p.x, p.y, w[2]]; }) : null, now ? now.cycles : 0]); } }
  last.walking = !!now; last.cycles = now?.cycles ?? 0; if (last.on) last.marks = now ? marks(q, to, now).map((w) => w && [X + w[0] * s * f, Y - w[1] * s, w[2]]) : [];
  // a tight shadow under the foot that carries him, a fainter one under the other
  if (o.shadow !== false && !o.mono) { const g = o.shadow ?? 1, low = Math.min(H[7], H[9]); x.save(); x.fillStyle = '#0C1713'; for (const i of [6, 8]) { const gr = now ? (i === 6 ? now.near : now.far)[2] : 0, lift = (now ? H[i + 1] : to(H[i], H[i + 1])[1]) - low, on = Math.max(0, 1 - lift / 55) * g; if (on <= 0) continue; const [a] = pt(i); for (const [rw, a2] of [[0.072, 0.34], [0.1, 0.16]]) { x.globalAlpha = a2 * on; x.beginPath(); x.ellipse(a + h * (0.022 * f + 0.014), Y - (gr + 1) * s, h * rw, h * rw * 0.13, 0, 0, 7); x.fill(); } } x.restore(); }
  let held = !o.hold;
  for (const [k, lit, shade] of q.l) {
    const c = o.mono ?? o.col?.[k] ?? w.c[k] ?? '#13231C';
    if (k === 'hand' && !held) { // what he holds goes between his hands: over the idle one, under the fingers that grip it
      const g = o.by === 'far' ? 2 : 0, n = 2 - g, grips = (r: number[]) => { let a = 0, b = 0; for (let i = 0; i < r.length; i += 2) { a += r[i]; b += r[i + 1]; } a /= r.length / 2; b /= r.length / 2; return Math.hypot(a - H[g], b - H[g + 1]) <= Math.hypot(a - H[n], b - H[n + 1]); }, d = dark(c, 0.34);
      for (const on of [false, true]) { if (on) { o.hold!(at); held = true; } for (const r of lit) if (grips(r) === on) cut(x, ring(r), c, h > 90); if (!o.mono) for (const r of shade) if (grips(r) === on) cut(x, ring(r), d, h > 90); }
      continue; }
    if (k === 'specs') { x.strokeStyle = c; x.lineWidth = Math.max(0.7, h * 0.0042); for (const r of lit) { const a = ring(r); x.beginPath(); a.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.closePath(); x.stroke(); } continue; }
    for (const r of lit) cut(x, ring(r), c, h > 90); if (o.mono) continue;
    if (shade.length) { const d = dark(c, 0.34); for (const r of shade) cut(x, ring(r), d, h > 90); }
  }
  if (!held) o.hold!(at);
  return at;
}
/** Runs `start` once the room's people are here (until then its still picture stays up); the returned function calls it off. */
export const withPeople = (room: string, start: () => void, stop: () => void) => { let off = false; people(room).then(() => { if (!off) start(); }, () => {}); return () => { off = true; stop(); }; };
