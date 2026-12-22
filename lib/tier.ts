/**
 * Effect tiers. High: full WebGL (2x layers, parallax, sprites). Mid: WebGL at 1x, DPR 1. Lite: static images, no WebGL.
 * Chosen from device hints, then confirmed by the WebGL context (made at the visitor's first interaction) and kept or changed by the frame rate it sustains (Governor below); a manual choice wins.
 */
export type Tier = 'high' | 'mid' | 'lite';
export const TIERS: Tier[] = ['high', 'mid', 'lite'];
const KEY = 'dsf-tier';

export function override(): Tier | null {
  if (typeof window === 'undefined') return null;
  const q = new URLSearchParams(location.search).get('tier') as Tier | null;
  if (q && TIERS.includes(q)) return q;
  const s = localStorage.getItem(KEY) as Tier | null;
  return s && TIERS.includes(s) ? s : null;
}

export function setOverride(t: Tier | null) {
  if (t) localStorage.setItem(KEY, t); else localStorage.removeItem(KEY);
}

type Hints = { cores: number; memory: number; saveData: boolean; coarse: boolean };

/** Device hints, read without WebGL: making a context only to read the GPU's name was the page's longest task at load. */
export function hints(): Hints {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return { cores: nav.hardwareConcurrency || 4, memory: nav.deviceMemory || 4, saveData: !!nav.connection?.saveData, coarse: matchMedia('(pointer: coarse)').matches };
}

/** The tier before WebGL exists; the real context then confirms it (software() below) or the page falls back to Still. */
export function fromHints(h: Hints): Tier {
  if (h.saveData || h.memory <= 2) return 'lite';
  if (h.coarse || h.cores <= 4 || h.memory <= 4) return 'mid';
  return 'high';
}

/** The context's renderer, when the browser tells it. */
export function rendererOf(gl: WebGLRenderingContext | WebGL2RenderingContext): string {
  const ext = gl.getExtension('WEBGL_debug_renderer_info'); return ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
}
/** A software renderer draws the painted layers too slowly for the live scenes: Auto chooses Still. */
export const software = (renderer: string) => /swiftshader|llvmpipe|software|basic render/i.test(renderer);

/**
 * The frame-rate levels (Neel, 2026-12-22). Four rungs, best first:
 *  - high: every frame the display shows (60, 120, 144 Hz...), no cap; steps down only if it can't sustain about 55 fps
 *  - mid at 60: capped at 60; if it can't hold that, it locks to an even 30
 *  - mid at 30: one frame every 2 (60 Hz), 3 (90), 4 (120), 5 (144) of the display's; steps down only below about 27 fps
 *  - lite: still pictures, the last resort
 * Motion is by time, never by frame (each frame is given its real step), so a rung changes how often things are drawn, not how fast they go.
 */
export type Rung = 'high' | 'mid60' | 'mid30' | 'lite';
export const RUNGS: Rung[] = ['high', 'mid60', 'mid30', 'lite'];
export const tierOf = (r: Rung): Tier => (r === 'high' ? 'high' : r === 'lite' ? 'lite' : 'mid');
/** The rate each rung must sustain; a second below it is a bad second. */
export const FLOOR: Record<Rung, number> = { high: 55, mid60: 55, mid30: 27, lite: 0 };
/** Seconds: bad ones in a row before a step down; good ones before the one step back up; left out after a rung changes. */
export const BAD = 3, GOOD = 60, REST = 2;
/** A gap longer than this (ms) is a stall or a page out of sight, not a frame rate, unless several come in a row. */
export const GAP_MS = 200;

/**
 * Paces the frames and judges the rate, from the display's own frame times (requestAnimationFrame's), so it can be run on a made-up
 * clock. `tick` says whether this display frame is drawn, and steps the rung through `onStep`.
 * Judged by the second, on the frames drawn, the slowest tenth left out (a hitch is not a frame rate). Seconds in which something
 * loads, a room is entered or the page isn't in front (`busy`) are not judged at all.
 * One step back up per visit, after a minute of good seconds; if the device then steps down again, it stays down.
 */
export class Governor {
  rung: Rung = 'high'; /** the visitor's own choice: its level is never changed (Calmer still locks to 30 if it must) */ manual = false;
  private seen: number[] = []; private last = -1; private drawn = -1; private skip = 0; private win: number[] = []; private winT = 0;
  private bad = 0; private good = 0; private rest = 0; private gaps = 0; private from: Rung | null = null; private climbed = false; private due = 0;
  constructor(private onStep: (from: Rung, to: Rung, reason: string) => void) {}
  /** A level chosen (by the visitor, the device's hints or a fallback): judged afresh. */
  set(r: Rung, manual: boolean) { if (r === this.rung && manual === this.manual) return; this.rung = r; this.manual = manual; this.from = null; this.clear(); }
  private clear() { this.win = []; this.winT = 0; this.bad = this.good = 0; this.rest = REST * 1000; this.skip = 0; this.due = 0; }
  /** The display's own interval (ms): the short end of its recent frame gaps, so a slow frame doesn't count as a slow display. */
  private hz() { const s = [...this.seen].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length * 0.1)] : 1000 / 60; }

  tick(now: number, busy = false): boolean {
    const gap = this.last < 0 ? 0 : now - this.last; this.last = now;
    if (gap > 0 && gap <= GAP_MS) { this.seen.push(gap); if (this.seen.length > 60) this.seen.shift(); }
    if (this.drawn >= 0 && !this.shown(now)) return false;
    const dt = this.drawn < 0 ? 0 : now - this.drawn; this.drawn = now;
    if (dt > 0) this.judge(dt, busy);
    return true;
  }
  /** Is this display frame one of ours? */
  private shown(now: number) {
    if (this.rung === 'high' || this.rung === 'lite') return true;
    if (this.rung === 'mid30') { // evenly spaced: a whole number of the display's frames
      const n = Math.max(1, Math.round(1000 / 30 / this.hz())); if (++this.skip < n && now - this.drawn < 1000 / 30 - 2) return false; this.skip = 0; return true;
    }
    // 60 at most: on a faster display, the first frame at or after each sixtieth
    if (now < this.due - 1.5) return false; this.due = Math.max(this.due + 1000 / 60, now - 1000 / 60); return true;
  }
  private judge(dt: number, busy: boolean) {
    if (this.rung === 'lite') { if (this.from && !this.climbed) this.steady(dt, busy); return; }
    if (dt > GAP_MS ? ++this.gaps < 4 : ((this.gaps = 0), false)) { this.win = []; this.winT = 0; return; }
    if (busy) { this.win = []; this.winT = 0; this.bad = 0; return; }
    if (this.rest > 0) { this.rest -= dt; return; }
    this.win.push(dt); this.winT += dt; if (this.winT < 1000) return;
    const w = this.win.sort((a, b) => a - b).slice(0, Math.max(1, Math.ceil(this.win.length * 0.9))), fps = (w.length * 1000) / w.reduce((a, b) => a + b, 0);
    this.win = []; this.winT = 0;
    if (fps >= FLOOR[this.rung]) { this.bad = 0; if (this.from && !this.climbed && ++this.good >= GOOD) this.climb(); return; }
    this.good = 0; if (++this.bad < BAD) return;
    const i = RUNGS.indexOf(this.rung), to = RUNGS[i + 1];
    if (this.manual && this.rung !== 'mid60') { this.bad = 0; return; } // (his own choice: kept)
    this.step(to, `${fps.toFixed(1)} fps for ${BAD} s (needs ${FLOOR[this.rung]})`);
  }
  /** Still pictures reached by stepping down: nothing is animated, so only time can be counted. */
  private steady(dt: number, busy: boolean) { if (busy || dt > GAP_MS) return; this.winT += dt; if (this.winT >= GOOD * 1000) this.climb(); }
  private climb() { this.climbed = true; const to = RUNGS[RUNGS.indexOf(this.rung) - 1]; this.step(to, `steady for ${GOOD} s: one step back up`); }
  private step(to: Rung, reason: string) { const from = this.rung; this.rung = to; this.from = from; this.clear(); this.onStep(from, to, reason); }
}
