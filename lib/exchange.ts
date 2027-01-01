// BharatTerminal's hall, seen from the floor: the quote board is the whole back wall. Everything that moves on it is drawn here, for the
// room's painter and for its still picture (scripts/export-placeholders.mjs): the chalked prices, the clerk on his rolling ladder, the
// ticker's tape along the top, and the brokers' backs in front, who look where the board tells them to look.
import { actor, cut, dark, ease, letter, type XY } from './actor';
import { chalkSprite, drawChalking, drawSprite, smudgeSprite } from './chalk';
import type { BoardTile, Clerk, Tick, Tile } from './bharatterminal-sim';

type Box = [number, number, number, number];
type Who = { x: number; h: number; skin: string; coat: string; hat?: 'gandhi' | 'pheta' | 'topi'; hatCol?: string; /** lifts an arm to bid, where no board of the page stands */ arm?: 1 | -1 };
const SK = ['#6B4630', '#7A5236', '#5C3D2A', '#86603F'], W = '#D5DFCE';
/** (image px, both pictures) The rows' edges; the columns LAST, CHANGE, AT (PREV too on a desktop); the ladder's three stands (left of
 *  LAST, between LAST and CHANGE, right of AT) from its foot to its rail; the clerk's height; the brokers, and the floor they are cut at. */
export const HALL = {
  desktop: { rows: [234, 330, 375, 420, 465, 510, 555], names: [72, 372], cols: { 2: [392, 560], 3: [592, 800], 4: [866, 1076], 5: [1092, 1262] } as Record<number, number[]>, stand: [566, 833, 1324], foot: 566, rail: 209, clerk: 214, tape: [186, 205], base: 905, cutY: 905,
    crowd: [{ x: 48, h: 176, skin: SK[1], coat: W, hat: 'gandhi' }, { x: 190, h: 158, skin: SK[0], coat: '#1F4B55', hat: 'topi', hatCol: '#16231E' }, { x: 372, h: 184, skin: SK[3], coat: '#C9D3BE', arm: 1 }, { x: 520, h: 160, skin: SK[2], coat: '#8A6B35', hat: 'pheta', hatCol: '#7B1F24' }, { x: 664, h: 172, skin: SK[1], coat: W, hat: 'gandhi' }, { x: 800, h: 186, skin: SK[0], coat: '#DDE4D4', arm: 1 }, { x: 938, h: 162, skin: SK[3], coat: '#24352D', hat: 'topi', hatCol: '#3A2A1F' }, { x: 1082, h: 174, skin: SK[2], coat: '#C9D3BE', hat: 'gandhi' }, { x: 1236, h: 160, skin: SK[1], coat: '#1F4B55', hat: 'pheta', hatCol: '#A9853F' }, { x: 1392, h: 182, skin: SK[0], coat: W }] as Who[] },
  phone: { rows: [176, 234, 266, 298, 330, 362, 394], names: [10, 118], cols: { 3: [122, 204], 4: [210, 288], 5: [292, 342] } as Record<number, number[]>, stand: [112, 207, 366], foot: 396, rail: 159, clerk: 104, tape: [143, 156], base: 462, cutY: 448,
    crowd: [{ x: 22, h: 53, skin: SK[1], coat: W, hat: 'gandhi' }, { x: 82, h: 47, skin: SK[0], coat: '#1F4B55', hat: 'topi', hatCol: '#16231E' }, { x: 142, h: 55, skin: SK[3], coat: '#C9D3BE' }, { x: 204, h: 48, skin: SK[2], coat: '#8A6B35', hat: 'pheta', hatCol: '#7B1F24' }, { x: 262, h: 53, skin: SK[1], coat: W, hat: 'gandhi' }, { x: 320, h: 48, skin: SK[0], coat: '#24352D', hat: 'topi', hatCol: '#3A2A1F' }, { x: 374, h: 54, skin: SK[3], coat: '#DDE4D4' }] as Who[] },
};
export type Hall = typeof HALL.desktop;
/** How high up the ladder he stands for each row (0 the ledge, 1 the rail): his working hand comes to the row's middle. */
export const feetOf = (G: Hall) => G.rows.slice(0, 6).map((y, r) => Math.max(0, Math.min(1, (G.foot - ((y + G.rows[r + 1]) / 2 + G.clerk * 0.74)) / (G.foot - G.rail))));

const CHALK = '#E3EADC', RISE = '#6FC58C', FALL = '#E88F8B', BRASS = '#A9853F', WOOD = '#6B5330', OX = '#7B1F24', INK = '#13231C';

/** One broker from behind, his middle at X, cut off at Y, h px from there to his crown. look: -1 his head turned to our left, 1 to our
 *  right; up: 0 level, 1 his head thrown back to see the top of the board; arm: 0 down, 1 a hand high. */
function broker(x: CanvasRenderingContext2D, X: number, Y: number, h: number, d: Who, o: { look: number; up: number; arm: number; point?: XY; t: number }) {
  const br = Math.sin(o.t * 1.5 + d.x) * 0.006, lk = o.look, S = ([u, v]: XY): XY => [X + u * h, Y - v * h], poly = (q: XY[], c: string) => cut(x, q.map(S), c);
  const quad = (a: XY, b: XY, wa: number, wb: number, c: string) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L / 2, ny = (b[0] - a[0]) / L / 2; poly([[a[0] + nx * wa, a[1] + ny * wa], [b[0] + nx * wb, b[1] + ny * wb], [b[0] - nx * wb, b[1] - ny * wb], [a[0] - nx * wa, a[1] - ny * wa]], c); };
  const c2 = dark(d.coat, 0.26), s2 = dark(d.skin, 0.26), hair = '#16302B', sh = 0.47 + br;
  // the arm that bids or points goes up first, behind his own head
  if (o.arm > 0.02 && d.arm) { const a = d.arm, e = ease(Math.min(1, o.arm)), to: XY = o.point ? [(o.point[0] - X) / h, (Y - o.point[1]) / h] : [a * 0.5 + Math.sin(o.t * 5 + d.x) * 0.02, 0.86 + Math.sin(o.t * 7 + d.x) * 0.02], from: XY = [a * 0.5, 0.1], L = Math.min(1, (o.point ? 0.4 : 0.86) / (Math.hypot(to[0] - a * 0.38, to[1] - 0.44) || 1)), tg: XY = [a * 0.38 + (to[0] - a * 0.38) * L, 0.44 + (to[1] - 0.44) * L], hd: XY = [from[0] + (tg[0] - from[0]) * e, from[1] + (tg[1] - from[1]) * e], el: XY = [(a * 0.38 + hd[0]) / 2 + a * 0.07 * (1 - e * 0.6), (0.44 + hd[1]) / 2];
    quad([a * 0.37, 0.4], el, 0.19, 0.15, d.coat); quad(el, [el[0] + (hd[0] - el[0]) * 0.5, el[1] + (hd[1] - el[1]) * 0.5], 0.15, 0.125, c2); quad([el[0] + (hd[0] - el[0]) * 0.46, el[1] + (hd[1] - el[1]) * 0.46], hd, 0.085, 0.066, d.skin);
    const ux = (hd[0] - el[0]) / (Math.hypot(hd[0] - el[0], hd[1] - el[1]) || 1), uy = (hd[1] - el[1]) / (Math.hypot(hd[0] - el[0], hd[1] - el[1]) || 1), H = (f: number, g: number): XY => [hd[0] + ux * f - uy * g, hd[1] + uy * f + ux * g];
    poly([H(-0.02, -0.036), H(0.07, -0.046), H(0.076, 0.044), H(-0.02, 0.036)], d.skin); if (o.point) { quad(H(0.06, -0.026), H(0.17, -0.02), 0.026, 0.02, d.skin); for (const g of [0, 0.022, 0.04]) quad(H(0.055, g), H(0.085, g), 0.022, 0.02, s2); } else for (let i = 0; i < 4; i++) quad(H(0.06, -0.036 + i * 0.024), H([0.13, 0.15, 0.148, 0.126][i], -0.046 + i * 0.03), 0.022, 0.016, i % 2 ? s2 : d.skin); quad(H(0.01, a * 0.03), H(0.06, a * 0.078), 0.026, 0.018, s2); }
  // the back: shoulders, the side away from the light, the yoke's seam, the collar
  poly([[-0.52, -0.02], [-0.5, 0.2], [-0.42, 0.37], [-0.16, sh], [0.16, sh], [0.42, 0.37], [0.5, 0.2], [0.52, -0.02]], d.coat); poly([[0.05, sh], [0.16, sh], [0.42, 0.37], [0.5, 0.2], [0.52, -0.02], [0.16, -0.02], [0.2, 0.24]], c2);
  quad([-0.36, 0.31], [0.34, 0.3], 0.008, 0.008, c2);
  // the head turns on the neck and tips back: the crown comes down toward us, the nape folds
  const up = o.up, hx = lk * 0.05, K = (u: number, v: number): XY => [hx + u, v - up * (v - 0.5) * 0.16];
  quad([0, 0.42], [hx * 0.6, 0.6], 0.2, 0.17, d.skin); quad([0.05, 0.42], [hx * 0.6 + 0.045, 0.6], 0.1, 0.08, s2); if (up > 0.3) quad([-0.07 + hx, 0.535], [0.07 + hx, 0.53], 0.012, 0.012, s2);
  poly([[-0.15, sh - 0.03], [-0.11, 0.5 + br], [0.11, 0.5 + br], [0.15, sh - 0.03], [0, sh - 0.055]], d.coat);
  const f = lk > 0 ? 1 : -1, tn = Math.abs(lk); // (the cheek and the nose come round on the side he turns to)
  if (tn > 0.25) { poly([K(f * 0.1, 0.6), K(f * (0.13 + tn * 0.035), 0.63), K(f * (0.15 + tn * 0.03), 0.7), K(f * (0.155 + tn * 0.075), 0.715), K(f * (0.15 + tn * 0.03), 0.765), K(f * (0.14 + tn * 0.02), 0.84), K(f * 0.08, 0.84)], d.skin); }
  poly([K(-0.135, 0.64), K(-0.155, 0.76), K(-0.14, 0.88), K(-0.08, 0.965), K(0, 0.99), K(0.08, 0.965), K(0.14, 0.88), K(0.155, 0.76), K(0.135, 0.64), K(0.07, 0.585), K(-0.07, 0.585)], hair);
  poly([K(-0.1, 0.63), K(0.1, 0.63), K(0.07, 0.585), K(-0.07, 0.585)], d.skin);
  for (const e of [-1, 1]) if (e !== f || tn < 0.5) poly([K(e * 0.145, 0.66), K(e * 0.19, 0.69), K(e * 0.195, 0.76), K(e * 0.15, 0.775)], e > 0 ? s2 : d.skin);
  const hc = d.hatCol ?? '#E9ECE0', h2 = dark(hc, 0.24), top = 0.99 + up * 0.03;
  if (d.hat === 'gandhi') { poly([K(-0.165, 0.8), K(-0.15, 0.93), K(-0.02, top + 0.06), K(0.13, 0.95), K(0.165, 0.8), K(0, 0.78)], hc); poly([K(-0.02, top + 0.06), K(0.13, 0.95), K(0.165, 0.8), K(0.02, 0.785)], h2); }
  else if (d.hat === 'topi') { poly([K(-0.16, 0.81), K(-0.15, 0.98), K(-0.1, top + 0.045), K(0.1, top + 0.045), K(0.15, 0.98), K(0.16, 0.81), K(0, 0.79)], hc); poly([K(0.03, top + 0.045), K(0.1, top + 0.045), K(0.15, 0.98), K(0.16, 0.81), K(0.05, 0.795)], h2); }
  else if (d.hat === 'pheta') { poly([K(-0.2, 0.8), K(-0.215, 0.9), K(-0.15, 1.01), K(0, top + 0.08), K(0.15, 1.01), K(0.215, 0.9), K(0.2, 0.8), K(0, 0.76)], hc); poly([K(0.06, top + 0.06), K(0.15, 1.01), K(0.215, 0.9), K(0.2, 0.8), K(0.06, 0.77)], h2); for (const v of [0, 0.075]) quad(K(-0.2, 0.84 + v), K(0.17, 0.93 + v), 0.012, 0.012, h2); poly([K(-0.04, 0.79), K(0.05, 0.79), K(0.1, 0.5), K(-0.01, 0.48)], hc); }
}

export type Shown = { tiles: Tile[]; board: BoardTile[]; clerk: Clerk; tape: (Tick & { left: number })[]; live: boolean; left: number; /** the crowd: 0 trading, 1 silent and looking at the gap; the gap's middle */ hush: number; gaze: XY; /** each row's gap (0 none, 1 open): wiped clean from LAST to the wall's end */ gap: number[]; /** the tape's travel */ run: number };
/** Draws all of it. P: image px to screen; k: screen px per image px; t: time (s), held still where nothing moves. */
export function drawHall(x: CanvasRenderingContext2D, G: Hall, P: (p: number[]) => number[], k: number, t: number, s: Shown, sprites: (HTMLCanvasElement | null)[] = []) {
  const p = (a: number, b: number): XY => P([a, b]) as XY, box = ([a, b, c, d]: Box): XY[] => [p(a, b), p(c, b), p(c, d), p(a, d)], big = G.clerk > 150;
  // the ticker's tape along the top of the board: it runs while ticks come in, and stands when they stop
  { const [y0, y1] = G.tape, step = big ? 118 : 74, n = Math.ceil((big ? 1460 : 410) / step) + 2, off = s.run % step; cut(x, box([-20, y0, big ? 1460 : 410, y1]), '#E9ECE0'); const tk = s.tape.length ? s.tape : null, base = Math.floor(s.run / step);
    if (tk) for (let i = 0; i < n; i++) { const q = tk[((tk.length - 1 - ((i + 1000 - base) % tk.length)) + tk.length) % tk.length], [X, Y] = p(i * step - off, (y0 + y1) / 2); letter(x, `TISCO ${q.price.toFixed(2)}`, X + step * k * 0.44, Y + 0.5 * k, (big ? 16 : 10.5) * k, s.live ? INK : '#5C6A5F', step * k * 0.86); } }
  // the board's figures
  const cell = (q: Tile): Box | null => { const c = G.cols[q.col]; return c ? [c[0], G.rows[q.row] + (q.row ? 2 : 6), c[1], G.rows[q.row + 1] - (q.row ? 2 : 8)] : null; };
  let hand: XY | null = null;
  // a row with a guess in it is stamped right across
  for (let r = 0; r < 6; r++) { const g = s.tiles.some((q, i) => q.row === r && q.col > 2 && (s.board[i].guessed && s.board[i].shown !== null || s.board[i].job?.guessed)); if (g) { const a = G.cols[3][0] - (big ? 14 : 3), c = G.cols[5][1] + (big ? 10 : 2); cut(x, box([a, G.rows[r] + 2, c, G.rows[r + 1] - 3]), OX); const [X, Y] = p((G.cols[5][0] + G.cols[5][1]) / 2, (G.rows[r] + G.rows[r + 1]) / 2); letter(x, 'GUESSED', X, Y + 1 * k, (big ? (r ? 30 : 42) : r ? 13 : 15) * k, W, (G.cols[5][1] - G.cols[5][0]) * k * 0.98); } }
  // a row with nothing left to show is one clean gap, all the way to the wall's end; the duster opens it
  for (let r = 0; r < 6; r++) if (s.gap[r] > 0.01) { const w = s.clerk.sweep?.row === r ? s.clerk.sweep : null, a = G.cols[3][0] - (big ? 18 : 4), z = big ? 1470 : 420, e = w ? G.cols[3][0] + (G.cols[5][1] - G.cols[3][0]) * (w.dir > 0 ? w.p : 1 - w.p) : 0, [x0, x1] = w ? (w.dir > 0 ? [a, e] : [e, z]) : [a, z], y0 = G.rows[r] + (r ? 1 : 3), y1 = G.rows[r + 1] - (r ? 1 : 3); x.globalAlpha = s.gap[r]; cut(x, box([x0, y0, x1, y1]), '#07110E', false); cut(x, box([x0, y0, x1, y0 + (y1 - y0) * 0.07]), '#050B09', false);
    // what the duster leaves: soft streaks of chalk dust, fading toward the end of his sweep
    const n = big ? 4 : 2, step = (z - a) / n; for (let i = 0; i < n; i++) { const q0 = a + step * i, q1 = q0 + step * 1.15; if (q0 < x0 - 2 || q1 > x1 + step * 0.3) continue; x.globalAlpha = s.gap[r] * (0.5 - i * 0.08); drawSprite(x, box([q0, y0 + 2, Math.min(q1, x1), y1 - 2]), smudgeSprite(CHALK, step * 1.15 / (y1 - y0), r * 7 + i + 2)); }
    x.globalAlpha = 1; }
  s.tiles.forEach((q, i) => {
    const c = cell(q); if (!c) return; const b = s.board[i], j = b.job, w = box(c), as = (c[2] - c[0]) / (c[3] - c[1]), sh = Math.min(192, Math.ceil((c[3] - c[1]) * k / 16) * 16), guess = (v: BoardTile | NonNullable<BoardTile['job']>) => v.guessed;
    if (q.col === 5 && (b.guessed || j?.guessed)) return; // (the stamp stands there)
    const sp = (v: string | null, g: boolean, up?: boolean) => (v === null ? null : chalkSprite(v, g ? '#F2F4EA' : q.col === 4 && up !== undefined ? (up ? RISE : FALL) : CHALK, as, { seed: i, rub: 0.3, k: q.row ? 0.8 : 0.72, sh }) ?? sprites[i]);
    if (b.shown !== null && !j) { sprites[i] = sp(b.shown, guess(b), b.up) ?? null; drawSprite(x, w, sprites[i]); return; }
    if (!j) { if (b.wiped > -1e9 && s.gap[q.row] < 0.5) drawSprite(x, w, smudgeSprite(CHALK, as, i)); return; }
    if (j.kind === 'fade') { if (j.was !== null) { x.globalAlpha = 1 - j.p; drawSprite(x, w, sp(j.was, guess(b), b.up)); } x.globalAlpha = j.p; drawSprite(x, w, sp(j.to, guess(j), j.up)); x.globalAlpha = 1; return; }
    if (j.kind === 'wipe') { const dir = j.dir ?? 1, e = dir > 0 ? j.p : 1 - j.p, X = w[0][0] + (w[1][0] - w[0][0]) * e; if (!j.dir) drawSprite(x, w, smudgeSprite(CHALK, as, i)); x.save(); x.beginPath(); if (dir > 0) x.rect(X, w[0][1] - 4, w[1][0] - X + 4, w[2][1] - w[0][1] + 8); else x.rect(w[0][0] - 4, w[0][1] - 4, X - w[0][0] + 4, w[2][1] - w[0][1] + 8); x.clip(); drawSprite(x, w, sp(j.was, guess(b), b.up)); x.restore(); if (s.clerk.tile === i && !s.clerk.sweep) hand = [X, (w[0][1] + w[2][1]) / 2]; return; }
    if (s.gap[q.row] < 0.5) drawSprite(x, w, smudgeSprite(CHALK, as, i)); const tip = drawChalking(x, w, sp(j.to, guess(j), j.up), j.p); if (s.clerk.tile === i) hand = tip;
  });
  // the last prices' time, once no tick comes: a chalk line under the top row that runs out
  if (!s.live && s.left > 0) { const a = G.cols[3][0], c = G.cols[5][1], y = G.rows[1] - (big ? 8 : 5); cut(x, box([a, y, a + (c - a) * s.left, y + (big ? 5 : 3)]), BRASS); }
  // the clerk on his ladder, hung from the brass rail, its foot on the ledge: it rolls and he rides it
  { const c = s.clerk, sw = c.sweep, q = c.pos < 2 ? [G.stand[0], G.stand[1], (c.pos - 1.5) * 2] : [G.stand[1], G.stand[2], c.pos - 2], lx = sw ? G.stand[0] + (G.stand[2] - G.stand[0]) * (c.pos - 1.5) / 1.5 : q[0] + (q[1] - q[0]) * q[2], lw = G.clerk * 0.15, H = G.clerk * k, fy = G.foot - (G.foot - G.rail) * c.up, moving = sw ? sw.dir : Math.sign(c.going ?? 0);
    for (const d of [-1, 1]) { cut(x, box([lx + d * lw - G.clerk * 0.018, G.rail - 4, lx + d * lw + G.clerk * 0.018, G.foot]), d < 0 ? '#9A7B45' : WOOD); const [wx, wy] = p(lx + d * lw, G.rail - 2); cut(x, Array.from({ length: 10 }, (_, i): XY => [wx + Math.cos(i * 0.628) * G.clerk * 0.035 * k, wy + Math.sin(i * 0.628) * G.clerk * 0.035 * k]), BRASS); }
    for (let y = G.foot - G.clerk * 0.1; y > G.rail + 6; y -= G.clerk * 0.13) cut(x, box([lx - lw, y, lx + lw, y + G.clerk * 0.028]), '#8A6B3A');
    const band = sw ? G.cols[3][0] + (G.cols[5][1] - G.cols[3][0]) * (sw.dir > 0 ? sw.p : 1 - sw.p) : 0, my = sw ? (G.rows[sw.row] + G.rows[sw.row + 1]) / 2 : 0;
    if (sw) hand = p(band, my); const [X, Y] = p(lx, fy), hd = hand as XY | null, face = sw ? (Math.abs(band - lx) > 2 ? Math.sign(band - lx) : sw.dir) : hd ? Math.sign(hd[0] - X) || -1 : moving || -1;
    const reach = hd ? Math.max(0, Math.abs(hd[0] - X) / H - 0.24) : 0, low = hd ? Math.max(0, (hd[1] - (Y - H * 0.5)) / H) : 0, lean = Math.min(0.75, reach * 1.7 + low * 1.5), bob = moving ? Math.sin(t * 20) * 0.004 : 0;
    actor(x, X, Y, H, { skin: SK[1], coat: '#E3E7D8', legs: '#5A4A2A', hat: 'round', hatCol: '#16231E', hem: 0.44, tash: true, sleeve: 0.55, belt: '#3A2A1F' }, { lean, hip: [-lean * 0.1, 0.5 + bob - low * 0.1], near: [0.14, 0.62], far: [0.12, 0.72], footN: [-0.05, 0], footF: [0.06, 0.12], gripN: 1, gripF: 1, head: hd && hd[1] < Y - H * 0.8 ? -0.2 : 0.05 }, { face, t, near: hd ?? undefined, shadow: false });
    if (hd) { const ch = sw || s.board[c.tile]?.job?.kind === 'wipe', dh = (sw ? (G.rows[sw.row + 1] - G.rows[sw.row]) * 0.86 : G.clerk * 0.12) * k, dw = G.clerk * (sw ? 0.14 : 0.16) * k; if (ch) { cut(x, [[hd[0] - dw / 2, hd[1] - dh / 2], [hd[0] + dw / 2, hd[1] - dh / 2], [hd[0] + dw / 2, hd[1] + dh / 2], [hd[0] - dw / 2, hd[1] + dh / 2]], '#CDAE62'); cut(x, [[hd[0] - dw * 0.2, hd[1] - dh / 2], [hd[0] + dw * 0.2, hd[1] - dh / 2], [hd[0] + dw * 0.2, hd[1] + dh / 2], [hd[0] - dw * 0.2, hd[1] + dh / 2]], '#5A3A22'); } else cut(x, [[hd[0] - 2 * k, hd[1] - 3 * k], [hd[0] + 2 * k, hd[1] - 3 * k], [hd[0] + 2 * k, hd[1] + 7 * k], [hd[0] - 2 * k, hd[1] + 7 * k]], '#F2F4EA'); } }
  // the brokers in front: bidding, arms up, heads turning to each other; when the board goes blank every head goes up to the gap
  x.save(); { const [, y] = p(0, G.cutY); x.beginPath(); x.rect(-50, -50, 1e5, y + 50); x.clip(); }
  const g = p(s.gaze[0], s.gaze[1]), one = big ? 5 : -1;
  G.crowd.forEach((d, i) => { const h = ease(Math.max(0, Math.min(1, s.hush * 1.5 - (i % 4) * 0.16))), idle = Math.sin(t * 0.7 + i * 2.1), bid = (1 - h) * Math.max(0, Math.sin(t * 0.9 + i * 1.7)) ** 0.5, [X, Y] = p(d.x, G.base - (big ? 24 : 0)), to = Math.max(-1, Math.min(1, (s.gaze[0] - d.x) / (big ? 420 : 120)));
    broker(x, X, Y, d.h * k * (big ? 0.86 : 1), d, { look: (Math.abs(idle) > 0.35 ? Math.sign(idle) * 0.85 : idle) * (1 - h) + to * 0.9 * h, up: 0.15 + 0.85 * h, arm: i === one && h > 0 ? h : bid, point: i === one && h > 0 ? g : undefined, t }); });
  x.restore();
}
