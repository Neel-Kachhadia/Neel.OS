// BharatTerminal's hall, seen from the floor: the quote board is the whole back wall. Everything that moves on it is drawn here, for the
// room's painter and for its still picture (scripts/export-placeholders.mjs): the chalked prices, the clerk on his rolling ladder, the
// ticker's tape along the top, and the brokers' backs in front, who look where the board tells them to look.
import { cut, ease, letter, type XY } from './actor';
import { folk, stand } from './person';
import { chalkSprite, drawChalking, drawSprite, smudgeSprite } from './chalk';
import { dusted } from './bharatterminal-sim';
import type { BoardTile, Clerk, Tile } from './bharatterminal-sim';

type Box = [number, number, number, number];
type Who = { x: number; h: number; /** which of the five men */ who: number; /** lifts an arm to bid, where no board of the page stands */ arm?: 1 | -1; /** his own coat and hat */ col?: Record<string, string> };
/** (image px, both pictures) The rows' edges; the columns LAST, CHANGE, AT (PREV too on a desktop); the ladder's three stands (left of
 *  LAST, between LAST and CHANGE, right of AT) from its foot to its rail; the clerk's height; the brokers, and the floor they are cut at. */
export const HALL = {
  desktop: { rows: [234, 330, 375, 420, 465, 510, 555], names: [72, 372], cols: { 2: [392, 560], 3: [592, 800], 4: [866, 1076], 5: [1092, 1262] } as Record<number, number[]>, stand: [566, 833, 1324], foot: 566, rail: 209, clerk: 214, tape: [186, 205], base: 905, cutY: 905,
    crowd: [{ x: 48, h: 176, who: 0, col: { coat: '#D5DFCE' } }, { x: 190, h: 158, who: 1, col: { coat: '#1F4B55', hat: '#16231E' } }, { x: 372, h: 184, who: 2, arm: 1, col: { coat: '#C9D3BE' } }, { x: 520, h: 160, who: 3, col: { coat: '#8A6B35', hat: '#7B1F24' } }, { x: 664, h: 172, who: 0, col: { coat: '#D5DFCE' } }, { x: 800, h: 186, who: 4, arm: 1, col: { coat: '#DDE4D4' } }, { x: 938, h: 162, who: 1, col: { coat: '#24352D', hat: '#3A2A1F' } }, { x: 1082, h: 174, who: 0, col: { coat: '#C9D3BE' } }, { x: 1236, h: 160, who: 3, col: { coat: '#1F4B55', hat: '#A9853F' } }, { x: 1392, h: 182, who: 2, col: { coat: '#D5DFCE' } }] as Who[] },
  phone: { rows: [176, 234, 266, 298, 330, 362, 394], names: [10, 118], cols: { 3: [122, 204], 4: [210, 288], 5: [292, 342] } as Record<number, number[]>, stand: [112, 207, 372], foot: 396, rail: 159, clerk: 104, tape: [143, 156], base: 462, cutY: 448,
    crowd: [{ x: 22, h: 53, who: 0, col: { coat: '#D5DFCE' } }, { x: 82, h: 47, who: 1, col: { coat: '#1F4B55', hat: '#16231E' } }, { x: 142, h: 55, who: 2, col: { coat: '#C9D3BE' } }, { x: 204, h: 48, who: 3, col: { coat: '#8A6B35', hat: '#7B1F24' } }, { x: 262, h: 53, who: 0, col: { coat: '#D5DFCE' } }, { x: 320, h: 48, who: 1, col: { coat: '#24352D', hat: '#3A2A1F' } }, { x: 374, h: 54, who: 4, col: { coat: '#DDE4D4' } }] as Who[] },
};
export type Hall = typeof HALL.desktop;
/** How high up the ladder he stands for each row (0 the ledge, 1 the rail): his working hand comes to the row's middle. */
export const feetOf = (G: Hall) => G.rows.slice(0, 6).map((y, r) => Math.max(0, Math.min(1, (G.foot - ((y + G.rows[r + 1]) / 2 + G.clerk * 0.74)) / (G.foot - G.rail))));

const CHALK = '#E3EADC', RISE = '#6FC58C', FALL = '#E88F8B', BRASS = '#A9853F', WOOD = '#6B5330', OX = '#7B1F24', INK = '#13231C';

/** The ticker's paper: each price where it was printed along it (image px), the newest last; how far it has run. */
export type Tape = { run: number; at: { x: number; price: number }[] };
const num = (s: string) => Number(s.replace(/,/g, ''));
/** The paper runs on by `move` px (0: it stands). The newest price on it is always the one in the board's LAST (`b`): a new price is
 *  printed as the clerk begins to change the figure, and the paper hurries until it can be read; then the same price again and again.
 *  `before`: older prices, the oldest first, to fill the paper with. `fresh`: printed again from nothing (a picture that stands still). */
export function runTape(T: Tape, big: boolean, b: BoardTile, before: number[], dt: number, move: number, fresh = false) {
  const wide = big ? 1440 : 390, step = big ? 118 : 104, j = b.job, next = j ? (j.to !== null && !j.guessed && j.kind !== 'fade' ? num(j.to) : null) : b.shown !== null && !b.guessed ? num(b.shown) : null;
  if (fresh || !T.at.length) { const p0 = next ?? before.at(-1); if (p0 === undefined) return; const old = before.filter((p, i) => p !== before[i - 1]); while (old.at(-1) === p0) old.pop(); const n = Math.ceil(wide / step) + 1;
    T.run = 0; T.at = Array.from({ length: n }, (_, i) => ({ x: wide - step * (n - i), price: i >= n - 4 ? p0 : old[old.length - 1 - Math.floor((n - 5 - i) / 3)] ?? old[0] ?? p0 })); }
  if (!move) return; let last = T.at[T.at.length - 1];
  if (next !== null && (next !== last.price || last.x + step <= T.run + wide)) { last = { x: Math.max(last.x + step, T.run + wide), price: next }; T.at.push(last); }
  const hidden = last.x + step * 0.92 - T.run - wide, fast = last.price !== T.at[T.at.length - 2]?.price && hidden > 0; T.run += fast ? Math.min(hidden, dt * 230) : move;
  while (T.at.length && T.at[0].x + step < T.run) T.at.shift();
}
export type Shown = { tiles: Tile[]; board: BoardTile[]; clerk: Clerk; tape: Tape; live: boolean; left: number; /** the crowd: 0 trading, 1 silent and looking at the gap; the gap's middle */ hush: number; gaze: XY; /** each row's gap (0 none, 1 open): wiped clean from LAST to the wall's end */ gap: number[]; };
/** Draws all of it. P: image px to screen; k: screen px per image px; t: time (s), held still where nothing moves. */
export function drawHall(x: CanvasRenderingContext2D, G: Hall, P: (p: number[]) => number[], k: number, t: number, s: Shown, sprites: (HTMLCanvasElement | null)[] = []) {
  const p = (a: number, b: number): XY => P([a, b]) as XY, box = ([a, b, c, d]: Box): XY[] => [p(a, b), p(c, b), p(c, d), p(a, d)], big = G.clerk > 150;
  const men = folk('bharatterminal');
  // the ticker's tape along the top of the board: it runs while ticks come in, and stands when they stop
  { const [y0, y1] = G.tape, step = big ? 118 : 104; cut(x, box([-20, y0, big ? 1460 : 410, y1]), '#E9ECE0');
    for (const q of s.tape.at) { const [X, Y] = p(q.x - s.tape.run, (y0 + y1) / 2); letter(x, `TISCO ${q.price.toFixed(2)}`, X + step * k * 0.44, Y + 0.5 * k, (big ? 16 : 12.5) * k, s.live ? INK : '#5C6A5F', step * k * 0.86); } }
  // the board's figures
  const cell = (q: Tile): Box | null => { const c = G.cols[q.col]; return c ? [c[0], G.rows[q.row] + (q.row ? 2 : 6), c[1], G.rows[q.row + 1] - (q.row ? 2 : 8)] : null; };
  let hand: XY | null = null;
  // a row with a guess in it is stamped right across
  for (let r = 0; r < 6; r++) { const g = s.tiles.some((q, i) => q.row === r && q.col > 2 && (s.board[i].guessed && s.board[i].shown !== null || s.board[i].job?.guessed)); if (g) { const a = G.cols[3][0] - (big ? 14 : 3), c = G.cols[5][1] + (big ? 10 : 2); cut(x, box([a, G.rows[r] + 2, c, G.rows[r + 1] - 3]), OX); const [X, Y] = p((G.cols[5][0] + G.cols[5][1]) / 2, (G.rows[r] + G.rows[r + 1]) / 2); letter(x, 'GUESSED', X, Y + 1 * k, (big ? (r ? 30 : 42) : r ? 13 : 15) * k, '#D5DFCE', (G.cols[5][1] - G.cols[5][0]) * k * 0.98); } }
  // a row with nothing left to show is one clean gap, all the way to the wall's end; the duster opens it
  for (let r = 0; r < 6; r++) if (s.gap[r] > 0.01) { const w = s.clerk.sweep?.row === r ? s.clerk.sweep : null, a = G.cols[3][0] - (big ? 18 : 4), z = big ? 1470 : 420, e = w ? G.cols[3][0] + (G.cols[5][1] - G.cols[3][0]) * (w.dir > 0 ? dusted(w.p, 1) : 1 - dusted(w.p, -1)) : 0, [x0, x1] = w ? (w.dir > 0 ? [a, e] : [e, z]) : [a, z], y0 = G.rows[r] + (r ? 1 : 3), y1 = G.rows[r + 1] - (r ? 1 : 3); x.globalAlpha = s.gap[r]; cut(x, box([x0, y0, x1, y1]), '#07110E', false); cut(x, box([x0, y0, x1, y0 + (y1 - y0) * 0.07]), '#050B09', false);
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
    if (j.kind === 'wipe') { const dir = j.dir ?? 1, e = dir > 0 ? j.p : 1 - j.p, X = w[0][0] + (w[1][0] - w[0][0]) * e; if (!s.clerk.sweep) drawSprite(x, w, smudgeSprite(CHALK, as, i)); x.save(); x.beginPath(); if (dir > 0) x.rect(X, w[0][1] - 4, w[1][0] - X + 4, w[2][1] - w[0][1] + 8); else x.rect(w[0][0] - 4, w[0][1] - 4, X - w[0][0] + 4, w[2][1] - w[0][1] + 8); x.clip(); drawSprite(x, w, sp(j.was, guess(b), b.up)); x.restore(); if (s.clerk.tile === i && !s.clerk.sweep) hand = [X, (w[0][1] + w[2][1]) / 2]; return; }
    if (s.gap[q.row] < 0.5) drawSprite(x, w, smudgeSprite(CHALK, as, i)); const tip = drawChalking(x, w, sp(j.to, guess(j), j.up), j.p); if (s.clerk.tile === i) hand = tip;
  });
  // the last prices' time, once no tick comes: a chalk line under the top row that runs out
  if (!s.live && s.left > 0) { const a = G.cols[3][0], c = G.cols[5][1], y = G.rows[1] - (big ? 8 : 5); cut(x, box([a, y, a + (c - a) * s.left, y + (big ? 5 : 3)]), BRASS); }
  // the clerk on his ladder, hung from the brass rail, its foot on the ledge: it rolls and he rides it
  { const c = s.clerk, sw = c.sweep, q = c.pos < 2 ? [G.stand[0], G.stand[1], (c.pos - 1.5) * 2] : [G.stand[1], G.stand[2], c.pos - 2], lx = sw ? G.stand[0] + (G.stand[2] - G.stand[0]) * (c.pos - 1.5) / 1.5 : q[0] + (q[1] - q[0]) * q[2], lw = G.clerk * 0.15, H = G.clerk * k, fy = G.foot - (G.foot - G.rail) * c.up, moving = sw ? sw.dir : Math.sign(c.going ?? 0);
    for (const d of [-1, 1]) { cut(x, box([lx + d * lw - G.clerk * 0.018, G.rail - 4, lx + d * lw + G.clerk * 0.018, G.foot]), d < 0 ? '#9A7B45' : WOOD); const [wx, wy] = p(lx + d * lw, G.rail - 2); cut(x, Array.from({ length: 10 }, (_, i): XY => [wx + Math.cos(i * 0.628) * G.clerk * 0.035 * k, wy + Math.sin(i * 0.628) * G.clerk * 0.035 * k]), BRASS); }
    for (let y = G.foot - G.clerk * 0.1; y > G.rail + 6; y -= G.clerk * 0.13) cut(x, box([lx - lw, y, lx + lw, y + G.clerk * 0.028]), '#8A6B3A');
    const band = sw ? G.cols[3][0] + (G.cols[5][1] - G.cols[3][0]) * (sw.dir > 0 ? dusted(sw.p, 1) : 1 - dusted(sw.p, -1)) : 0, my = sw ? (G.rows[sw.row] + G.rows[sw.row + 1]) / 2 : 0;
    if (sw) hand = p(band, my); const [X, Y] = p(lx, fy), hd = hand as XY | null, face = sw ? (Math.abs(band - lx) > 2 ? Math.sign(band - lx) : sw.dir) : hd ? Math.sign(hd[0] - X) || -1 : moving || -1;
    if (hd) { const ch = sw || s.board[c.tile]?.job?.kind === 'wipe', dh = (sw ? (G.rows[sw.row + 1] - G.rows[sw.row]) * 0.86 : G.clerk * 0.12) * k, dw = G.clerk * (sw ? 0.14 : 0.16) * k; if (ch) { cut(x, [[hd[0] - dw / 2, hd[1] - dh / 2], [hd[0] + dw / 2, hd[1] - dh / 2], [hd[0] + dw / 2, hd[1] + dh / 2], [hd[0] - dw / 2, hd[1] + dh / 2]], '#CDAE62'); cut(x, [[hd[0] - dw * 0.2, hd[1] - dh / 2], [hd[0] + dw * 0.2, hd[1] - dh / 2], [hd[0] + dw * 0.2, hd[1] + dh / 2], [hd[0] - dw * 0.2, hd[1] + dh / 2]], '#5A3A22'); } else cut(x, [[hd[0] - 2 * k, hd[1] - 3 * k], [hd[0] + 2 * k, hd[1] - 3 * k], [hd[0] + 2 * k, hd[1] + 7 * k], [hd[0] - 2 * k, hd[1] + 7 * k]], '#F2F4EA'); }
    // of his twenty reaches the nearest: one hand holds the rail, the other is where the chalk or the duster is. What is left over (a
    // few px) he makes up by leaning, the ladder with him
    if (men) { const u = hd ? Math.abs(hd[0] - X) / H : 0, v = hd ? (Y - hd[1]) / H : 0, near = (L: number[], q: number) => L.reduce((b, e, i) => (Math.abs(e - q) < Math.abs(L[b] - q) ? i : b), 0), pose = hd ? `r${near([0.13, 0.23, 0.33, 0.43], u)}${near([0.17, 0.38, 0.57, 0.74, 0.88], v)}` : 'ride', h0 = men.clerk.p[pose].h, off = (q: number, m: number) => Math.max(-m, Math.min(m, q));
      stand(x, men.clerk, pose, X + (hd ? off(hd[0] - (X + face * h0[0] / 1000 * H), H * 0.05) : 0), Y + (hd ? off(hd[1] - (Y - h0[1] / 1000 * H), H * 0.09) : 0) + (moving ? Math.sin(t * 20) * 0.004 * H : 0), H, { face, shadow: false }); } }
  // the brokers in front: bidding, arms up, heads turning to each other; when the board goes blank every head goes up to the gap
  x.save(); { const [, y] = p(0, G.cutY); x.beginPath(); x.rect(-50, -50, 1e5, y + 50); x.clip(); }

  G.crowd.forEach((d, i) => { const h = ease(Math.max(0, Math.min(1, s.hush * 1.5 - (i % 4) * 0.16))), idle = Math.sin(t * 0.7 + i * 2.1), bid = (1 - h) * Math.max(0, Math.sin(t * 0.9 + i * 1.7)) ** 0.5, [X, Y] = p(d.x, G.base - (big ? 24 : 0)), to = Math.max(-1, Math.min(1, (s.gaze[0] - d.x) / (big ? 420 : 120)));
    if (!men) return; const look = (Math.abs(idle) > 0.35 ? Math.sign(idle) * 0.85 : 0) * (1 - h) + to * h, side = look < -0.3 ? 'l' : look > 0.3 ? 'r' : 'c', H = d.h * k * (big ? 0.86 : 1) / 0.29, arm = d.arm && bid > 0.72, pose = h > 0.5 ? `u${side}` : arm ? 'bid' : side;
    stand(x, men[`b${d.who}`], pose, X, Y + H * (big ? (d.arm ? 0.755 : 0.71) : 0.745) /* (clear of the boards' words and of the plate that says the prices are invented) */, H, { face: d.arm === -1 && arm ? -1 : 1, shadow: false, col: d.col }); });
  x.restore();
}
