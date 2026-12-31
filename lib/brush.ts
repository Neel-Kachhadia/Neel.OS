// The code painter's brush, shared by the tram's street and its six stops: short form-following strokes over flat ink, hard edges, paper
// grain; the site's locked colours and the few mixtures of them the street uses.
export type RGB = number[]; export type Poly = number[][]; export type Box = { l: number; r: number; t: number; b: number };
export const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a: RGB, b: RGB, t: number) => a.map((v, i) => v + (b[i] - v) * t);
export const css = (c: RGB) => `rgb(${c.map((v) => v | 0)})`;
export const K = { ink: hex('#13231C'), paper: hex('#D5DFCE'), ox: hex('#7B1F24'), brass: hex('#A9853F'), teal: hex('#1F4B55'), sky: hex('#3E7A80'), green: hex('#175C39'), celadon: hex('#C3D1BC') };
export const RIM = mix(K.brass, K.paper, 0.45), LIT = mix(K.brass, K.paper, 0.52), DARK = mix(K.teal, K.ink, 0.35), SHADE = mix(K.teal, K.ink, 0.25);
/** the running gear's iron (truck, wheels, lifeguards, step): dark brown-bronze in shadow, never brass */
export const IRON = mix(mix(mix(K.ink, K.ox, 0.3), K.paper, 0.27), K.brass, 0.04), IRON_LO = mix(IRON, K.ink, 0.6), IRON_HI = mix(IRON, K.paper, 0.2);
export const WALLS = [K.celadon, K.paper, mix(K.brass, K.paper, 0.45), mix(K.teal, K.celadon, 0.45), mix(K.ox, K.paper, 0.55)];
export const rnd = (seed: number) => { let s = (Math.abs(seed | 0) % 2147483646) + 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
/** the dabs' own dice, set before each thing painted, so it is painted the same every time */
export let R = rnd(1);
export const seed = (n: number) => { R = rnd(n); };

/** Fill a shape with short strokes along angle a (form-following dabs), coloured between lo and hi by tf(x, y) in 0..1, jittered. */
export function dabs(x: CanvasRenderingContext2D, poly: Poly, lo: RGB, hi: RGB, tf: (px: number, py: number) => number, a = Math.PI / 2, cell = 5, len = 8, w = 3) {
  const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const N = 9, paths = Array.from({ length: N }, () => new Path2D()), clip = new Path2D();
  poly.forEach(([px, py], i) => (i ? clip.lineTo(px, py) : clip.moveTo(px, py))); clip.closePath();
  x.save(); x.clip(clip); x.fillStyle = css(mix(lo, hi, tf((x0 + x1) / 2, (y0 + y1) / 2))); x.fill(clip);
  for (let py = y0; py < y1 + cell; py += cell) for (let px = x0 + R() * cell; px < x1 + cell; px += cell) {
    const qx = px + (R() - 0.5) * cell, qy = py + (R() - 0.5) * cell, v = tf(qx, qy), t = Math.min(1, Math.max(0, (v === v ? v : 0.5) + (R() - 0.5) * 0.24)), b = a + (R() - 0.5) * 0.5, L = len * (0.6 + R() * 0.7);
    const p = paths[Math.round(t * (N - 1))], c = (Math.cos(b) * L) / 2, s = (Math.sin(b) * L) / 2; p.moveTo(qx - c, qy - s); p.lineTo(qx + c, qy + s);
  }
  x.lineCap = 'round'; x.lineWidth = w; paths.forEach((p, k) => { x.strokeStyle = css(mix(lo, hi, k / (N - 1))); x.stroke(p); }); x.restore();
}
export const rect = (l: number, t: number, r: number, b: number): Poly => [[l, t], [r, t], [r, b], [l, b]];
export function edge(x: CanvasRenderingContext2D, a: number[], b: number[], c: RGB, w: number) { x.strokeStyle = css(c); x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
/** paper grain over what is painted (keeps transparency) */
let GRAIN: HTMLCanvasElement | undefined;
export function grain(x: CanvasRenderingContext2D) {
  if (!GRAIN) { GRAIN = document.createElement('canvas'); GRAIN.width = GRAIN.height = 96; const g = GRAIN.getContext('2d')!, r = rnd(9); for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? 'rgba(19,35,28,.5)' : 'rgba(213,223,206,.5)'; g.fillRect(r() * 96, r() * 96, 1 + r() * 1.5, 1 + r()); } }
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = 0.09; x.fillStyle = x.createPattern(GRAIN, 'repeat')!; x.fillRect(0, 0, x.canvas.width, x.canvas.height); x.restore();
}
