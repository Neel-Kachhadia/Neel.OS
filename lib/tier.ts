/**
 * Effect tiers. High: full WebGL (2x layers, parallax, sprites). Mid: WebGL at 1x, DPR 1. Lite: static images, no WebGL.
 * Chosen from device hints, then confirmed by the WebGL context (made at the visitor's first interaction) and the first frames; adaptive downgrade only (never auto-upgrade); manual override wins.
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

export const down = (t: Tier): Tier => (t === 'high' ? 'mid' : 'lite');

/**
 * Watches frame times. The first 90 frames are the load benchmark (p90 over 25 ms steps down once);
 * after that a 2 s window averaging under 45 fps steps down, at most every 5 s.
 * Only frames from a visible, focused page count: a gap over 200 ms (tab hidden, window in the background,
 * a stall while loading) or an inactive frame is skipped and restarts the current window, so a lost focus never downgrades.
 */
export const GAP_MS = 200;
export function governor(onDown: (reason: string) => void) {
  const first: number[] = []; let win: number[] = [], winT = 0, cool = 0;
  return (dt: number, now: number, active = true) => {
    if (!active || dt <= 0 || dt > GAP_MS) { win = []; winT = 0; return; }
    if (first.length < 90) { first.push(dt); if (first.length === 90) { const p90 = [...first].sort((a, b) => a - b)[80]; if (p90 > 25) { onDown(`load benchmark: p90 frame ${p90.toFixed(1)} ms over 90 frames (limit 25 ms)`); cool = now; } } return; }
    win.push(dt); winT += dt;
    if (winT >= 2000) { const fps = (win.length * 1000) / winT; win = []; winT = 0; if (fps < 45 && now - cool > 5000) { onDown(`sustained: ${fps.toFixed(1)} fps over 2 s (limit 45)`); cool = now; } }
  };
}
