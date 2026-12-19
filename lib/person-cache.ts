// The idle illustrated people as bitmaps (shared by the street and every room that draws lib/people).
import { feetAt, type Who, type Drawn } from './sprites';
/**
 * The illustrated people are costly (~0.3-0.6 ms each). Someone idle (not walking, writing or fading, with an id) is drawn into his
 * own bitmap and the bitmap is put on the canvas; he is redrawn on his turn (one frame in REFRESH, staggered across people, his
 * cloth's physics given the time since) so he still breathes and his cloth still settles, and at once when his pose, place, size or
 * the camera changes. Moving people are drawn live every frame.
 */
const REFRESH = 6;
type Cache = { c: OffscreenCanvas | HTMLCanvasElement; key: string; /** his slot */ age: number; dt: number; r: Drawn; ox: number; oy: number; seen: number };
const CACHE = new Map<string, Cache>();
/** Each person's fixed turn among the REFRESH frames (a string hash of his id), so the redraws spread evenly over the frames. */
const slotOf = (id: string) => { let h = 2166136261; for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619); return (h >>> 0) % REFRESH; };
let frameNo = 0, lastNow = -1;
const canCache = typeof OffscreenCanvas !== 'undefined' || typeof document !== 'undefined';
type Draw = (x: CanvasRenderingContext2D, X: number, Y: number, h: number, w: Who) => Drawn;
function cached(draw: Draw, x: CanvasRenderingContext2D, X: number, Y: number, h: number, w: Who): Drawn {
  const t = x.getTransform(), idle = w.id && w.pose !== 'walk' && !(w.gait && w.gait > 0) && !w.scribble && !w.mouth && ((w as { alpha?: number }).alpha ?? 1) >= 1 && !(x as unknown as { __rec?: string }).__rec;
  if (!idle || !canCache || t.b || t.c) return draw(x, X, Y, h, w);
  const now = performance.now(); if (now !== lastNow) { lastNow = now; frameNo++; }
  const id = w.id + (w.mono ? '/' + w.mono : ''), q = (v: number | undefined, k: number) => Math.round((v ?? 0) * k);
  // where he lands in device px (the box round him: arms raised, a hat, a held phone, his shadow)
  const L = t.a * (X - h * 0.8) + t.e, T = t.d * (Y - h * 1.38) + t.f, Wd = Math.ceil(Math.abs(t.a) * h * 1.6) + 2, Hd = Math.ceil(Math.abs(t.d) * h * 1.5) + 2;
  const key = [q(t.a, 1e3), q(t.d, 1e3), q(L, 2), q(T, 2), q(h, 4), w.pose, w.face, w.hold, q(w.look, 10), q(w.lean, 50), w.grip ? w.grip.map((v) => Math.round(v)).join(',') : '', w.box, w.pad, w.chit, w.rim ? q(w.rim, 10) : 0, x.globalAlpha.toFixed(2)].join('|');
  let e = CACHE.get(id);
  if (e && e.key === key && (frameNo + e.age) % REFRESH !== 0) { e.dt += w.dt ?? 0; e.seen = frameNo; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(e.c, e.ox, e.oy); x.restore(); return e.r; }
  if (!e) { e = { c: typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(Wd, Hd) : Object.assign(document.createElement('canvas'), { width: Wd, height: Hd }), key: '', age: slotOf(id), dt: 0, r: { near: [0, 0], far: [0, 0], papers: [] }, ox: 0, oy: 0, seen: 0 }; CACHE.set(id, e); }
  if (e.c.width < Wd || e.c.height < Hd) { e.c.width = Math.max(e.c.width, Wd); e.c.height = Math.max(e.c.height, Hd); }
  const o = e.c.getContext('2d') as CanvasRenderingContext2D; o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, e.c.width, e.c.height);
  const ox = Math.floor(L), oy = Math.floor(T); o.setTransform(t.a, 0, 0, t.d, t.e - ox, t.f - oy); o.globalAlpha = 1;
  e.r = draw(o, X, Y, h, { ...w, dt: (w.dt ?? 0) + e.dt }); e.dt = 0; e.key = key; e.ox = ox; e.oy = oy; e.seen = frameNo;
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(e.c, ox, oy); x.restore();
  if (CACHE.size > 120) for (const [k, v] of CACHE) if (frameNo - v.seen > 600) CACHE.delete(k); // people long off screen
  return e.r;
}
// ---- walk cycles ----
/**
 * A walker who asks for it (`cycle`: drawings per stride, the street's pedestrians) is drawn as hand-drawn animation is: his stride
 * as `cycle` drawings, each drawn once into its own bitmap and put on the canvas from then on. Between two drawings the planted foot
 * stays exactly where it is (the body is placed by it); at the next drawing the body steps on. Settling into standing, turning, or a
 * new size: drawn live until the stride is steady again.
 */
type Cell = { c: OffscreenCanvas | HTMLCanvasElement; r: Drawn; seen: number };
const CELLS = new Map<string, Cell>();
const mk = (w: number, h: number) => (typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }));
function cycled(draw: Draw, x: CanvasRenderingContext2D, X: number, Y: number, h: number, w: Who): Drawn {
  const t = x.getTransform(), n = w.cycle!, g = w.gait ?? 1;
  if (g < 1 || t.b || t.c || !canCache || w.mono || w.rim || (x as unknown as { __rec?: string }).__rec) return draw(x, X, Y, h, w);
  const now = performance.now(); if (now !== lastNow) { lastNow = now; frameNo++; }
  const ph = w.phase ?? 0, i = Math.floor((((ph % 1) + 1) % 1) * n), q = Math.floor(ph) + i / n, face = w.face ?? 1;
  // the planted foot of this moment stays where the continuous stride puts it: the drawing is placed by that foot
  const a = feetAt(ph, 1), b = feetAt(q, 1), foot = a.near.down ? 'near' : 'far', Xd = X + face * h * (a[foot].u - b[foot].u);
  const sa = Math.abs(t.a), sd = Math.abs(t.d), Wd = Math.ceil(sa * h * 1.6) + 2, Hd = Math.ceil(sd * h * 1.5) + 2;
  const key = [w.id, i, n, Math.round(h * 4), face, Math.round(sa * 1e3), Math.round(sd * 1e3), w.kind, w.cloth, w.cloth2, w.hold, w.chit, w.file].join('|');
  let e = CELLS.get(key);
  if (!e) { // drawn once: feet at (h * 0.8, h * 1.38) in the cell, in device px
    const c = mk(Wd, Hd), o = c.getContext('2d') as CanvasRenderingContext2D; o.setTransform(sa, 0, 0, sd, sa * h * 0.8, sd * h * 1.38);
    const r = draw(o, 0, 0, h, { ...w, phase: q, t: 0, dt: undefined, id: undefined }); e = { c, r, seen: frameNo }; CELLS.set(key, e);
    if (CELLS.size > 400) for (const [k, v] of CELLS) if (frameNo - v.seen > 900) CELLS.delete(k); // walkers long off screen
  }
  e.seen = frameNo;
  const L = t.a * Xd + t.e - sa * h * 0.8, T = t.d * Y + t.f - sd * h * 1.38;
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(e.c, L, T); x.restore();
  const at = ([u, v]: [number, number]): [number, number] => [Xd + u, Y + v];
  return { near: at(e.r.near), far: at(e.r.far), papers: e.r.papers.map((p) => ({ poly: p.poly.map(at), hand: at(p.hand) })) };
}

/** The painter registered with lib/sprites (lib/drawn), with the caches in front of it. */
export const withCache = (draw: Draw): Draw => (x, X, Y, h, w) => (w.cycle && w.pose === 'walk' ? cycled(draw, x, X, Y, h, w) : cached(draw, x, X, Y, h, w));
