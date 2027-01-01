// Cut paper shapes, lettering and eases that every room's event is drawn with.
export type XY = [number, number];
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** The second tone: the same colour toward ink, one step, no gradient. */
export const dark = (h: string, t = 0.3) => { const a = rgb(h), b = [19, 35, 28]; return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`; };
let grain: CanvasPattern | null | undefined;
const grainOf = (x: CanvasRenderingContext2D) => {
  if (grain !== undefined) return grain;
  const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d')!; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1500; i++) { g.fillStyle = r() < 0.55 ? 'rgba(19,35,28,.05)' : 'rgba(244,236,205,.05)'; const w = 2 + r() * 9; g.fillRect(r() * 160, r() * 160, r() < 0.3 ? 1.2 : w, r() < 0.3 ? w : 1.1); }
  return (grain = x.createPattern(c, 'repeat'));
};
/** A flat cut shape with grain. */
export function cut(x: CanvasRenderingContext2D, pts: XY[], col: string, g = true) {
  x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fillStyle = col; x.fill(); if (g) { const p = grainOf(x); if (p) { x.fillStyle = p; x.fill(); } }
}

/** Eases for flat paper things: quick off the mark, a small overshoot, still. `k`: 0..1 of the move. */
export const ease = (k: number) => { const t = Math.max(0, Math.min(1, k)); return t * t * (3 - 2 * t); };
export const land = (k: number) => { const t = Math.max(0, Math.min(1, k)); return t >= 1 ? 1 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2; };
/** Where `now` is between two moments (ms after `t0` s), 0..1. */
export const part = (now: number, t0: number | undefined, a: number, b: number) => (t0 === undefined ? 0 : Math.max(0, Math.min(1, ((now - t0) * 1000 - a) / (b - a))));
/** Lettering on a painted board, fitted to its width. */
export function letter(x: CanvasRenderingContext2D, s: string, X: number, Y: number, size: number, col: string, max = 1e9, font = "Rozha, 'Rozha Fallback', serif", align: CanvasTextAlign = 'center') {
  x.font = `400 ${size}px ${font}`; const w = x.measureText(s).width; if (w > max) x.font = `400 ${size * max / w}px ${font}`; x.fillStyle = col; x.textAlign = align; x.textBaseline = 'middle'; x.fillText(s, X, Y);
}
