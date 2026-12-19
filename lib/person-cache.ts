// The idle illustrated people as bitmaps (shared by the street and every room that draws lib/people).
import { feetAt, type Who, type Drawn } from './sprites';
/**
 * The illustrated people are costly (~0.3-0.6 ms each). Someone idle (not walking, writing or fading, with an id) is drawn into his
 * own bitmap and the bitmap is put on the canvas; he is redrawn on his turn (one frame in REFRESH (20: his breath at 3 per second), staggered across people, his
 * cloth's physics given the time since) so he still breathes and his cloth still settles, and at once when his pose, place, size or
 * the camera changes. Moving people are drawn live every frame.
 */
const REFRESH = 20;
type Cache = { c: OffscreenCanvas | HTMLCanvasElement; img?: Img; key: string; /** his slot */ age: number; dt: number; r: Drawn; ox: number; oy: number; seen: number; /** the frame he was last drawn */ drawn: number; /** the bitmap's device px, and where he was then */ bx: number; by: number; L0: number; T0: number };
const CACHE = new Map<string, Cache>();
/** Each person's fixed turn among the REFRESH frames (a string hash of his id), so the redraws spread evenly over the frames. */
const slotOf = (id: string) => { let h = 2166136261; for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619); return (h >>> 0) % REFRESH; };
let frameNo = 0, lastNow = -1;
/** At most BUDGET people redrawn in one frame (~1.5 ms each at the ring's size); the rest wait their turn, a frame or two. */
const BUDGET = 5; let budget = BUDGET, budgetAt = -1;
const canCache = typeof OffscreenCanvas !== 'undefined' || typeof document !== 'undefined';
/** A person's bitmap is rasterised on the CPU (willReadFrequently keeps a canvas off the GPU): his hatching, many short strokes in a
 * clip, costs the GPU process far more than it costs Skia on the CPU, and the finished bitmap is uploaded once per redraw. */
const SOFT = { willReadFrequently: true } as const;
/** ...and the finished drawing is turned into an ImageBitmap, which the GPU keeps once uploaded (a canvas kept on the CPU is
 * uploaded again at every drawImage). */
type Img = OffscreenCanvas | HTMLCanvasElement | ImageBitmap;
const bake = (c: OffscreenCanvas | HTMLCanvasElement, old?: Img): Img => { if (old && old !== c && 'close' in old) old.close(); return 'transferToImageBitmap' in c ? c.transferToImageBitmap() : c; };
type Draw = (x: CanvasRenderingContext2D, X: number, Y: number, h: number, w: Who) => Drawn;
function cached(draw: Draw, x: CanvasRenderingContext2D, X: number, Y: number, h: number, w: Who): Drawn {
  const t = x.getTransform(), idle = w.id && w.pose !== 'walk' && !(w.gait && w.gait > 0) && ((w as { alpha?: number }).alpha ?? 1) >= 1 && !(x as unknown as { __rec?: string }).__rec;
  if (!idle || !canCache || t.b || t.c || t.a <= 0 || t.d <= 0) return draw(x, X, Y, h, w);
  const now = performance.now(); if (now !== lastNow) { lastNow = now; frameNo++; }
  const id = w.id + (w.mono ? '/' + w.mono : ''), q = (v: number | undefined, k: number) => Math.round((v ?? 0) * k);
  // drawn at the camera's scale in 2% steps, and put wherever the camera puts him: a drifting, breathing camera (the ring's) moves
  // the bitmap, never redraws it. His own place (stage px), pose and gestures are its key
  const Wd = Math.ceil(t.a * h * 1.6) + 3, Hd = Math.ceil(t.d * h * 1.5) + 3, L = t.a * (X - h * 0.8) + t.e, T = t.d * (Y - h * 1.38) + t.f;
  const g = w.grip ? `${Math.round(w.grip[0] - X)},${Math.round(w.grip[1] - Y)}` : '';
  const key = [q(t.a, 1e3), q(t.d, 1e3), q(h, 4), w.pose, (w.mouth ?? 0) > 0.4 ? 1 : 0, w.face, w.hold, q(w.look, 10), q(w.lean, 12), g, w.box, w.pad, w.chit, w.rim ? q(w.rim, 4) : 0, q(w.raise, 20), w.palm, w.fingers, q(w.notebook, 20), q(w.lit, 20), w.veil, x.globalAlpha.toFixed(2)].join('|');
  let e = CACHE.get(id);
  // (a shuffle of a pixel or two moves the bitmap with him; further, or after his turn, he is drawn again where he is)
  // (put on whole device px, as drawn: moved by the whole px nearest his move, never resampled; the camera's scale is in the key)
  const put = (c: Cache) => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(c.img ?? c.c, c.bx + Math.round(L) - c.L0, c.by + Math.round(T) - c.T0); x.restore(); };
  const same = e && e.key === key && Math.abs(X - e.ox) < h * 0.03 && Math.abs(Y - e.oy) < h * 0.03 && (frameNo + e.age) % REFRESH !== 0;
  if (frameNo !== budgetAt) { budgetAt = frameNo; budget = BUDGET; }
  // a change waits for a frame with room in the budget (a frame or two at most): held a moment, as a drawing is held for two frames
  if (e && !same && budget <= 0 && frameNo - e.drawn < 4) { e.dt += w.dt ?? 0; e.seen = frameNo; put(e); return moved(e.r, X - e.ox, Y - e.oy); }
  if (e && same) { e.dt += w.dt ?? 0; e.seen = frameNo; put(e); return moved(e.r, X - e.ox, Y - e.oy); }
  if (!e) { e = { c: typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(Wd, Hd) : Object.assign(document.createElement('canvas'), { width: Wd, height: Hd }), key: '', age: slotOf(id), dt: 0, r: { near: [0, 0], far: [0, 0], papers: [] }, ox: 0, oy: 0, seen: 0, drawn: 0, bx: 0, by: 0, L0: 0, T0: 0 }; CACHE.set(id, e); }
  if (e.c.width !== Wd || e.c.height !== Hd) { e.c.width = Wd; e.c.height = Hd; }
  // drawn at his own place (so his physics see where he is), the bitmap's grid on the canvas's device px
  const o = e.c.getContext('2d', SOFT) as CanvasRenderingContext2D; o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, Wd, Hd);
  // (snapped to the whole px: a fresh drawing and a reused one are the same pixels wherever he stands)
  e.L0 = Math.round(L); e.T0 = Math.round(T); e.bx = e.L0 - 1; e.by = e.T0 - 1; o.setTransform(t.a, 0, 0, t.d, t.e - e.bx + (e.L0 - L), t.f - e.by + (e.T0 - T)); o.globalAlpha = 1;
  // (his physics given the time since his last drawing; someone drawn without physics, no dt, stays without)
  e.r = draw(o, X, Y, h, w.dt === undefined ? w : { ...w, dt: w.dt + e.dt }); e.dt = 0; e.key = key; e.ox = X; e.oy = Y; e.seen = frameNo; e.drawn = frameNo; budget--;
  e.img = bake(e.c, e.img); put(e);
  if (CACHE.size > 160) for (const [k, v] of CACHE) if (frameNo - v.seen > 600) { if (v.img && 'close' in v.img) v.img.close(); CACHE.delete(k); } // people long off screen
  return e.r;
}
/** Where his hands and papers are once the bitmap is put dx, dy from where it was drawn. */
const moved = (r: Drawn, dx: number, dy: number): Drawn => (!dx && !dy ? r : { near: [r.near[0] + dx, r.near[1] + dy], far: [r.far[0] + dx, r.far[1] + dy], papers: r.papers.map((p) => ({ poly: p.poly.map(([a, b]) => [a + dx, b + dy] as [number, number]), hand: [p.hand[0] + dx, p.hand[1] + dy] as [number, number] })) });
// ---- walk cycles ----
/**
 * A walker who asks for it (`cycle`: drawings per stride, the street's pedestrians) is drawn as hand-drawn animation is: his stride
 * as `cycle` drawings, each drawn once into its own bitmap and put on the canvas from then on. Between two drawings the planted foot
 * stays exactly where it is (the body is placed by it); at the next drawing the body steps on. Settling into standing, turning, or a
 * new size: drawn live until the stride is steady again.
 */
type Cell = { c: Img; r: Drawn; seen: number };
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
    const c = mk(Wd, Hd), o = c.getContext('2d', SOFT) as CanvasRenderingContext2D; o.setTransform(sa, 0, 0, sd, sa * h * 0.8, sd * h * 1.38);
    const r = draw(o, 0, 0, h, { ...w, phase: q, t: 0, dt: undefined, id: undefined }); e = { c: bake(c), r, seen: frameNo }; CELLS.set(key, e);
    if (CELLS.size > 400) for (const [k, v] of CELLS) if (frameNo - v.seen > 900) { if ('close' in v.c) v.c.close(); CELLS.delete(k); } // walkers long off screen
  }
  e.seen = frameNo;
  const L = t.a * Xd + t.e - sa * h * 0.8, T = t.d * Y + t.f - sd * h * 1.38;
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(e.c, L, T); x.restore();
  const at = ([u, v]: [number, number]): [number, number] => [Xd + u, Y + v];
  return { near: at(e.r.near), far: at(e.r.far), papers: e.r.papers.map((p) => ({ poly: p.poly.map(at), hand: at(p.hand) })) };
}

/** The painter registered with lib/sprites (lib/drawn), with the caches in front of it. */
// (a test holding the street's clock, window.__streetT, compares two frames pixel for pixel: everyone drawn live then, as a cached
// drawing may be from before the clock was held)
const held = () => (globalThis as { __streetT?: number }).__streetT !== undefined;
export const withCache = (draw: Draw): Draw => (x, X, Y, h, w) => (held() ? draw(x, X, Y, h, w) : w.cycle && w.pose === 'walk' ? cycled(draw, x, X, Y, h, w) : cached(draw, x, X, Y, h, w));
