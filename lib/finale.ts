// The last screen's street: the opening painting of Dalal Street, evening now, every window lit. Its lights can be put out row by row
// (from the skyline down to the pavement: windows, the tram, the street lamps) and lit again in reverse. Image px of the opening
// painting; the painter draws on the living layer over it.
import type { Manifest, Mapper } from './engine';
import { tramCar } from './tram';

type Q = number[]; // a lit pane: x, y, width, height (lean: how far its foot sits right of its head) or eight numbers, its corners
const row = (y: number, h: number, xs: number[], x0 = 1002.5): Q[] => xs.map((c) => [x0 + 37.4 * c + (y - 284) * 0.013, y, 19.5, h]);
const PANES: Record<'desktop' | 'phone', { win: Q[]; lamps: Q[]; box: Q }> = {
  desktop: {
    win: [...row(222.5, 34, [0, 5]), ...row(284, 34, [0, 1, 2, 3, 4, 5]), ...row(337.5, 35, [0, 1, 2, 3, 4, 5]), ...row(397, 35, [2, 3, 4]), ...row(457, 36, [3, 4]), ...row(518, 36, [3, 4]),
      [656.5, 216.5, 6, 80], [712, 242, 4, 44], [681, 290, 5, 65], [668, 362, 6, 70], [704, 360, 5, 50], [678.5, 386, 5, 64], [709.5, 404, 4, 42], [696, 423, 4, 53], [707.5, 450, 4, 45], [649, 453, 7, 78], [663, 470, 7, 70],
      [1189.5, 447.5, 1213, 436.5, 1217, 516.5, 1193, 522.5], [1255, 418.5, 1286.5, 405, 1293, 498.5, 1260, 506.5], [1346.5, 379, 1393, 360, 1401.5, 472.5, 1354, 483.5], [1186.5, 551, 1231.5, 547.5, 1238, 681, 1184, 674]],
    lamps: [[730, 562, 7, 11], [685, 517, 13, 18]], box: [680, 572, 21, 30] },
  phone: {
    win: [...[0, 1, 2, 3, 4].map((c) => [253.5 + 14.3 * c, 314, 6.5, 12.5]), ...[0, 1, 2, 3, 4].map((c) => [254 + 14.3 * c, 334, 6.5, 12.5]), [243, 355, 6, 12.5], [115, 353, 2.4, 28], [113, 398, 2.6, 28], [121, 370, 2, 22], [125, 392, 2, 22],
      [373.3, 369.3, 390, 364, 390, 406, 375, 409.3], [343.3, 383, 351.7, 380.7, 352.3, 415, 344, 416.7]],
    lamps: [[141, 435, 3.4, 6], [126, 421, 5.4, 7.6]], box: [123, 446, 11, 15] },
};
/** The opening painting, framed on its street (nothing covers it on the last screen: the words have their own column). */
export const finaleOf = (m: Manifest): Manifest => ({ ...m, variants: {
  desktop: { ...m.variants.desktop, crop: [640, 60, 800, 750], objects: [] }, phone: { ...m.variants.phone, crop: [96, 246, 294, 254], objects: [] } } });

export const CUT = { rows: [110, 880], tram: 990, lamps: 1100, last: 1210, off: 1320 } as const;
const LIT = '#E2CD8E', PALE = '#EFE3B4', DARK = '#122420', INK = '19,35,28';

/** cut / back: seconds (the page's clock) at which the power was cut, or came back; undefined = never. */
export function drawFinale(x: CanvasRenderingContext2D, map: Mapper, v: 'desktop' | 'phone', A: Record<string, unknown>, now: number, t: { cut?: number; back?: number }): number[] {
  const { win, lamps, box } = PANES[v], P = (a: number, b: number) => map.p([a, b]);
  const ys = win.map((q) => q[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), ms = t.cut === undefined ? -1 : (now - t.cut) * 1000, bk = t.back === undefined ? 1e9 : (now - t.back) * 1000;
  // is the light that goes out at `at` ms still on? Coming back, they light in reverse order in half the time
  const on = (at: number) => (t.cut !== undefined ? ms < at : bk > (CUT.off - at) * 0.5);
  const rowAt = (y: number) => CUT.rows[0] + Math.floor(((y - y0) / (y1 - y0 || 1)) * 7.99) * ((CUT.rows[1] - CUT.rows[0]) / 7);
  const dark = t.cut !== undefined ? Math.min(1, Math.max(0, ms / CUT.last)) : Math.max(0, 1 - bk / (CUT.off * 0.5));
  x.fillStyle = `rgba(${INK},${(0.4 + 0.42 * dark).toFixed(3)})`; x.fillRect(-map.w, -map.h, map.w * 3, map.h * 3); // evening; darker with every row that goes
  const pane = (q: Q, c: string) => { x.fillStyle = c; x.beginPath(); if (q.length === 8) for (let i = 0; i < 8; i += 2) x[i ? 'lineTo' : 'moveTo'](...P(q[i], q[i + 1])); else { const [a, b, w, h] = q; x.moveTo(...P(a, b)); x.lineTo(...P(a + w, b)); x.lineTo(...P(a + w, b + h)); x.lineTo(...P(a, b + h)); } x.closePath(); x.fill(); };
  win.forEach((q, i) => { const l = on(rowAt(q[1])); pane(q, l ? (i % 4 === 1 ? '#D3B878' : LIT) : DARK); });
  lamps.forEach((q, i) => { const l = on(i ? CUT.last : CUT.lamps); if (l) { const [a, b, w, h] = q; x.fillStyle = 'rgba(226,205,142,.2)'; x.beginPath(); x.moveTo(...P(a, b + h)); x.lineTo(...P(a + w, b + h)); const g = v === 'phone' ? 480 : 660, s = v === 'phone' ? 20 : 48; x.lineTo(...P(a + w + s, g)); x.lineTo(...P(a - s, g)); x.fill(); } pane(q, l ? PALE : DARK); });
  // the tram, its lights with it
  const g = (A.tram as number[][] | undefined)?.[0];
  if (g) { const q = Array.from({ length: 10 }, (_, j) => P(g[j * 2], g[j * 2 + 1]) as number[]); tramCar(x, q.slice(0, 4), q.slice(4, 8), [q[8], q[9]], { look: 0 });
    if (!on(CUT.tram)) { x.fillStyle = `rgba(${INK},.8)`; x.beginPath(); const d = map.k * (v === 'phone' ? 5 : 14); [[q[4][0] - d * 0.3, q[4][1] - d], [q[0][0], q[0][1] - d * 1.6], [q[1][0], q[1][1] - d * 1.2], [q[1][0] + d * 0.5, q[1][1]], [q[2][0] + d * 0.6, q[2][1] + d * 1.6], [q[3][0], q[3][1] + d * 1.6], [q[7][0] - d * 0.3, q[7][1] + d]].forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.closePath(); x.fill(); } }
  // the breaker box on the lamp post: what the switch works
  const [a, b, w, h] = box, k = w * 0.1; pane([a - k, b - k, w + 2 * k, h + 2 * k], '#0D1914'); pane([a, b, w, h], '#A9853F'); pane([a + w * 0.14, b + w * 0.14, w * 0.72, h - w * 0.28], '#7B1F24');
  const up = t.cut === undefined, hy = up ? b + h * 0.2 : b + h * 0.5; pane([a + w * 0.4, hy, w * 0.2, h * 0.32], '#D5DFCE');
  return P(a + w / 2, b + h / 2);
}
