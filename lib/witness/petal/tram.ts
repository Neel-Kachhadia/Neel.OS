// The last tram of the opening, built as a thing with an inside (the film's own tram, lib/witness/film/paint.ts, stays as it is). From near to far: roof edge, handrails
// and sill that stand off the wall, the wall, the window frames' inner edges, who sits there, a seat back, straps, the aisle, who sits across it, the far
// windows with the street in them. She has the first window; in front of it is the open platform, with its wet canvas let down on the far side: one calm, dark
// place, for the flower. Metres; its front is at z = 0 and looks towards -z, its near side is at x = -HALF.
import type { Quad, V3 } from '../film/set';
import type { FilmKit } from '../film/paint';
export const HALF = 1.1, FRONT = 1.85, BAY = 0.92, BAYS = 6, BACK = FRONT + BAY * BAYS, LEN = BACK + 1.95, HER = FRONT + BAY / 2, SILL = 1.527, TOP = 2.89, FLOOR = 0.62;
/** a window's opening, in shares of its bay (from the rear) and metres */
const OPEN = [0.115, 0.885, SILL, 2.217] as const, RED: V3 = [0.46, 0.085, 0.095], CREAM: V3 = [0.80, 0.66, 0.42], BRASS: V3 = [0.70, 0.50, 0.22], WOOD: V3 = [0.40, 0.20, 0.10], DARK: V3 = [0.045, 0.085, 0.085], ROOF: V3 = [0.12, 0.22, 0.21];
/** who sits where: the bay, near the window or across the aisle, which of the eight, how far along. The girl has bay 0 */
const SEATS: [number, 0 | 1, number, number, number?][] = [[0, 1, 5, -0.10], [1, 1, 6, 0.12], [1, 0, 2, 0.02], [2, 1, 1, 0.16], [2, 0, 0, -0.03], [3, 1, 3, -0.10], [4, 0, 4, 0.03], [5, 1, 7, 0.05]];
export type Ride = { t: number; lit?: number; fade?: number; swing?: number; roll?: number; dip?: number; far?: boolean; girl?: 'bored' | 'sees' | 'glad' | 'none'; /** what is drawn: all of it, only what is behind her, or only what is in front of her */ part?: 'behind' | 'before' };
export class Tram {
  constructor(private K: FilmKit) {}
  quads(o: Ride): Quad[] {
    const K = this.K, lit = o.lit ?? 1, a = o.fade ?? 1, Q: Quad[] = [], roll = o.roll ?? 0, dip = o.dip ?? 0, warm = Math.min(1.10, 0.25 + 0.8 * lit), t = o.t; let turn = 0;
    const P = (x: number, y: number, z: number): V3 => [x + roll * y, y - (y > 0.25 ? dip : 0), z];
    const put = (p: V3[], tex: string, more: Partial<Quad> = {}) => { turn++; Q.push({ p: p as Quad['p'], tex, lit, a, wet: false, turn, ...more }); };
    /** along the tram: rear and front edge, bottom and top, and which part of a picture (left, right, top, bottom) */
    const side = (x: number, rear: number, fore: number, y0: number, y1: number, tex: string, u: readonly number[] = [0, 1, 0, 1], more: Partial<Quad> = {}) => put([P(x, y0, rear), P(x, y0, fore), P(x, y1, rear), P(x, y1, fore)], tex, { uv: [u[0], u[2], u[1] - u[0], u[3] - u[2]], ...more });
    const flat = (x: number, z0: number, z1: number, y0: number, y1: number, col: V3, k = 1, more: Partial<Quad> = {}) => side(x, z1, z0, y0, y1, 'flat', undefined, { col, lit: lit * k, ...more });
    const level = (y: number, x0: number, x1: number, z0: number, z1: number, col: V3, k = 1, more: Partial<Quad> = {}) => put([P(x0, y, z1), P(x0, y, z0), P(x1, y, z1), P(x1, y, z0)], 'flat', { col, lit: k, ...more });
    const cross = (z: number, x0: number, x1: number, y0: number, y1: number, col: V3, k = 1, more: Partial<Quad> = {}) => put([P(x0, y0, z), P(x1, y0, z), P(x0, y1, z), P(x1, y1, z)], 'flat', { col, lit: k, ...more });
    /** a bar that stands off the wall: its shadow on the wall, its ends, its lit top, its face with a light and a dark line */
    const bar = (x: number, out: number, z0: number, z1: number, y0: number, y1: number, col: V3, k = 1, tex?: [string, number[]]) => { flat(x - 0.004, z0 + 0.01, z1 + 0.03, y0 - out * 0.75, y0, [0.03, 0.04, 0.04], 1, { a: 0.55 * a }); cross(z0, x - out, x, y0, y1, col, 0.45 * k * lit); cross(z1, x - out, x, y0, y1, col, 0.45 * k * lit); level(y0, x - out, x, z0, z1, col, 0.30 * k * lit); level(y1, x - out, x, z0, z1, col, 1.12 * k * lit); if (tex) side(x - out, z1, z0, y0, y1, tex[0], tex[1], { wet: true, lit: k * lit }); else flat(x - out, z0, z1, y0, y1, col, 0.86 * k, { wet: true }); const h = y1 - y0; flat(x - out - 0.001, z0, z1, y1 - h * 0.18, y1, col, 1.25 * k); flat(x - out - 0.001, z0, z1, y0, y0 + h * 0.22, col, 0.42 * k); };
    /** an upright rail or pole: three strips of light round it, and its shadow */
    const pole = (x: number, z: number, r: number, y0: number, y1: number, col: V3 = BRASS, k = 1, wall?: number) => { if (wall !== undefined) flat(wall - 0.003, z + r * 0.6, z + r * 3.4, y0 - 0.02, y1 - 0.03, [0.03, 0.03, 0.03], 1, { a: 0.5 * a }); flat(x, z - r, z + r, y0, y1, col, 0.62 * k, { wet: true }); flat(x - 0.001, z + r * 0.05, z + r * 0.72, y0, y1, col, 1.30 * k); flat(x - 0.001, z - r, z - r * 0.5, y0, y1, col, 0.24 * k); };
    const person = (cell: readonly (number | undefined)[], size: number[], x: number, z: number, y: number, m: number, tex: string, sway: number, l: number, flip = false, grow = 0) => { const C = cell as number[], w = C[2] / m, h = (C[3] / m) * (1 + grow), k: [number, number, number, number] = [C[0] / size[0], C[1] / size[1], C[2] / size[0], C[3] / size[1]]; put([P(x, y, z + w / 2), P(x, y, z - w / 2), P(x, y + h, z + w / 2 + sway), P(x, y + h, z - w / 2 + sway)], tex, { uv: flip ? [k[0] + k[2], k[1], -k[2], k[3]] : k, lit: l }); };
    const N = -HALF, sw = o.swing ?? 0, inner = 0.10;
    if (o.part !== 'before') {
      // ---- under it: a dark shadow on the road, the lamps' light beside it, wheels and beams set back under the floor
      put([[N - 0.32, 0.013, LEN], [N - 0.32, 0.013, 0.1], [HALF + 0.3, 0.013, LEN], [HALF + 0.3, 0.013, 0.1]], 'under', { lit: 1, a: 0.92 * a });
      for (let i = 0; i < BAYS; i++) { const z = FRONT + (i + 0.5) * BAY; put([[N - 1.55, 0.014, z + 0.62], [N - 1.55, 0.014, z - 0.62], [N - 0.18, 0.014, z + 0.40], [N - 0.18, 0.014, z - 0.40]], 'spill', { lit: 1.05 * warm, a: 0.55 * a * Math.min(1, lit) }); }
      const v = (px: number) => px / 1024; side(N + 0.55, LEN, 0, 0, 0.72, 'ts', [0.002, 0.997, v(815), v(941)], { lit: 0.30 * lit }); side(N + 0.22, LEN, 0, 0, 0.74, 'ts', [0.002, 0.997, v(815), v(941)], { lit: 0.85 * lit, wet: true }); side(-0.62, LEN + 0.1, 0.1, TOP - 0.05, TOP + 1.9, 'ts', [0.002, 0.997, v(68), v(368)]);
      // ---- inside, from the far side to ours
      for (let i = 0; i < BAYS; i++) { const z = FRONT + i * BAY; side(HALF, z + BAY, z, 0.3, 3.02, 'tif', [(3 - (i % 4)) / 4, (4 - (i % 4)) / 4, 0, 1], { lit: 0.92 * warm }); }
      level(FLOOR - 0.1, N, HALF, FRONT, BACK, WOOD, 0.5 * warm); level(TOP + 0.02, N, HALF, FRONT, BACK, RED, 0.5 * warm);
      for (const z of [FRONT + 0.03, BACK - 0.03]) { cross(z, N, HALF, 0.4, TOP, WOOD, 0.62 * warm); put([P(-0.40, FLOOR - 0.1, z), P(0.40, FLOOR - 0.1, z), P(-0.40, 2.45, z), P(0.40, 2.45, z)], 'te', { uv: [0.725, 0.24, 0.25, 0.70], lit: 0.95 * warm }); }
      const sway = (i: number) => sw * 0.16 + 0.006 * Math.sin(t * 0.9 + i * 2.1), breath = (i: number) => 0.006 * Math.sin(t * (1.3 + (i % 3) * 0.17) + i);
      /** a seat back across the tram: slats with an edge */
      const seat = (z: number, x0: number, x1: number, k: number) => { cross(z, x0, x1, 0.5, 1.36, WOOD, 0.55 * k); for (let j = 0; j < 4; j++) { const y = 0.72 + j * 0.17; cross(z - 0.004, x0, x1, y, y + 0.115, WOOD, (1.05 + 0.08 * (j % 2)) * k); cross(z - 0.005, x0, x1, y + 0.095, y + 0.115, CREAM, 0.72 * k); } level(1.36, x0, x1, z - 0.03, z + 0.03, CREAM, 0.8 * k); flat(x0 - 0.002, z - 0.03, z + 0.03, 0.4, 1.40, WOOD, 1.25 * k); flat(x0 - 0.003, z - 0.03, z - 0.014, 0.4, 1.40, CREAM, 0.7 * k); };
      const strap = (x: number, z: number, i: number) => { const s = sw * 1.7 + 0.03 * Math.sin(t * 1.25 + i * 1.9), l = 0.40, w = 0.075, y = 2.86, c = Math.cos(s), n = Math.sin(s), R = (dx: number, dy: number): V3 => P(x, y - dy * c - dx * n, z - dx * c + dy * n); put([R(-w, l), R(w, l), R(-w, 0), R(w, 0)], 'strap', { lit: warm }); };
      const lamp = (z: number, i: number) => { const s = sw * 1.5 + 0.02 * Math.sin(t * 1.3 + i), W = 0.25, H = 0.37, y = 2.98, c = Math.cos(s), n = Math.sin(s), R = (dx: number, dy: number): V3 => P(0, y - dy * c - dx * n, z - dx * c + dy * n); put([R(-W, H), R(W, H), R(-W, 0), R(W, 0)], 'tl', { lit: warm * 1.06 }); };
      for (let i = 0; i < BAYS; i++) seat(FRONT + (i + 0.97) * BAY, 0.24, HALF - 0.03, 0.70 * warm); for (const [i, n, w, d] of SEATS) if (n) person(K.pa.cells[w], K.pa.size, 0.58, FRONT + (i + 0.5) * BAY - d, 1.30, 640, 'pa', sway(w), 0.76 * warm, w === 4, breath(w));
      for (let i = 0; i < 9; i++) strap(0.36, FRONT + 0.35 + i * 0.62, i); lamp(FRONT + BAY * 1.45, 0); lamp(FRONT + BAY * 4.2, 1); for (let i = 0; i < 9; i++) strap(-0.34, FRONT + 0.16 + i * 0.64, i + 4);
      for (let i = BAYS - 1; i >= 0; i--) { seat(FRONT + (i + 0.97) * BAY, N + 0.06, -0.24, 0.95 * warm); } for (const [i, n, w, d] of SEATS) if (!n) person(K.pa.cells[w], K.pa.size, -0.70, FRONT + (i + 0.5) * BAY - d, 1.27, 610, 'pa', sway(w), warm, w === 4, breath(w));
      // ---- the front platform, open to us: far gate, the canvas let down against the rain, floor, roof
      side(HALF - 0.02, FRONT, 0.02, 0.40, 1.24, 'te', [0.31, 0.64, 0.565, 0.87], { lit: 0.36 }); side(HALF - 0.10, FRONT + 0.02, -0.12, 1.06, TOP, 'canvas', [0, 1, 0, 1], { lit: 0.92 }); level(FLOOR - 0.12, N, HALF, 0, FRONT, WOOD, 0.42 * lit); level(TOP - 0.02, N, HALF, 0, FRONT, DARK, 1);
      if (o.girl && o.girl !== 'none') person(K.gb.cells[{ bored: 0, sees: 1, glad: 2 }[o.girl]], K.gb.size, N + 0.10, HER + 0.02, SILL - 0.05 + (o.girl === 'bored' ? 0 : 0.012), 900, 'gb', sway(9) * 0.4, warm);
      // ---- the frames' inner edges: the wall is as thick as a hand
      for (let i = 0; i < BAYS; i++) { const z = FRONT + (i + 1) * BAY, z1 = z - OPEN[0] * BAY, z0 = z - OPEN[1] * BAY; level(OPEN[3], N, N + inner, z0, z1, RED, 0.40 * warm); level(OPEN[2], N, N + inner + 0.03, z0, z1, CREAM, 0.92 * warm); for (const [zz, k] of [[z0, 0.95], [z1, 0.50]] as const) put([P(N, OPEN[2], zz), P(N + inner, OPEN[2], zz), P(N, OPEN[3], zz), P(N + inner, OPEN[3], zz)], 'flat', { col: RED, lit: k * warm }); }
    }
    if (o.part !== 'behind') {
      // ---- the wall with its windows, and what stands off it
      for (let i = 0; i < BAYS; i++) { const z = FRONT + i * BAY, u = [(3 - (i % 4)) / 4, (4 - (i % 4)) / 4]; side(N, z + BAY, z, 0.28, TOP, 'tb', [u[0], u[1], 0, 1], { wet: true }); }
      // the shadow the roof edge throws down the wall
      side(N - 0.003, BACK, FRONT, TOP - 0.34, TOP, 'eave', undefined, { lit: 1, a: 0.85 * a });
      bar(N, 0.075, FRONT, BACK, SILL - 0.052, SILL - 0.006, CREAM, 0.92); bar(N, 0.035, FRONT, BACK, 1.205, 1.295, CREAM, 0.95, ['tb', [0, 1, 0.613, 0.646]]); bar(N, 0.05, FRONT, BACK, 0.29, 0.36, ROOF, 1.0);
      for (const z of [BACK - 0.06, FRONT + 1.02 * BAY, FRONT + 3.02 * BAY]) pole(N - 0.065, z, 0.016, 1.02, 2.10, BRASS, lit, N);
      // the corner: the end wall has a side too, and turns away from us
      for (const [z, k] of [[FRONT, 0.30], [BACK, 0.42]] as const) { put([P(N, 0.28, z), P(N + 0.30, 0.28, z), P(N, TOP, z), P(N + 0.30, TOP, z)], 'flat', { col: RED, lit: k * lit }); }
      // ---- the front platform's near side: rounded dash, driver, corner pole
      person([0, 0, K.td.size[0], K.td.size[1]], K.td.size, N + 0.34, 0.34, 1.36, 600, 'td', 0, 0.8 * lit); side(N, -0.04, 0.42, 0.28, 1.40, 'te', [0.02, 0.28, 0.585, 0.965], { wet: true }); pole(N - 0.01, 0.44, 0.024, 0.4, TOP, BRASS, lit);
      // ---- the rear platform: what is behind the conductor
      side(N + 1.70, BACK + 1.88, BACK, 0.40, 1.24, 'te', [0.31, 0.64, 0.565, 0.87], { lit: 0.36 }); side(N + 1.62, BACK + 1.88, BACK, 1.06, TOP, 'canvas', [0, 1, 0, 1], { lit: 0.85 }); level(FLOOR - 0.13, N + 0.62, N + 1.7, BACK, LEN - 0.1, WOOD, 0.6 * lit); level(FLOOR - 0.12, N, N + 0.62, BACK, LEN - 0.1, WOOD, 0.8 * lit); level(TOP - 0.04, N, N + 1.7, BACK, LEN, DARK, 1);
      // ---- the roof's edge hangs over all of it
      bar(N, 0.17, -0.18, LEN + 0.12, TOP - 0.035, TOP + 0.075, ROOF, 1.0); flat(N - 0.172, -0.18, LEN + 0.12, TOP + 0.055, TOP + 0.075, CREAM, 0.42); side(N - 0.10, LEN + 0.1, -0.16, TOP + 0.07, TOP + 0.27, 'te', [0.1, 0.98, 0.135, 0.20], { lit: 0.8 * lit }); side(N - 0.02, LEN - 0.12, LEN - 1.75, TOP + 0.20, TOP + 0.52, 'te', [0.17, 0.99, 0.005, 0.125]); side(N - 0.02, 1.65, 0.05, TOP + 0.20, TOP + 0.52, 'te', [0.17, 0.99, 0.005, 0.125]);
      put([P(-1.17, 0, LEN - 0.02), P(1.17, 0, LEN - 0.02), P(-1.17, 3.5, LEN - 0.02), P(1.17, 3.5, LEN - 0.02)], 'tr', { uv: [1, 0, -1, 1], wet: true });
    }
    if (o.far) for (const q of Q) q.p = q.p.map(([x, y, z]) => [-x, y, z]) as Quad['p'];
    return Q.map((q) => ({ ...q, of: [0, 0, LEN / 2] as V3 }));
  }
  /** the rear platform's near side, in front of the conductor: the curved end, the pole he holds, the step */
  gate(o: Ride): Quad[] {
    const lit = o.lit ?? 1, a = o.fade ?? 1, roll = o.roll ?? 0, dip = o.dip ?? 0, Q: Quad[] = [], X = (x: number, y: number, z: number): V3 => [(x + roll * y) * (o.far ? -1 : 1), y - dip, z], flat = (x: number, z0: number, z1: number, y0: number, y1: number, col: V3, k: number) => Q.push({ p: [X(x, y0, z1), X(x, y0, z0), X(x, y1, z1), X(x, y1, z0)], tex: 'flat', col, lit: lit * k, a, wet: true, of: [0, 0, LEN / 2], turn: 1200 + Q.length });
    Q.push({ p: [X(-HALF, 0.28, LEN), X(-HALF, 0.28, LEN - 0.52), X(-HALF, 1.36, LEN), X(-HALF, 1.36, LEN - 0.52)], tex: 'te', uv: [0.02, 0.585, 0.26, 0.38], lit, a, wet: true, of: [0, 0, LEN / 2], turn: 1199 }); const z = BACK + 1.18, r = 0.024, x = -HALF - 0.02; flat(x, z - r, z + r, 0.42, TOP, BRASS, 0.62); flat(x - 0.001, z, z + r * 0.7, 0.42, TOP, BRASS, 1.3); flat(x - 0.001, z - r, z - r * 0.5, 0.42, TOP, BRASS, 0.24); return Q;
  }
}
// ---- its few pictures drawn in code
const sheet = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; }, R = (i: number, k: number) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
/** a dry brush: many thin lines side by side, some of them missing */
const dry = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, col: string, n: number, seed: number, down = true) => { g.fillStyle = col; for (let i = 0; i < n; i++) { const p = R(i, seed), q = R(i, seed + 1), l = 0.25 + 0.75 * R(i, seed + 2); if (down) g.fillRect(x + p * w, y + q * h * (1 - l), 1 + 2.5 * R(i, seed + 3), h * l); else g.fillRect(x + q * w * (1 - l), y + p * h, w * l, 1 + 2.5 * R(i, seed + 3)); } };
export function pictures(): Record<string, HTMLCanvasElement> {
  // wet canvas let down on the far side: dark, calm, a few soft folds
  const [canvas, g] = sheet(512, 640); g.fillStyle = '#12302f'; g.fillRect(0, 0, 512, 640); for (let i = 0; i < 7; i++) { const x = 20 + i * 76 + 14 * R(i, 3); g.fillStyle = 'rgba(8,24,25,.55)'; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 14, 300, x + 2, 640); g.lineTo(x + 26, 640); g.quadraticCurveTo(x + 32, 300, x + 16, 0); g.fill(); dry(g, x + 28, 0, 20, 640, 'rgba(40,82,78,.20)', 16, i * 5 + 1); } dry(g, 0, 0, 512, 640, 'rgba(6,20,21,.14)', 120, 9); g.fillStyle = 'rgba(5,16,17,.8)'; g.fillRect(0, 0, 512, 26); g.fillRect(0, 612, 512, 28); g.fillStyle = 'rgba(70,96,86,.5)'; g.fillRect(0, 608, 512, 5);
  const [strap, s] = sheet(96, 256); s.fillStyle = '#4a1a16'; s.fillRect(40, 0, 17, 150); s.fillStyle = '#7d3524'; s.fillRect(43, 0, 6, 150); s.fillStyle = '#c9a268'; s.fillRect(36, 128, 25, 15); s.lineWidth = 15; s.strokeStyle = '#3a130f'; s.beginPath(); s.ellipse(48, 198, 27, 44, 0, 0, 7); s.stroke(); s.lineWidth = 6; s.strokeStyle = '#8c4028'; s.beginPath(); s.ellipse(46, 196, 28, 45, 0, 1.9, 5.0); s.stroke();
  const [under, u] = sheet(256, 64); { const n = u.createLinearGradient(0, 0, 0, 64); n.addColorStop(0, 'rgba(4,9,9,0)'); n.addColorStop(0.3, 'rgba(4,9,9,.95)'); n.addColorStop(0.8, 'rgba(4,9,9,.95)'); n.addColorStop(1, 'rgba(4,9,9,0)'); u.fillStyle = n; u.fillRect(3, 0, 250, 64); }
  // light from a window, broken by the wet stones
  const [spill, l] = sheet(128, 128); for (let i = 0; i < 46; i++) { const y = R(i, 1) * 124, w = (0.25 + 0.75 * R(i, 2)) * (50 + 0.55 * y), k = 0.16 + 0.5 * (1 - y / 128); l.fillStyle = `rgba(214,158,74,${k.toFixed(2)})`; l.beginPath(); l.ellipse(64 + (R(i, 3) - 0.5) * 26, y, w / 2, 1.2 + 2.4 * R(i, 4), 0, 0, 7); l.fill(); }
  const [eave, e] = sheet(256, 64); { const n = e.createLinearGradient(0, 0, 0, 64); n.addColorStop(0, 'rgba(5,9,9,.86)'); n.addColorStop(0.42, 'rgba(5,9,9,.70)'); n.addColorStop(0.5, 'rgba(5,9,9,.30)'); n.addColorStop(1, 'rgba(5,9,9,0)'); e.fillStyle = n; e.fillRect(0, 0, 256, 64); }
  return { canvas, strap, under, spill, eave };
}
