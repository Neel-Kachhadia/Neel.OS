/**
 * Effect tiers. High: full WebGL (2x layers, parallax, sprites). Mid: WebGL at 1x, DPR 1. Lite: static images, no WebGL.
 * Chosen from device hints, then confirmed by the WebGL context (made at the visitor's first interaction); how much is saved after that, and given
 * back, is the governor's (STEPS below); manual override wins.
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

/** What is saved, one step after the other, when a device cannot keep up: fewer people and less rain first, then sharpness, and only at the very end
 *  still pictures (a room turns still while it is off the screen: lib/engine). */
export const STEPS: { name: string; dpr: number; still?: boolean }[] = [{ name: 'everything', dpr: 2 }, { name: 'fewer extras', dpr: 2 }, { name: 'a softer picture', dpr: 1 }, { name: 'a soft picture', dpr: 0.75 }, { name: 'still pictures', dpr: 0.75, still: true }];

/**
 * Watches frame times over windows of 1.5 s and moves one step at a time. Worse: under 45 frames a second (or, for still pictures, under 24 over
 * three windows running). Better: 12 s at 55 or more; if that step then proves too much within 20 s it is taken back and the next try waits
 * four times as long. Only frames of a visible, focused page count: a gap over 200 ms (a hidden tab, a stall while something loads) starts the
 * window again, so losing the focus never changes anything. A level the visitor chose himself never turns into still pictures.
 */
export const GAP_MS = 200;
export function governor(onStep: (to: number, reason: string) => void) {
  let at = 0, win = 0, n = 0, bad = 0, good = 0, wait = 12, rose = -1e9, gap = 0;
  const g = (dt: number, now: number, active = true, manual = false) => {
    if (!active || dt <= 0 || dt > GAP_MS) { win = n = 0; gap = now; return; }
    if (now - gap < 400) return; /* (the first frames after a stall) */ win += dt; n++; if (win < 1500) return;
    const fps = (n * 1000) / win, last = at >= STEPS.length - 2; win = n = 0;
    if (fps < (last ? 24 : 45)) { good = 0; bad++; if (at >= STEPS.length - 1 || (last && (manual || bad < 3))) return; bad = 0; if (now - rose < 20000) wait = Math.min(wait * 4, 600); at++; onStep(at, `${fps.toFixed(1)} frames a second`); }
    else { bad = 0; good = fps >= 55 || at === STEPS.length - 1 ? good + 1.5 : 0; if (at && good >= wait) { good = 0; rose = now; at--; onStep(at, `steady at ${fps.toFixed(1)} frames a second`); } }
  };
  g.reset = (t: Tier) => { void t; at = win = n = bad = good = 0; wait = 12; rose = -1e9; };
  return g;
}
