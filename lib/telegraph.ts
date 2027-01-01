// ARTC's place: the telegraph office on its pavement. A2 is the big window in the middle, A1 beside it, A3 a kiosk across the lane. All
// that moves is drawn here, for the room's painter and for its still picture (scripts/export-placeholders.mjs): the clerks, A2's striped
// shutter, the telegram caught under it, the boy who runs the copy to A3, the people who wait, and the slate that counts the wait.
import { actor, cut, dark, ease, land, letter, mix, part, run, type Dress, type Pose, type XY } from './actor';
import type { Outcome, Plan } from './artc-stall';
import { clerk, type ClerkDress } from './clerk';
import { birds, SKIN, slip } from './sprites';

/** (image px) Windows [x, y, w, h]; a clerk's height over the counter; the slate [x, y, w, h]; the boy's height, feet, where he stands at A2 and
 *  at A3; the customers [x, feet, height]; the wires over the lane; where the birds fly. */
export const OFFICE = {
  desktop: { a1: [102, 236, 236, 160], a2: [462, 270, 420, 300], a3: [1166, 306, 208, 216], clerk: [128, 222, 164], slate: [916, 214, 196, 232], boy: [238, 798, 448, 1146], folk: [[900, 772, 224], [984, 780, 236]], wires: [[900, 176], [1134, 232]], birds: [40, 130] },
  phone: { a1: [10, 192, 68, 100], a2: [96, 190, 196, 130], a3: [318, 262, 62, 84], clerk: [72, 100, 66], slate: [306, 138, 78, 94], boy: [116, 482, 116, 292], folk: [[214, 470, 104]], wires: [], birds: [140, 170] },
};
export type OfficeGeo = { a1: number[]; a2: number[]; a3: number[]; clerk: number[]; slate: number[]; boy: number[]; folk: number[][]; wires: number[][]; birds: number[] };
const OX = '#7B1F24', PAPER = '#E9ECE0', CHALK = '#E3EADC', TEAL = '#1F4B55', BRASS = '#A9853F', INK = '#13231C', WOOD = '#5A3A22';
const BOY: Dress = { skin: SKIN[1], coat: '#D8CBA0', legs: '#5A4A2A', shorts: true, hem: 0.47, sleeve: 0.5, hat: 'cap', hatCol: OX, bag: '#8A5A2C', belt: '#3A2A1F', shoe: '#3A2A1F' };
const FOLK: Dress[] = [{ skin: SKIN[3], coat: '#8C6A2E', legs: '#8C6A2E', sari: '#D9C48F', hem: 0.12 }, { skin: SKIN[2], coat: '#E3E7D8', legs: '#C9D3BE', hem: 0.26, hat: 'topi', hatCol: INK, tash: true }];
const CLERKS: ClerkDress[] = [{ skin: SKIN[0], coat: '#C9B98A', shirt: PAPER, cap: '#24352D' }, { skin: SKIN[1], coat: '#3E5A50', shirt: PAPER, tie: OX, tash: true, eyeshade: '#175C39' }, { skin: SKIN[2], coat: '#C9B98A', shirt: PAPER, tie: TEAL, specs: true }];
/** At the counter he leans in from the hips, one arm on it (SOURCES.md 6). */
const LEAN: Pose = { lean: 0.3, hip: [-0.03, 0.5], far: [0.2, 0.62], footN: [-0.12, 0], footF: [0.05, 0], head: 0.08, gripN: 0.6 }, IDLE: Pose = { near: [0.17, 0.6], far: [0.12, 0.56], gripN: 1 };

export type Day = { ran: Plan | null; out: Outcome | null; /** when the shutter was stuck (s) */ t?: number };
/** Returns where the boards point: the boy's pad, A2's shutter. */
export function drawOffice(x: CanvasRenderingContext2D, G: OfficeGeo, P: (p: number[]) => number[], k: number, now: number, s: Day): { pad: XY; shutter: XY } {
  const p = (a: number, b: number): XY => P([a, b]) as XY, box = (a: number, b: number, c: number, d: number): XY[] => [p(a, b), p(c, b), p(c, d), p(a, d)], port = G.a2[2] < 300, R = s.ran, T = R ? s.t : undefined, copy = R === 'copy', ph = (a: number, b: number) => part(now, T, a, b), z = port ? 0.5 : 1;
  const clip = (a: number, b: number, c: number, d: number, f: () => void) => { const [X0, Y0] = p(a, b), [X1, Y1] = p(c, d); x.save(); x.beginPath(); x.rect(X0, Y0, X1 - X0, Y1 - Y0); x.clip(); f(); x.restore(); };
  birds(x, now, 1400 * k, p(0, G.birds[0])[1], p(0, G.birds[1])[1], k);
  // messages run along the wires over the lane
  if (G.wires.length) for (let w = 0; w < 3; w++) { const u = (now * 0.14 + w * 0.37) % 1, [a, b] = G.wires, [X, Y] = p(a[0] + (b[0] - a[0]) * u, a[1] + w * 11 + (b[1] - a[1]) * u + Math.sin(u * Math.PI) * 20); slip(x, X, Y, 0.2, 6 * k, '#D5DFCE', OX); }
  const answered = copy ? ph(1420, 1600) : R === 'wait' ? ph(3250, 3450) : 0, jam = land(ph(160, 430)) * (R === 'wait' ? 1 - land(ph(3000, 3300)) : 1), open3 = copy ? land(ph(1180, 1400)) : 0;
  // the three clerks: A1 writes; A2 looks up at his shutter as it comes; A3 sits behind a half-closed one until the boy is there
  const who = (q: number[], i: number, o: NonNullable<Parameters<typeof clerk>[5]>) => clip(q[0], q[1] - 4, q[0] + q[2], q[1] + q[3], () => clerk(x, ...p(q[0] + q[2] / 2, q[1] + q[3] + 1), G.clerk[i] * k, CLERKS[i], { t: now + i * 2, ...o }));
  const w1 = Math.sin(now * 5) * 0.012; who(G.a1, 0, { nod: 1, look: 0.4, right: [0.1 + w1, 0.04 + w1 / 2] }); who(G.a2, 1, jam > 0.4 ? { nod: 1, look: 0, left: [-0.2, 0.05], right: [0.2, 0.05] } : { look: -0.9, nod: 0.3 }); who(G.a3, 2, { look: copy && ph(1100, 1200) > 0 ? -1 : -0.2, nod: 1 - open3 });
  const shutter = (q: number[], down: number, tilt: number, name: string) => { const [a, b, w, h] = q, d = h * down, n = port ? Math.round(w / 15) : Math.round(w / 32), t = tilt * w; clip(a - 4, b - 2, a + w + 4, b + h + 6, () => {
    for (let i = 0; i < n; i++) cut(x, [p(a + w * i / n, b - 4), p(a + w * (i + 1) / n + 0.5, b - 4), p(a + w * (i + 1) / n + 0.5, b + d + t * ((i + 1) / n - 0.5)), p(a + w * i / n, b + d + t * (i / n - 0.5))], i % 2 ? '#D5DFCE' : TEAL);
    for (let y = b + 12 * z; y < b + d - 8 * z; y += 15 * z) cut(x, box(a, y, a + w, y + 1.6 * z), 'rgba(19,35,28,.34)', false);
    if (d > h * 0.3) { const [X, Y] = p(a + w / 2, b + d - h * 0.2), S = h * 0.34 * k; cut(x, [[X - S * 0.9, Y - S * 0.56], [X + S * 0.9, Y - S * 0.58], [X + S * 0.88, Y + S * 0.5], [X - S * 0.88, Y + S * 0.52]], INK); letter(x, name, X, Y, S * 0.9, '#E3C478'); }
    cut(x, [p(a - 2, b + d - t / 2), p(a + w + 2, b + d + t / 2), p(a + w + 2, b + d + t / 2 + 9 * z), p(a - 2, b + d - t / 2 + 9 * z)], BRASS); }); };
  shutter(G.a3, 0.26 - 0.18 * open3, 0, 'A3'); const down = 0.1 + 0.56 * jam, tilt = jam * 0.045 * (ph(160, 700) < 1 ? 1 + Math.sin(now * 40) * 0.25 : 1); shutter(G.a2, down, tilt, 'A2');
  // telegram 4,812, caught under it: half in, half out, for as long as A2 is stuck
  const [ax, ay, aw, ah] = G.a2, edge = ay + ah * down; if (!(R && jam > 0.4)) { const [X, Y] = p(ax + aw * 0.76, ay + ah - 12 * z), w = 128 * z * k, h = 62 * z * k; cut(x, [[X - w * 0.5, Y - h * 0.5], [X + w * 0.5, Y - h * 0.54], [X + w * 0.56, Y + h * 0.4], [X - w * 0.55, Y + h * 0.44]], PAPER); letter(x, '4,812', X, Y, h * 0.56, OX, w * 0.9); }
  else { const w = 156 * z * k, h = 96 * z * k, [X, Y] = p(ax + aw * 0.76, edge + 40 * z); x.save(); x.translate(X, Y); x.rotate(-0.08); cut(x, [[-w / 2, -h * 0.3], [w / 2, -h * 0.32], [w / 2, h * 0.5], [-w / 2, h * 0.52]], PAPER); cut(x, [[-w / 2, h * 0.36], [w / 2, h * 0.34], [w / 2, h * 0.5], [-w / 2, h * 0.52]], '#C9D3BE', false); letter(x, '4,812', 0, h * 0.1, h * 0.46, OX, w * 0.88); x.restore(); }
  // the answer is in: STOP across A2, so nobody answers the same telegram twice
  if (copy) { const u = land(ph(1700, 1950)); if (u > 0) { const [X, Y] = p(ax + aw * 0.47, ay + ah * 0.37), e = 1.35 - 0.35 * u, w = aw * 0.84 * k * e, h = ah * 0.42 * k * e; x.save(); x.globalAlpha = Math.min(1, u * 1.6); x.translate(X, Y); x.rotate(-0.055); cut(x, [[-w / 2, -h / 2], [w / 2, -h / 2 - 2 * k], [w / 2, h / 2], [-w / 2, h / 2 + 2 * k]], '#D5DFCE'); const g = 7 * z * k; cut(x, [[-w / 2 + g, -h / 2 + g], [w / 2 - g, -h / 2 + g], [w / 2 - g, h / 2 - g], [-w / 2 + g, h / 2 - g]], '#8B2329'); letter(x, 'STOP', 0, h * 0.04, h * 0.72, '#F2F4EA', w * 0.86); x.restore(); } }
  // the slate: how long the customer has waited. One minute stands for one normal answer
  { const [a, b, w, h] = G.slate, mins = s.out ? Math.round(s.out.mins * (copy ? part(now, T, 400, 1500) : part(now, T, 400, 3250) ** 1.5)) : 0, done = answered >= 1, c = a + w / 2; cut(x, box(a + w * 0.2, b - (port ? 8 : 26), a + w * 0.2 + 4 * z, b + 4), INK); cut(x, box(a + w * 0.8 - 4 * z, b - (port ? 8 : 26), a + w * 0.8, b + 4), INK);
    cut(x, [p(a, b + 2), p(a + w, b), p(a + w + 1, b + h), p(a - 1, b + h - 1)], WOOD); const e = port ? 4 : 10; cut(x, [p(a + e, b + e), p(a + w - e, b + e), p(a + w - e, b + h - e), p(a + e, b + h - e)], INK);
    letter(x, 'WAITED', ...p(c, b + h * 0.145), h * 0.125 * k, CHALK, (w - 3 * e) * k); letter(x, String(mins), ...p(c, b + h * (port ? 0.49 : 0.43)), h * (port ? 0.5 : 0.46) * k, !R ? CHALK : done ? (copy ? '#8FD0A4' : '#F0A09C') : '#F2F4EA', (w - 2.6 * e) * k); letter(x, mins === 1 ? 'MINUTE' : 'MINUTES', ...p(c, b + h * (port ? 0.84 : 0.71)), h * 0.12 * k, CHALK, (w - 3 * e) * k); if (!port) { cut(x, box(a + 28, b + h * 0.79, a + w - 28, b + h * 0.79 + 2), '#8FA9A6', false); letter(x, 'Normal: 1 minute', ...p(c, b + h * 0.875), 21 * k, '#CDAE62', (w - 2.6 * e) * k); } }
  // the people who wait: eyes on A2, a look up at the slate while it climbs, then over to A3 when the answer shows
  G.folk.forEach(([a, b, h], i) => { const turn = copy && ph(1350 + i * 160, 1420 + i * 160) >= 1, bored = R === 'wait' && answered < 1 && ph(900, 1400) > 0; actor(x, ...p(a, b), h * k, FOLK[i], { near: i ? [0.06, 0.47] : [0.16, 0.56], head: bored ? -0.2 : 0.04, ...(bored && i ? { near: [0.14, 0.86] as XY } : {}) }, { face: turn ? 1 : -1, t: now + i * 3 }); });
  // the boy: the telegram under his hand at A2; with a copy he tears it off, runs it to A3, holds up the answer
  const [bh, by, xa, xb] = G.boy, H = bh * k, FY = p(0, by)[1], XA = p(xa, 0)[0], XB = p(xb, 0)[0], go = copy ? ph(560, 1200) : 0, X = XA + (XB - XA) * (go < 1 ? go * go * (1.6 - 0.6 * go) : 1), moving = go > 0 && go < 1, wait = R === 'wait' && ph(500, 3000) > 0 && ph(3000, 3300) < 1;
  let pose: Pose = moving ? { ...run((X - XA) / H + 0.05), lean: 0.24, near: [0.3, 0.68], gripN: 1 } : wait ? { ...IDLE, footN: [-0.045, 0], footF: [0.09, Math.max(0, Math.sin(now * 9)) * 0.03], head: -0.12, near: [0.06, 0.55] } : !R ? LEAN : copy ? mix(LEAN, IDLE, ease(ph(200, 560))) : IDLE;
  if (answered > 0) pose = mix(pose, { ...IDLE, near: [0.2, 1.03], far: [0.1, 0.5] }, ease(answered)); const face = copy && ph(1620, 1760) >= 1 ? -1 : 1, reach: XY | undefined = !R ? [XA + H * 0.24, FY - H * 0.62] : copy && go >= 1 && answered <= 0 ? [X + H * 0.28, FY - H * 0.8] : undefined; let pad: XY = [X, FY - H * 0.6];
  const hands = actor(x, X, FY, H, BOY, pose, { face, t: now, ...(reach && answered <= 0 ? { near: reach } : {}), behind: ({ far }) => { const [a, b] = far, w = H * 0.17, h = H * 0.12; pad = [a + face * w * 0.2, b - h * 0.6]; cut(x, [[a - w * 0.3, b - h], [a + w * 0.7, b - h * 1.05], [a + w * 0.72, b], [a - w * 0.28, b + h * 0.05]], PAPER); cut(x, [[a - w * 0.3, b - h], [a + w * 0.7, b - h * 1.05], [a + w * 0.7, b - h * 0.8], [a - w * 0.3, b - h * 0.76]], BRASS); } });
  if (moving || answered > 0 || (copy && ph(420, 560) > 0)) { const [a, b] = hands.near, up = answered > 0, w = H * (up ? 0.42 : 0.3), h = H * (up ? 0.23 : 0.18); cut(x, [[a - w * 0.5, b - h], [a + w * 0.5, b - h * 1.06], [a + w * 0.52, b], [a - w * 0.48, b + h * 0.04]], up ? '#D9E8D3' : PAPER); letter(x, up ? 'ANSWER' : '4,812', a, b - h * 0.5, h * 0.54, up ? '#175C39' : OX, w * 0.88); const c = H * 0.022; cut(x, [[a - c * 2, b - c], [a + c * 1.6, b - c * 1.4], [a + c * 1.6, b + c], [a - c * 2, b + c]], dark(SKIN[1], 0.1)); }
  return { pad, shutter: p(ax + aw + (port ? 3 : 6), ay + ah * 0.16) };
}
