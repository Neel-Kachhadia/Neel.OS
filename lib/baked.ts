// The drawn people as images, until their final art arrives (CAST.md): each drawing of a person (his dress, his pose, one step of his
// stride, one step of a gesture) is made once by lib/people, kept as a bitmap and put on the canvas by lib/figures from then on.
// Drawing a person is ~0.5-6 ms of hatching and clips; putting his bitmap down is almost free, on a software renderer too.
import { feetAt, hash, recordFeet, type Who } from './sprites';
import { drawBaked, type Baked } from './figures';
import { bakeOne, type Draw, type Job, type One } from './bake';
import { quality } from './physics';

/** Kept until the store is full (bytes); then those longest unseen go. */
const CAP = 72e6; let bytes = 0, frameNo = 0, lastNow = -1;
const STORE = new Map<string, Baked & { seen: number; px: number; size: number; ph: number; gait: number }>();
/** What each person (by id) was last drawn as: held for a frame or two when a frame has no room for another new drawing. */
const LAST = new Map<string, { key: string; grip: string; seen: number }>();
/** New drawings in one frame at most; someone never drawn yet is always drawn. */
const BUDGET = 3; let budget = BUDGET;
/** Walkers taller than this on screen (device px) are drawn live: their stride as images would fill the store. */
const WALK_MAX = 260;
const can = typeof OffscreenCanvas !== 'undefined' || typeof document !== 'undefined';

/** Asked for by a caller, but not part of the drawing (where he is put, how visible). */
const SKIP = new Set(['grip', 'aim', 'cycle', 'drawn', 'dx', 'alpha', 'hide', 'raised', 'gone']);
const step = (px: number) => Math.ceil(Math.log(px) / Math.log(1.06) - 1e-6);
const q = (v: number | undefined, n: number) => Math.round((v ?? 0) * n) / n;
/** The nearest drawing of what is asked: gestures in small steps, the pen and the talking fingers in four, a blink, the stride in n. */
function pose(w: Who, h: number, d: number): { w: Who; key: string; grip: string } {
  const t = w.t ?? 0, seed = w.seed ?? 0, walk = w.pose === 'walk', blinking = h * d >= 80 && !walk && (t + hash(seed, 9) * 5) % 4.3 < 0.12;
  const pen = w.scribble ? Math.floor(t * 8) % 4 : 0, veil = w.veil ? Math.floor(t * 3) % 4 : 0, n = w.cycle ?? 16;
  let t0 = blinking ? 4.3 * 2 - hash(seed, 9) * 5 + 0.05 : 1 + pen * 0.11 + veil * 0.7; if (!blinking) while ((t0 + hash(seed, 9) * 5) % 4.3 < 0.12) t0 += 0.2;
  // (someone without an id is one of an endless line, FleetRight's guests: a dozen faces between them)
  const o: Who = { ...w, seed: w.id || w.seed === undefined ? w.seed : w.seed % 12, id: undefined, dt: undefined, t: t0, rim: 0, raise: q(w.raise, 6), lean: q(w.lean, 60), look: q(w.look, 5), mouth: q(w.mouth, 2), notebook: q(w.notebook, 4), tuck: q(w.tuck, 8) };
  if (walk) { const p = w.phase ?? 0; o.phase = Math.floor(p) + Math.floor((((p % 1) + 1) % 1) * n) / n; o.gait = q(w.gait ?? 1, 3); }
  // the fingers he signals with show only once the hand is up (lib/people): down, they are not a new drawing
  if ((o.raise ?? 0) <= 0.55) { o.fingers = undefined; o.palm = undefined; }
  // (every trait of the drawing, in the order its fields come: a new field is a new drawing without being listed here)
  // his size: a walker's in 6% steps (he comes nearer as he goes: his images are scaled within a step), anyone else's own
  let key = walk ? `w${step(h * d)}` : `${Math.round(h * 2)}`;
  for (const k in o) { const v = o[k as keyof Who]; if (v === undefined || SKIP.has(k)) continue; key += `|${k}:${k === 'phase' ? Math.round(((((v as number) % 1) + 1) % 1) * n) % n : v}`; }
  return { w: o, key, grip: '' };
}

/** Keeps a finished drawing. */
function keep(key: string, one: One) {
  const old = STORE.get(key), e = { ...one, seen: frameNo }; if (old) drop(key, old);
  STORE.set(key, e); bytes += e.size;
  if (bytes > CAP) for (const [k, v] of [...STORE].sort((a, b) => a[1].seen - b[1].seen)) { if (bytes < CAP * 0.8 || frameNo - v.seen < 3) break; drop(k, v); }
  return e;
}
/** Draws him now, on the page's thread: someone never drawn yet, or no worker. */
const bake = (draw: Draw, key: string, sx: number, sy: number, X: number, Y: number, h: number, w: Who) => keep(key, bakeOne(draw, sx, sy, X, Y, h, w));

// Everyone already drawn once gets his next drawing from a worker (lib/bake-worker) and keeps his last one until it is in, a frame or
// two later. One wish per person (the latest), a few in the works at a time, so nothing queues that nobody wants any more; a walker's
// whole stride is asked for when there is nothing more urgent.
let hand: Worker | null | undefined, busy = 0; const WISH = new Map<string, Job>(), STRIDE = new Map<string, Job>(), MAKING = new Set<string>();
function worker() {
  if (hand !== undefined) return hand;
  try {
    if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return (hand = null);
    hand = new Worker(new URL('./bake-worker.ts', import.meta.url), { type: 'module' });
    hand.onmessage = (e: MessageEvent<{ key: string; one: One }>) => { busy--; MAKING.delete(e.data.key); keep(e.data.key, e.data.one); pump(); };
    hand.onerror = () => { hand?.terminate(); hand = null; WISH.clear(); STRIDE.clear(); MAKING.clear(); }; // (drawn on the page from then on)
  } catch { hand = null; }
  return hand;
}
function pump() {
  for (const from of [WISH, STRIDE]) for (const [k, j] of from) {
    if (!hand || busy >= 4) return; from.delete(k);
    if (STORE.has(j.key) || MAKING.has(j.key)) continue;
    MAKING.add(j.key); busy++; hand.postMessage(j);
  }
}
const job = (key: string, sx: number, sy: number, X: number, Y: number, h: number, w: Who): Job => ({ key, sx, sy, X, Y, h, w, segs: quality.segs, calm: quality.calm });
function drop(k: string, v: Baked & { size: number }) { for (const im of [v.im, v.mono]) if (im && 'close' in im) im.close(); bytes -= v.size; STORE.delete(k); }

// the rest of a walker's stride, drawn in idle moments once its first step is asked for: his first lap never waits on drawings
const SOON: (() => void)[] = [], ASKED = new Set<string>(); let ticking = false;
function soon(key: string, f: () => void) {
  if (ASKED.has(key)) return; ASKED.add(key); SOON.push(() => { ASKED.delete(key); if (!STORE.has(key)) f(); }); if (ticking || !('requestIdleCallback' in globalThis)) return; ticking = true;
  const go = (d: IdleDeadline) => { do SOON.shift()!(); while (SOON.length && d.timeRemaining() > 3); if (SOON.length) requestIdleCallback(go, { timeout: 300 }); else ticking = false; };
  requestIdleCallback(go, { timeout: 300 });
}

/** The painter lib/drawn registers: everyone from his images, but for a hand following something that moves (a slip passed over), a
 *  lamp's beam following its aim, and walkers too large to keep. */
export const withImages = (draw: Draw): Draw => (x, X, Y, h, w) => {
  const m = x.getTransform(), live = () => draw(x, X, Y, h, { ...w, dt: undefined });
  if (!can || m.b || m.c || m.a <= 0 || m.d <= 0 || (w.lit ?? 0) > 0 || (w.pose === 'walk' && m.d * h > WALK_MAX)) return live();
  const now = performance.now(); if (now !== lastNow) { lastNow = now; frameNo++; budget = BUDGET; }
  const p = pose(w, h, m.d), id = w.id ?? '', last = id ? LAST.get(id) : undefined;
  const grip = w.grip ? `${Math.round(w.grip[0] - X)},${Math.round(w.grip[1] - Y)}` : '', key = grip ? `${p.key}|${grip}` : p.key;
  const up = w.pose === 'walk' ? 1.06 ** step(m.d * h) / (m.d * h) : 1, sx = m.a * up, sy = m.d * up; // (drawn at the top of his size step)
  let e = STORE.get(key); const fits = e && m.d * h <= e.px * 1.02 && m.d * h >= e.px * 0.93;
  if (!fits) {
    if (grip && id && last && last.grip !== grip) { LAST.set(id, { key, grip, seen: frameNo }); return live(); } // his hand is on the move
    let held = e ?? (last && last.grip === grip ? STORE.get(last.key) : undefined);
    // (a walker's neighbouring step will do for a frame or two)
    if (!held && (budget <= 0 || hand) && w.pose === 'walk') { const n = w.cycle ?? 16, at = Math.round((((p.w.phase! % 1) + 1) % 1) * n) % n; for (const d of [1, -1, 2, -2]) held ??= STORE.get(key.replace(`|phase:${at}`, `|phase:${(at + d + n) % n}`)); }
    // (at rest, or on the tests' clock, he is drawn as asked, at once: there may be no next frame)
    const off = held && w.t && (globalThis as { __streetT?: number }).__streetT === undefined ? worker() : null;
    if (off) { WISH.set(id || key, job(key, sx, sy, X, Y, h, p.w)); pump(); e = held; }
    else if (budget <= 0 && held) e = held;
    else {
      budget--; e = bake(draw, key, sx, sy, X, Y, h, p.w);
      if (w.cycle && (w.gait ?? 1) >= 1) for (let i = 0; i < w.cycle; i++) { const s = pose({ ...w, phase: (i + 0.5) / w.cycle }, h, m.d); if (STORE.has(s.key)) continue; if (worker()) STRIDE.set(s.key, job(s.key, sx, sy, 0, 0, h, s.w)); else soon(s.key, () => bake(draw, s.key, sx, sy, 0, 0, h, s.w)); }
      if (hand) pump();
    }
  }
  e!.seen = frameNo; if (id && e === STORE.get(key)) LAST.set(id, { key, grip, seen: frameNo });
  if (LAST.size > 400) for (const [k, v] of LAST) if (frameNo - v.seen > 600) LAST.delete(k);
  if (!w.mono) recordFeet(x, X, Y, h, w);
  // walking: the planted foot of this moment stays where the continuous stride puts it; the drawing is placed by that foot
  const walk = w.pose === 'walk'; let Xd = X;
  if (walk) { const a = feetAt(w.phase ?? 0, w.gait ?? 1), b = feetAt(e!.ph, e!.gait), foot = Math.floor((w.phase ?? 0) * 2) % 2 ? 'far' : 'near'; Xd = X + (w.face ?? 1) * h * (a[foot].u - b[foot].u); }
  const still = walk || !!w.grip || !w.t || (globalThis as { __streetT?: number }).__streetT !== undefined;
  return drawBaked(x, e!, Xd, Y, h, { t: still ? undefined : w.t, seed: hash(w.seed ?? 0, 3), rim: w.mono ? 0 : w.rim ?? 0, smooth: walk });
};
/** Tests: how many drawings have been made and are kept. */
if (typeof window !== 'undefined') (window as unknown as { __baked: () => object }).__baked = () => ({ kept: STORE.size, bytes, soon: SOON.length + STRIDE.size, wished: WISH.size + busy });
