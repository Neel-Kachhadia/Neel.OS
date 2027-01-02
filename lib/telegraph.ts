// ARTC's place: the telegraph office on its pavement. A2 is the big window in the middle, A1 beside it, A3 a kiosk across the lane. All
// that moves is drawn here, for the room's painter and for its still picture (scripts/export-placeholders.mjs): the clerks, A2's striped
// shutter, the telegram caught under it, the boy who runs the copy to A3, the people who wait, and the slate that counts the wait.
import { cut, land, letter, part, type XY } from './actor';
import type { Outcome, Plan } from './artc-stall';
import { gone, RUN, timeFor } from './pace';
import { folk, stand, step8 } from './person';
import { birds, slip } from './sprites';

/** (image px) Windows [x, y, w, h]; a clerk's height over the counter; the slate [x, y, w, h]; the boy's height, feet, where he stands at A2 and
 *  at A3; the customers [x, feet, height]; the wires over the lane; where the birds fly. */
export const OFFICE = {
  desktop: { a1: [102, 236, 236, 160], a2: [462, 270, 420, 300], a3: [1166, 306, 208, 216], clerk: [128, 222, 164], slate: [916, 214, 196, 232], boy: [238, 798, 448, 1146], folk: [[900, 772, 224], [984, 780, 236]], wires: [[900, 176], [1134, 232]], birds: [40, 130] },
  phone: { a1: [10, 192, 68, 100], a2: [96, 190, 196, 130], a3: [318, 262, 62, 84], clerk: [72, 100, 66], slate: [306, 138, 78, 94], boy: [116, 482, 116, 292], folk: [[214, 470, 104]], wires: [], birds: [140, 170] },
};
export type OfficeGeo = { a1: number[]; a2: number[]; a3: number[]; clerk: number[]; slate: number[]; boy: number[]; folk: number[][]; wires: number[][]; birds: number[] };
/** Body heights to one full cycle of the boy's recorded run (scripts/people/bvh.py). */
const RUN_STRIDE = 1.32;
const OX = '#7B1F24', PAPER = '#E9ECE0', CHALK = '#E3EADC', TEAL = '#1F4B55', BRASS = '#A9853F', INK = '#13231C', WOOD = '#5A3A22';

export type Day = { ran: Plan | null; out: Outcome | null; /** when the shutter was stuck (s) */ t?: number };
/** Returns where the boards point: the boy's pad, A2's shutter. */
export function drawOffice(x: CanvasRenderingContext2D, G: OfficeGeo, P: (p: number[]) => number[], k: number, now: number, s: Day): { pad: XY; shutter: XY } {
  const p = (a: number, b: number): XY => P([a, b]) as XY, box = (a: number, b: number, c: number, d: number): XY[] => [p(a, b), p(c, b), p(c, d), p(a, d)], port = G.a2[2] < 300, R = s.ran, T = R ? s.t : undefined, copy = R === 'copy', ph = (a: number, b: number) => part(now, T, a, b), z = port ? 0.5 : 1;
  // the boy's run from A2 to A3 takes as long as it is far (lib/pace); everything after it waits for him: HERE, when he is at A3; LATE, when
  // A2's own answer comes if nobody runs (ms after the press)
  const way = Math.abs(G.boy[3] - G.boy[2]) / G.boy[0], GO = 560, HERE = GO + timeFor(way, RUN, 5, 6) * 1000, LATE = HERE * 2.1;
  const clip = (a: number, b: number, c: number, d: number, f: () => void) => { const [X0, Y0] = p(a, b), [X1, Y1] = p(c, d); x.save(); x.beginPath(); x.rect(X0, Y0, X1 - X0, Y1 - Y0); x.clip(); f(); x.restore(); };
  birds(x, now, 1400 * k, p(0, G.birds[0])[1], p(0, G.birds[1])[1], k);
  // messages run along the wires over the lane
  if (G.wires.length) for (let w = 0; w < 3; w++) { const u = (now * 0.14 + w * 0.37) % 1, [a, b] = G.wires, [X, Y] = p(a[0] + (b[0] - a[0]) * u, a[1] + w * 11 + (b[1] - a[1]) * u + Math.sin(u * Math.PI) * 20); slip(x, X, Y, 0.2, 6 * k, '#D5DFCE', OX); }
  const answered = copy ? ph(HERE + 220, HERE + 400) : R === 'wait' ? ph(LATE, LATE + 200) : 0, jam = land(ph(160, 430)) * (R === 'wait' ? 1 - land(ph(LATE - 250, LATE + 50)) : 1), open3 = copy ? land(ph(HERE - 20, HERE + 200)) : 0;
  // the three clerks: A1 writes; A2 looks up at his shutter as it comes; A3 sits behind a half-closed one until the boy is there
  const W = folk('artc'), who = (q: number[], i: number, pose: string) => W && clip(q[0], q[1] - 4, q[0] + q[2], q[1] + q[3], () => { const h = G.clerk[i] * k / 0.415, [X, Y] = p(q[0] + q[2] / 2, q[1] + q[3] + 1); stand(x, W[`clerk${i + 1}`], pose, X, Y + h * 0.585, h, { shadow: false }); });
  who(G.a1, 0, Math.sin(now * 5) > 0 ? 'w1' : 'w2'); who(G.a2, 1, jam > 0.4 ? (ph(160, 1100) < 1 ? 'shock' : 'd') : 'dl'); who(G.a3, 2, copy && ph(HERE - 100, HERE) > 0 ? 'l' : 'd');
  const shutter = (q: number[], down: number, tilt: number, name: string) => { const [a, b, w, h] = q, d = h * down, n = port ? Math.round(w / 15) : Math.round(w / 32), t = tilt * w; clip(a - 4, b - 2, a + w + 4, b + h + 6, () => {
    for (let i = 0; i < n; i++) cut(x, [p(a + w * i / n, b - 4), p(a + w * (i + 1) / n + 0.5, b - 4), p(a + w * (i + 1) / n + 0.5, b + d + t * ((i + 1) / n - 0.5)), p(a + w * i / n, b + d + t * (i / n - 0.5))], i % 2 ? '#D5DFCE' : TEAL);
    for (let y = b + 12 * z; y < b + d - 8 * z; y += 15 * z) cut(x, box(a, y, a + w, y + 1.6 * z), 'rgba(19,35,28,.34)', false);
    if (d > h * 0.3) { const [X, Y] = p(a + w / 2, b + d - h * 0.2), S = h * 0.34 * k; cut(x, [[X - S * 0.9, Y - S * 0.56], [X + S * 0.9, Y - S * 0.58], [X + S * 0.88, Y + S * 0.5], [X - S * 0.88, Y + S * 0.52]], INK); letter(x, name, X, Y, S * 0.9, '#E3C478'); }
    cut(x, [p(a - 2, b + d - t / 2), p(a + w + 2, b + d + t / 2), p(a + w + 2, b + d + t / 2 + 9 * z), p(a - 2, b + d - t / 2 + 9 * z)], BRASS); }); };
  shutter(G.a3, 0.26 - 0.18 * open3, 0, 'A3'); const down = 0.1 + 0.67 * jam, tilt = jam * 0.045 * (ph(160, 700) < 1 ? 1 + Math.sin(now * 40) * 0.25 : 1); shutter(G.a2, down, tilt, 'A2');
  // telegram 4,812, caught under it: half in, half out, for as long as A2 is stuck
  const [ax, ay, aw, ah] = G.a2, edge = ay + ah * down; if (!(R && jam > 0.4)) { const [X, Y] = p(ax + aw * 0.76, ay + ah - 12 * z), w = 128 * z * k, h = 62 * z * k; cut(x, [[X - w * 0.5, Y - h * 0.5], [X + w * 0.5, Y - h * 0.54], [X + w * 0.56, Y + h * 0.4], [X - w * 0.55, Y + h * 0.44]], PAPER); letter(x, '4,812', X, Y, h * 0.56, OX, w * 0.9); }
  else { const w = 156 * z * k, h = 96 * z * k, [X, Y] = p(ax + aw * 0.76, edge + 34 * z); x.save(); x.translate(X, Y); x.rotate(-0.08); cut(x, [[-w / 2, -h * 0.3], [w / 2, -h * 0.32], [w / 2, h * 0.5], [-w / 2, h * 0.52]], PAPER); cut(x, [[-w / 2, h * 0.36], [w / 2, h * 0.34], [w / 2, h * 0.5], [-w / 2, h * 0.52]], '#C9D3BE', false); letter(x, '4,812', 0, h * 0.1, h * 0.46, OX, w * 0.88); x.restore(); }
  // the answer is in: STOP across A2, so nobody answers the same telegram twice
  if (copy) { const u = land(ph(HERE + 500, HERE + 750)); if (u > 0) { const [X, Y] = p(ax + aw * 0.47, ay + ah * 0.37), e = 1.35 - 0.35 * u, w = aw * 0.84 * k * e, h = ah * 0.42 * k * e; x.save(); x.globalAlpha = Math.min(1, u * 1.6); x.translate(X, Y); x.rotate(-0.055); cut(x, [[-w / 2, -h / 2], [w / 2, -h / 2 - 2 * k], [w / 2, h / 2], [-w / 2, h / 2 + 2 * k]], '#D5DFCE'); const g = 7 * z * k; cut(x, [[-w / 2 + g, -h / 2 + g], [w / 2 - g, -h / 2 + g], [w / 2 - g, h / 2 - g], [-w / 2 + g, h / 2 - g]], '#8B2329'); letter(x, 'STOP', 0, h * 0.04, h * 0.72, '#F2F4EA', w * 0.86); x.restore(); } }
  // the slate: how long the customer has waited. One minute stands for one normal answer
  { const [a, b, w, h] = G.slate, mins = s.out ? Math.round(s.out.mins * (copy ? part(now, T, 400, HERE + 300) : part(now, T, 400, LATE) ** 1.5)) : 0, done = answered >= 1, c = a + w / 2; cut(x, box(a + w * 0.2, b - (port ? 8 : 26), a + w * 0.2 + 4 * z, b + 4), INK); cut(x, box(a + w * 0.8 - 4 * z, b - (port ? 8 : 26), a + w * 0.8, b + 4), INK);
    cut(x, [p(a, b + 2), p(a + w, b), p(a + w + 1, b + h), p(a - 1, b + h - 1)], WOOD); const e = port ? 4 : 10; cut(x, [p(a + e, b + e), p(a + w - e, b + e), p(a + w - e, b + h - e), p(a + e, b + h - e)], INK);
    letter(x, 'WAITED', ...p(c, b + h * 0.145), h * 0.125 * k, CHALK, (w - 3 * e) * k); letter(x, String(mins), ...p(c, b + h * (port ? 0.49 : 0.43)), h * (port ? 0.5 : 0.46) * k, !R ? CHALK : done ? (copy ? '#8FD0A4' : '#F0A09C') : '#F2F4EA', (w - 2.6 * e) * k); letter(x, mins === 1 ? 'MINUTE' : 'MINUTES', ...p(c, b + h * (port ? 0.84 : 0.71)), h * 0.12 * k, CHALK, (w - 3 * e) * k); if (!port) { cut(x, box(a + 28, b + h * 0.79, a + w - 28, b + h * 0.79 + 2), '#8FA9A6', false); letter(x, 'Normal: 1 minute', ...p(c, b + h * 0.875), 21 * k, '#CDAE62', (w - 2.6 * e) * k); } }
  // the people who wait: eyes on A2, a look up at the slate while it climbs, then over to A3 when the answer shows
  if (W) G.folk.forEach(([a, b, h], i) => { const turn = copy && ph(HERE + 150 + i * 160, HERE + 220 + i * 160) >= 1, bored = R === 'wait' && answered < 1 && ph(900, 1400) > 0; stand(x, i ? W.gent : W.lady, turn ? 't' : bored ? 's' : 'w', ...p(a, b), h * k, { face: turn ? 1 : -1 }); });
  // the boy: the telegram under his hand at A2; with a copy he tears it off, runs it to A3, holds up the answer
  const [bh, by, xa, xb] = G.boy, H = bh * k, FY = p(0, by)[1], XA = p(xa, 0)[0], XB = p(xb, 0)[0], go = copy && T !== undefined ? gone(now - T - GO / 1000, way, RUN, 5, 6) / way : 0, X = XA + (XB - XA) * go, moving = go > 0 && go < 1, wait = R === 'wait' && ph(500, LATE - 250) > 0 && ph(LATE - 250, LATE + 50) < 1;
  // (his eyes go to the stuck shutter first; then he tears the copy off and runs)
  const face = copy && ph(HERE + 420, HERE + 560) >= 1 ? -1 : 1, pose = moving ? step8((X - XA) / H, RUN_STRIDE) : !R ? 'lean' : copy ? (go >= 1 ? (answered > 0.3 ? 'up' : 'give') : ph(300, 320) < 1 ? 'spot' : 'tear') : answered > 0.3 ? 'up' : wait ? (Math.sin(now * 9) > 0 ? 'tap' : 'idle') : ph(160, 500) < 1 ? 'spot' : 'idle';
  const carries = moving || answered > 0.3 || (copy && ph(300, 320) >= 1); let pad: XY = [XA + H * 0.24, FY - H * 0.64];
  if (W) { const hands = stand(x, W.boy, pose, X, FY, H, { face, by: pose === 'up' ? 'far' : 'near', hold: (at) => { if (!carries) return; const up = answered > 0.3, [a, b] = pose === 'up' ? at.far : at.near, w = H * (up ? 0.42 : 0.3), h = H * (up ? 0.23 : 0.18), d = up ? 0 : face * w * 0.3; cut(x, [[a + d - w * 0.5, b - h], [a + d + w * 0.5, b - h * 1.06], [a + d + w * 0.52, b], [a + d - w * 0.48, b + h * 0.04]], up ? '#D9E8D3' : PAPER); letter(x, up ? 'ANSWER' : '4,812', a + d, b - h * 0.5, h * 0.54, up ? '#175C39' : OX, w * 0.88); } }); if (!carries) pad = [hands.near[0], hands.near[1] - H * 0.02]; }
  return { pad, shutter: p(ax + aw + (port ? 3 : 6), ay + ah * 0.16) };
}
