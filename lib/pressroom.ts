// InferScale's pressroom: a rotary press at the right, its queue across the floor, and the front page it prints, hung at the left. All that
// moves is drawn here, for the room's painter and for its still picture (scripts/export-placeholders.mjs): the cylinders and the web of
// paper, the six people and their jobs, the pressman, those turned away, and the page's big headline: the first word of the first chat.
import { actor, cut, ease, land, letter, mix, part, walk, type Dress, type Pose, type XY } from './actor';
import { CAME, type Order } from './inferscale-queue';
import { hash, SKIN } from './sprites';

/** (image px) The page [x, y, w, h] and its headline's box; the cylinders [x, y, r]; the web's path from the press over the page; the
 *  handwheel [x, y, r]; the queue: the head's x, the step, feet, height; the pressman's x; the printed roll [x, y, full length, height]. */
export const PRESS = {
  desktop: { page: [60, 70, 634, 508], head: [84, 172, 586, 196], cyl: [[872, 300, 82], [1052, 262, 62], [1052, 394, 62], [1230, 312, 96]], web: [[694, 92], [760, 86], [822, 236]], wheel: [966, 672, 44], queue: [792, 126, 814, 198], man: 892, roll: [84, 384, 440, 22] },
  phone: { page: [8, 62, 374, 250], head: [20, 136, 350, 92], cyl: [[304, 344, 23], [304, 391, 21], [0, 0, 0], [357, 366, 41]], web: [[300, 316], [300, 322], [300, 334]], wheel: [318, 430, 16], queue: [226, 33, 486, 112], man: 268, roll: [20, 236, 260, 10] },
};
export type PressGeo = { page: number[]; head: number[]; cyl: number[][]; web: number[][]; wheel: number[]; queue: number[]; man: number; roll: number[] };
const PAPER = '#E9ECE0', GREEN = '#175C39', OX = '#7B1F24', INK = '#13231C', BRASS = '#A9853F';
export const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'];
const WEAR: Dress[] = [
  { skin: SKIN[0], coat: '#5E4B2A', legs: '#2A3B33', hem: 0.44, hat: 'felt', hatCol: '#3A2A1F', tash: true }, { skin: SKIN[2], coat: '#2C6470', legs: '#D5DFCE', hem: 0.3, hat: 'topi' },
  { skin: SKIN[1], coat: '#D5DFCE', legs: '#D5DFCE', hem: 0.24, hat: 'cap', hatCol: '#E9ECE0' }, { skin: SKIN[3], coat: '#8A5A2C', legs: '#3E4F49', hem: 0.43, tie: '#13231C' },
  { skin: SKIN[0], coat: '#B8C9B0', legs: '#2C6470', hem: 0.49, sleeve: 0.5 }, { skin: SKIN[2], coat: '#7B1F24', legs: '#3E4F49', hem: 0.43, hat: 'felt', hatCol: '#5E4B2A' },
];
/** In a pressman's one-piece overalls, sleeves rolled (SOURCES.md 3). */
const PRESSMAN: Dress = { skin: SKIN[3], coat: '#8FA9A6', legs: '#8FA9A6', hem: 0.5, sleeve: 0.5, belt: '#4B6A70', specs: true, tash: true, buttons: '#24352D' };
const HOLD: Pose = { near: [0.19, 0.62], far: [0.21, 0.58], gripN: 1, gripF: 1 };
/** A short question: its card held up over the queue, so it is seen moving to the front. */
const SHOW: Pose = { ...HOLD, near: [0.13, 0.99], far: [0.09, 0.5], gripN: 1 };

export type Shift = { order: Order; ran: boolean; /** when it was started (s) */ t?: number; /** each person's place in the line now, and how fast it changes */ pos: number[]; vel: number[]; rank: number[]; /** the first chat's place (1 = first), how many are turned away, the printed length against a full roll */ chat: number; out: number; printed: number };
/** Returns where the boards point: the pressman's hand, the handwheel. */
export function drawPress(x: CanvasRenderingContext2D, G: PressGeo, P: (p: number[]) => number[], k: number, now: number, s: Shift): { hand: XY; wheel: XY } {
  const p = (a: number, b: number): XY => P([a, b]) as XY, box = (a: number, b: number, c: number, d: number): XY[] => [p(a, b), p(c, b), p(c, d), p(a, d)], port = G.page[2] < 400, z = port ? 0.5 : 1, T = s.ran ? s.t : undefined, ph = (a: number, b: number) => part(now, T, a, b), disc = (X: number, Y: number, r: number, n = 22): XY[] => Array.from({ length: n }, (_, i): XY => [X + Math.cos(i / n * 6.2832) * r, Y + Math.sin(i / n * 6.2832) * r]);
  // the cylinders turn while it prints; paper runs between them
  const spun = T === undefined ? 0 : (() => { const u = Math.max(0, now - T - 0.15), a = Math.min(u, 2.6); return a * 5 - Math.max(0, a - 1.9) ** 2 * 3.4; })();
  G.cyl.forEach(([a, b, r], i) => { if (!r) return; const [X, Y] = p(a, b), R = r * k, d = i % 2 ? -1 : 1, g = spun * d * (80 / (port ? r * 2.6 : r)); cut(x, disc(X + 4 * z * k, Y + 6 * z * k, R * 1.03), '#0B1713', false); cut(x, disc(X, Y, R), i === 3 ? '#D5DFCE' : '#5F7A74'); cut(x, disc(X, Y, R * 0.84), i === 3 ? '#B9C4B0' : '#3E5A54'); for (let j = 0; j < 5; j++) { const q = g + j * 1.2566, c = Math.cos(q), n = Math.sin(q), w = R * 0.085; cut(x, [[X + c * R * 0.16 - n * w, Y + n * R * 0.16 + c * w], [X + c * R * 0.8 - n * w, Y + n * R * 0.8 + c * w], [X + c * R * 0.8 + n * w, Y + n * R * 0.8 - c * w], [X + c * R * 0.16 + n * w, Y + n * R * 0.16 - c * w]], i === 3 ? '#8A9A86' : '#8FA9A6', false); } cut(x, disc(X, Y, R * 0.2, 14), BRASS); cut(x, disc(X, Y, R * 0.09, 10), INK, false); });
  const ribbon = (a: XY, b: XY, w: number, c: string) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L * w / 2, ny = (b[0] - a[0]) / L * w / 2; cut(x, [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]], c); };
  if (!port) { const W = G.web.map(([a, b]) => p(a, b)); ribbon(W[2], W[1], 20 * k, '#C9D3BE'); ribbon(W[1], W[0], 20 * k, PAPER); cut(x, disc(...W[1], 13 * k, 14), BRASS); cut(x, disc(...W[1], 5 * k, 10), INK, false); const [c0, c1, c2, c3] = G.cyl; for (const [a, b] of [[[c0[0] + c0[2] * 0.72, c0[1] - c0[2] * 0.7], [c1[0] - c1[2] * 0.4, c1[1] - c1[2] * 0.92]], [[c2[0] + c2[2] * 0.3, c2[1] + c2[2] * 0.95], [c3[0] - c3[2] * 0.5, c3[1] + c3[2] * 0.87]]]) ribbon(p(a[0], a[1]), p(b[0], b[1]), 14 * k, '#C9D3BE'); }
  // the handwheel that starts it
  const [hx, hy, hr] = G.wheel, [WX, WY] = p(hx, hy), R = hr * k, turn = ease(ph(60, 760)) * 7; cut(x, disc(WX, WY, R), BRASS); cut(x, disc(WX, WY, R * 0.76), INK, false); for (let j = 0; j < 4; j++) { const q = turn + j * 1.5708 + 0.4; ribbon([WX, WY], [WX + Math.cos(q) * R * 0.86, WY + Math.sin(q) * R * 0.86], R * 0.15, '#CDAE62'); } cut(x, disc(WX, WY, R * 0.2, 12), '#D9C48F'); const knob: XY = [WX + Math.cos(turn + 3.55) * R * 0.88, WY + Math.sin(turn + 3.55) * R * 0.88]; cut(x, disc(...knob, R * 0.17, 12), OX);
  // the page: what came before the first word, and the word itself. Early: across the whole page. Late: squeezed in after two long jobs
  { const [a, b, w, h] = G.head, late = s.chat > 1, due = 420 + (s.chat - 1) * 850, u = land(ph(due, due + 320)), line = (X0: number, X1: number, Y: number, c: string) => cut(x, box(X0, Y, X1, Y + (port ? 1.6 : 3.2)), c, false);
    x.save(); { const [X0, Y0] = p(a - 6, b - 4), [X1, Y1] = p(a + w + 6, b + h + 4); x.beginPath(); x.rect(X0, Y0, X1 - X0, Y1 - Y0); x.clip(); }
    if (!s.ran) { const [X, Y] = p(a + w / 2, b + h * 0.46); letter(x, 'NO WORD YET', X, Y, h * 0.5 * k, '#56665A', w * 0.98 * k); }
    else { if (late) for (let j = 0; j < s.chat - 1; j++) { const c0 = a + j * w * 0.3, c1 = c0 + w * 0.27, f = part(now, T, 300 + j * 850, 1120 + j * 850), n = port ? 9 : 11; if (f > 0) letter(x, `LONG JOB ${j + 1}`, ...p((c0 + c1) / 2, b + h * 0.1), h * (port ? 0.15 : 0.12) * k, '#5A3A22', (c1 - c0) * k); for (let i = 0; i < n * f; i++) line(c0, c0 + (c1 - c0) * (i % 4 === 3 ? 0.6 : 0.92 + 0.08 * hash(i, j)), b + h * (0.22 + i * 0.77 / n), '#7C8A78'); }
      if (u > 0) { const [X, Y] = late ? p(a + w * 0.805, b + h * 0.52) : p(a + w / 2, b + h * 0.5); letter(x, 'HELLO', X, Y + (1 - u) * h * 0.5 * k, (late ? 0.4 : 1.02) * h * k, late ? INK : '#1B6B43', (late ? w * 0.37 : w) * k); if (late) letter(x, 'AT LAST', X, Y + h * 0.3 * k, h * 0.13 * k, OX, w * 0.37 * k); } }
    x.restore(); }
  // the printed roll along the page's foot, against the length of a full one
  { const [a, b, L, h] = G.roll, e = s.ran ? L * s.printed * ease(ph(700, 2500)) : 0; cut(x, box(a, b + h * 0.36, a + L, b + h * 0.64), '#B4BFA9', false); if (e > 1) { cut(x, box(a, b, a + e, b + h), s.printed < 1 ? '#8B2329' : '#1B6B43'); for (let i = 0; i < e / (14 * z) - 1; i++) cut(x, box(a + (i * 14 + 6) * z, b + h * 0.24, a + (i * 14 + 8) * z, b + h * 0.76), PAPER, false); } cut(x, box(a + L - 2 * z, b - h * 0.5, a + L + 2 * z, b + h * 1.5), INK, false); letter(x, 'FULL ROLL', ...p(a + L + (port ? 7 : 14), b + h * 0.56), h * (port ? 1.1 : 0.94) * k, INK, 150 * z * k, undefined, 'left'); }
  // the queue: each stands where the chosen order puts them; the long jobs are long. Those the press has no time for turn round and go
  const [qx, gap, feet, qh] = G.queue, H = qh * k, FY = p(0, feet)[1], n = CAME.length, come = ph(150, 480), leave = ph(1500, 2300);
  s.rank.map((id, r) => ({ id, r })).sort((a, b) => Number(CAME[a.id] === 'chat') - Number(CAME[b.id] === 'chat') || b.r - a.r).forEach(({ id, r }) => {
    const chat = CAME[id] === 'chat', sp = s.pos[id], v = s.vel[id], gone = s.ran && r >= n - s.out && leave > 0, back = gone || v > 0.15, mv = Math.abs(v) > 0.15 || (gone && leave < 1), off = gone ? ease(leave) * 0.34 : 0, X = p(qx - (sp + off) * gap, 0)[0] + (r === 0 && s.ran ? ease(come) * gap * 0.2 * k : 0), hh = H * (0.95 + hash(id, 5) * 0.09), pass = chat && Math.abs(sp - r) > 0.35 ? H * 0.07 : 0;
    const q: Pose = mv ? { ...walk(((sp + off) * gap * k) / hh * (back ? 1 : -1)), near: chat ? SHOW.near : HOLD.near, far: chat ? SHOW.far : HOLD.far, gripN: 1, gripF: 1 } : gone ? { ...HOLD, head: 0.2 } : s.ran && r === 0 && come > 0 ? mix(chat ? SHOW : HOLD, { ...HOLD, near: [0.3, 0.68], far: [0.24, 0.6] }, ease(come)) : chat ? SHOW : { ...HOLD, head: (id % 3) * 0.05 };
    const hd = actor(x, X, FY + pass, hh, WEAR[id], q, { face: back ? -1 : 1, t: now + id * 3 }), [a, b] = hd.near, w = (chat ? 84 : 74) * z * k, h = (chat ? 44 : 38) * z * k, f = back ? -1 : 1;
    if (!chat) { const L2 = Math.min(h * 2.9, FY - b - h * 0.4), q2 = w * 0.38; for (let j = 0; j < 4; j++) { const y0 = b + (L2 * j) / 4, y1 = b + (L2 * (j + 1)) / 4, e = (j % 2 ? -1 : 1) * 3 * z * k; cut(x, [[a - q2 - e, y0], [a + q2 - e, y0], [a + q2 + e, y1], [a - q2 + e, y1]], j % 2 ? '#C9B78A' : '#E6D6A8'); for (let i = 1; i < 4; i++) cut(x, [[a - q2 * 0.7, y0 + (y1 - y0) * i * 0.25], [a + q2 * (0.2 + 0.5 * hash(i, j)), y0 + (y1 - y0) * i * 0.25], [a + q2 * (0.2 + 0.5 * hash(i, j)), y0 + (y1 - y0) * i * 0.25 + 1.5 * z * k], [a - q2 * 0.7, y0 + (y1 - y0) * i * 0.25 + 1.5 * z * k]], INK, false); } }
    cut(x, [[a - w * 0.5, b - h * 0.8], [a + w * 0.5, b - h * 0.86], [a + w * 0.5, b + h * 0.22], [a - w * 0.5, b + h * 0.26]], gone ? '#8B2329' : chat ? GREEN : '#D9C48F'); void f;
    if (gone) { letter(x, 'TURNED', a, b - h * 0.5, h * 0.4, PAPER, w * 0.86); letter(x, 'AWAY', a, b - h * 0.08, h * 0.4, PAPER, w * 0.86); } else letter(x, chat ? 'CHAT' : 'LONG', a, b - h * 0.28, h * 0.6, chat ? PAPER : INK, w * 0.88);
  });
  // the pressman: takes the next one's paper, then turns the wheel
  const take = s.ran ? ease(come) * (1 - ease(ph(480, 620))) : 0, work = s.ran ? ease(ph(0, 120)) * (1 - ease(ph(760, 950))) : 0, face = work > 0.5 ? 1 : -1, MX = p(G.man, 0)[0], o = actor(x, MX, FY - 4 * z * k, H * 1.08, PRESSMAN, { near: [0.24 + take * 0.1, 0.64], far: [0.14, 0.56], lean: work * 0.1, gripN: work > 0.5 ? 1 : 0.2 }, { face, t: now, ...(work > 0.5 ? { near: knob } : {}) });
  return { hand: [o.near[0], o.near[1] - 10 * z * k], wheel: port ? [WX, WY - R] : [WX + R, WY] };
}
