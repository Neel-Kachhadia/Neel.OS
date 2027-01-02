// The people. Each is a real body (MakeHuman, CC0) that we built, dressed for Bombay of 1950 to 1960, posed by weight and lit ourselves in
// Blender; what the site draws is only the cut outlines we took from it, in our colours, with the same paper grain as everything else.
// public/people/<room>.json: for each person their colours and their poses; a pose is its pieces from back to front, each with its lit
// outlines and its shaded ones, and where the hands, the head and the feet are. Units: 1000 is his height; the feet stand at 0.
import { cut, dark, type XY } from './actor';
type Pose = { l: [string, number[][], number[][]][]; h: number[] };
export type Someone = { c: Record<string, string>; p: Record<string, Pose> };
export type Crowd = Record<string, Someone>;
const got = new Map<string, Crowd>(), asked = new Map<string, Promise<Crowd>>();
/** The files give each outline as its first point and then the steps from it; here they become places. */
const unfold = (c: Crowd): Crowd => { for (const w of Object.values(c)) for (const q of Object.values(w.p)) for (const [, lit, dark] of q.l) for (const r of [...lit, ...dark]) for (let i = 2; i < r.length; i++) r[i] += r[i - 2]; return c; };
/** The people of a room, once they are here. */
export const folk = (room: string): Crowd | undefined => { const c = got.get(room); if (c) return c; const baked = (globalThis as { __people?: Record<string, Crowd> }).__people?.[room]; if (baked) got.set(room, unfold(baked)); return baked; };
/** Asks for them (once). */
export const people = (room: string): Promise<Crowd> => { let p = asked.get(room); if (!p) { const q = folk(room); p = q ? Promise.resolve(q) : fetch(`/people/${room}.json`).then((r) => { if (!r.ok) throw new Error(`people/${room}: ${r.status}`); return r.json() as Promise<Crowd>; }).then((j) => { got.set(room, unfold(j)); return j; }); asked.set(room, p); p.catch(() => asked.delete(room)); } return p; };
export type At = { near: XY; far: XY; head: XY };
/** Draws one pose with the feet at (X, Y), h px tall. face -1 mirrors it (the pose named with ~ is lit for that). `hold` draws what the
 *  near hand holds: under the fingers, over everything else. `col` changes some of his colours. */
export function stand(x: CanvasRenderingContext2D, w: Someone, pose: string, X: number, Y: number, h: number, o: { face?: number; col?: Record<string, string>; hold?: (at: At) => void; /** the hand that holds it (the other one stays behind it) */ by?: 'near' | 'far'; shadow?: false | number; mono?: string } = {}): At {
  const f = o.face ?? 1, q = (f < 0 ? w.p[pose + '~'] : undefined) ?? w.p[pose] ?? w.p[pose + '~'] ?? Object.values(w.p)[0], s = h / 1000, H = q.h, pt = (i: number): XY => [X + H[i] * s * f, Y - H[i + 1] * s], at: At = { near: pt(0), far: pt(2), head: pt(4) };
  const ring = (r: number[]): XY[] => { const a: XY[] = []; for (let i = 0; i < r.length; i += 2) a.push([X + r[i] * s * f, Y - r[i + 1] * s]); return a; };
  // tests only (window.__feet; the engine marks a room's surface): who stands where, how tall, walking or not, how far his lowest sole is off the ground
  { const t = x as unknown as { __rec?: string; __inv?: DOMMatrix }, log = t.__rec && t.__inv && o.shadow !== false && !o.mono ? (window as unknown as { __feet?: unknown[] }).__feet : undefined;
    if (log) { const m = t.__inv!.multiply(x.getTransform()), g = m.transformPoint(new DOMPoint(X, Y)); let low = 1e9; for (const [k, lit] of q.l) if (k !== 'specs') for (const r of lit) for (let i = 1; i < r.length; i += 2) low = Math.min(low, r[i]); log.push([t.__rec, g.x, g.y, h * Math.hypot(m.b, m.d), /^[wb]\d/.test(pose), false, 'person', low / 1000, w]); } }
  // a tight shadow under the foot that carries him, a fainter one under the other
  if (o.shadow !== false && !o.mono) { const g = o.shadow ?? 1, low = Math.min(H[7], H[9]); x.save(); x.fillStyle = '#0C1713'; for (const i of [6, 8]) { const lift = H[i + 1] - low, on = Math.max(0, 1 - lift / 55) * g; if (on <= 0) continue; const [a] = pt(i); for (const [rw, a2] of [[0.072, 0.34], [0.1, 0.16]]) { x.globalAlpha = a2 * on; x.beginPath(); x.ellipse(a + h * (0.022 * f + 0.014), Y - h * 0.001, h * rw, h * rw * 0.13, 0, 0, 7); x.fill(); } } x.restore(); }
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
/** Which of `n` drawings of a walk shows now, for a body that has moved `d` of its own heights (stride: heights per full cycle). */
export const step8 = (d: number, stride = 0.61, n = 8) => `w${(((Math.floor((d / stride) * n) % n) + n) % n)}`;
/** Runs `start` once the room's people are here (until then its still picture stays up); the returned function calls it off. */
export const withPeople = (room: string, start: () => void, stop: () => void) => { let off = false; people(room).then(() => { if (!off) start(); }, () => {}); return () => { off = true; stop(); }; };
