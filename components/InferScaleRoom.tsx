'use client';
import { useEffect, useRef, useState } from 'react';
import { engine, type Manifest, type Mapper } from '@/lib/engine';
import { ARRIVED, CAME, firstChat, printed, served, turned, type Order } from '@/lib/inferscale-queue';
import type { inferscale as IS, isSimInput as ISInput } from '@/content/inferscale';
import { C, crowd, dust, fan, hash, SKIN, type Pt, type Anchor, type Figs } from '@/lib/sprites';
import { actor, cut, ease, land, letter, part, walk, type Dress, type Pose, type XY, mix } from '@/lib/actor';
import { spring, step } from '@/lib/spring';
import { Board, Choice } from './Board';
import { beat, Room, useBeats } from './Room';

const PAPER = '#E9ECE0', GREEN = '#175C39', OX = '#7B1F24', ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'];
const WEAR: Dress[] = [
  { skin: SKIN[0], coat: '#5E4B2A', legs: '#13231C', hem: 0.44, hat: 'felt', hatCol: '#3A2A1F', tash: true }, { skin: SKIN[2], coat: '#1F4B55', legs: '#D5DFCE', hem: 0.3, hat: 'topi' },
  { skin: SKIN[1], coat: '#D5DFCE', legs: '#D5DFCE', hem: 0.24, hat: 'cap', hatCol: '#E9ECE0' }, { skin: SKIN[3], coat: '#8A5A2C', legs: '#24352D', hem: 0.43, tie: '#13231C' },
  { skin: SKIN[0], coat: '#B8C9B0', legs: '#1F4B55', hem: 0.49, sleeve: 0.5 }, { skin: SKIN[2], coat: '#7B1F24', legs: '#24352D', hem: 0.43, hat: 'felt', hatCol: '#5E4B2A' },
];
/** In a pressman's one-piece overalls, sleeves rolled (SOURCES.md 3). */
const OPERATOR: Dress = { skin: SKIN[3], coat: '#8FA9A6', legs: '#8FA9A6', hem: 0.5, sleeve: 0.5, belt: '#4B6A70', specs: true, tash: true, buttons: '#24352D' };
// (image px) the queue's head, its spacing, feet and height; the operator; the first word's ticket; the roll along the counter: x0, y, full length, height
const AT = { desktop: { head: 900, gap: 57, y: 748, h: 246, op: 1016, ticket: [1130, 392], roll: [640, 808, 650, 38], s: 1, away: [600, 588, 1160, 98] }, phone: { head: 150, gap: 25, y: 494, h: 122, op: 206, ticket: [262, 336], roll: [22, 548, 320, 22], s: 0.47, away: [-20, 432, 284, 50] } };
const HOLD: Pose = { near: [0.19, 0.62], far: [0.21, 0.58], gripN: 1, gripF: 1 };
/** A short question: its card held up over the queue, so it is seen moving to the front. */
const SHOW: Pose = { ...HOLD, near: [0.13, 0.99], far: [0.09, 0.5], gripN: 1 };

export function InferScaleRoom({ m, c, input }: { m: Manifest; c: typeof IS; input: typeof ISInput }) {
  const [order, setOrder] = useState<Order>('fifo'), [ran, setRan] = useState(false), at = useBeats(), live = useRef({ order, ran });
  const choose = (o: Order) => { live.current = { order: o, ran: false }; setOrder(o); setRan(false); engine.poke('inferscale'); };
  const run = () => { live.current = { order, ran: true }; beat(at, 'run'); setRan(true); engine.poke('inferscale'); };
  useEffect(() => {
    const place = CAME.map((_, i) => spring(i, 34, 0.95)), out1 = CAME.map(() => 0); let head = 0;
    engine.look('inferscale', [0, 238, 390, 336]);
    engine.setPainter('inferscale', (x, map: Mapper, dt, A, now) => {
      const { order: O, ran: R } = live.current, k = map.k, P = (p: Pt) => map.p(p) as XY, port = map.w < map.h, G = port ? AT.phone : AT.desktop, s = G.s * k, T = R ? at.run : undefined, ph = (a: number, b: number) => part(now, T, a, b), aim = (n: string, p: XY) => engine.aims.set(`inferscale:${n}`, p);
      { const [fx, fy, fr] = A.fan as Pt, [FX, FY] = P([fx, fy]); fan(x, FX, FY, fr * k, now); }
      (A.dust as Pt[]).forEach(([a, b, rx0, ry0], i) => { const [X, Y] = P([a, b]); dust(x, X, Y, rx0 * k, ry0 * k, now + i * 7, 12, '#E8E2C4', 1.6 * k); });
      crowd(x, A.people as Anchor[], P, k, now, (a) => (a.role === 'boy' || (R && a.role === 'reporter') ? { hide: true } : undefined), A.figures as Figs);
      const H = G.h * k, [, FY] = P([0, G.y]), px = (a: number) => P([a, 0])[0], rank = served(O), out = turned(O, input), fc = firstChat(O);
      // the machine's own paper, creeping out of its four lines while it works
      for (let i = 0; i < 4; i++) { const L = A[`lane.${i}`] as Pt[], [a, b] = P(L[1]), w = L[0][2] * 0.6 * k, busy = R && ph(700, 1900) < 1 ? 1 : 0.35, h = w * (0.5 + 0.28 * ((now * 0.12 * busy * 3 + hash(i)) % 1)); cut(x, [[a - w / 2, b], [a + w / 2, b], [a + w / 2, b + h], [a - w / 2, b + h]], PAPER); for (let j = 1; j * 6 * s < h; j++) cut(x, [[a - w * 0.36, b + j * 6 * s], [a + w * (0.05 + 0.3 * hash(j, i)), b + j * 6 * s], [a + w * (0.05 + 0.3 * hash(j, i)), b + j * 6 * s + 1.4 * s], [a - w * 0.36, b + j * 6 * s + 1.4 * s]], C.ink, false); }
      // the queue: each stands where the chosen order puts them (they walk there); at the run the first steps up, the turned-away leave
      const come = ph(220, 600), leave = ph(1850, 2600), stand = rank.map((id, r) => ({ id, r }));
      // the cost: those the machine has no time for come along the back and stay standing by the HELD OVER crate
      if (R) for (let i = 0; i < out; i++) { const [x0, y0, x1, gap] = G.away, u = ph(1500 + i * 520, 4100 + i * 520), h2 = H * 0.84, X0 = px(x0), X1 = px(x1 + i * gap), X = X0 + (X1 - X0) * u, Y = P([0, y0])[1]; if (u <= 0) continue; const id = rank[rank.length - 1 - i], hd = actor(x, X, Y, h2, WEAR[id], u < 1 ? { ...walk((X - X0) / h2), near: HOLD.near, far: HOLD.far, gripN: 1, gripF: 1, head: 0.1 } : { ...HOLD, head: 0.14 }, { face: 1, t: now + i }), w = 78 * s * (port ? 1.15 : 1), h = 38 * s * (port ? 1.15 : 1), [a, b] = hd.near; cut(x, [[a - w * 0.55, b - h * 0.85], [a + w * 0.45, b - h * 0.9], [a + w * 0.45, b + h * 0.14], [a - w * 0.55, b + h * 0.18]], OX); letter(x, 'TURNED', a - w * 0.05, b - h * 0.58, 15 * s * (port ? 1.2 : 1), PAPER, w * 0.86); letter(x, 'AWAY', a - w * 0.05, b - h * 0.16, 15 * s * (port ? 1.2 : 1), PAPER, w * 0.86); }
      stand.sort((a, b) => Number(out1[a.id] > 0.05) - Number(out1[b.id] > 0.05) || a.r - b.r).forEach(({ id, r }) => {
        const sp = place[id], gone = R && r >= rank.length - out; sp.target = r; if (now > 1e6 && dt === 9) { sp.x = r; sp.v = 0; } else step(sp, dt);
        if (gone && ph(1500, 1510) > 0) return; const off = 0, X = px(G.head - (sp.x + off) * G.gap) + (r === 0 && R ? ease(come) * G.gap * 0.55 * k : 0), mv = Math.abs(sp.v) > 0.15 || (gone && leave > 0 && leave < 1), back = (gone && leave > 0) || sp.v > 0.15; if (gone && leave >= 1) return;
        const chat = CAME[id] === 'chat', pass = chat && Math.abs(sp.x - r) > 0.35 ? 1 : 0; out1[id] += (pass - out1[id]) * Math.min(1, dt * 9); const lift = H * 0.11 * out1[id], hh = H * (0.94 + hash(id, 5) * 0.1), p: Pose = mv ? { ...walk(((sp.x + off) * G.gap * k) / hh * (back ? 1 : -1)), near: chat ? SHOW.near : HOLD.near, far: chat ? SHOW.far : HOLD.far, gripN: 1, gripF: 1 } : R && r === 0 && come > 0 ? mix(chat ? SHOW : HOLD, { ...HOLD, near: [0.3, 0.68], far: [0.24, 0.6] }, ease(come)) : chat ? SHOW : HOLD;
        const hd = actor(x, X, FY + lift, hh, WEAR[id], p, { face: back ? -1 : 1, t: now + id * 3 }), [a, b] = hd.near, f = back ? -1 : 1, w = (chat ? 60 : 50) * s, h = (chat ? 38 : 36) * s, no = gone && leave > 0;
        if (chat) cut(x, [[a - w * 0.5, b - h * 0.8], [a + w * 0.5, b - h * 0.86], [a + w * 0.5, b + h * 0.2], [a - w * 0.5, b + h * 0.24]], no ? OX : GREEN); else { const L2 = Math.min(h * 3.4, FY - b - h * 0.5), z = w * 0.4; for (let j = 0; j < 4; j++) { const y0 = b + (L2 * j) / 4, y1 = b + (L2 * (j + 1)) / 4, q = (j % 2 ? -1 : 1) * 3 * s; cut(x, [[a - z - q, y0], [a + z - q, y0], [a + z + q, y1], [a - z + q, y1]], j % 2 ? '#C9B78A' : '#E6D6A8'); for (let i = 1; i < 4; i++) cut(x, [[a - z * 0.7, y0 + (y1 - y0) * i * 0.25], [a + z * (0.2 + 0.5 * hash(i, j)), y0 + (y1 - y0) * i * 0.25], [a + z * (0.2 + 0.5 * hash(i, j)), y0 + (y1 - y0) * i * 0.25 + 1.5 * s], [a - z * 0.7, y0 + (y1 - y0) * i * 0.25 + 1.5 * s]], C.ink, false); } for (let j = 3; j >= 0; j--) cut(x, [[a - w * 0.5 + j * 2 * s * f, b - h * 0.8 - j * 2 * s], [a + w * 0.5 + j * 2 * s * f, b - h * 0.84 - j * 2 * s], [a + w * 0.5 + j * 2 * s * f, b + h * 0.24 - j * 2 * s], [a - w * 0.5 + j * 2 * s * f, b + h * 0.28 - j * 2 * s]], j % 2 ? '#C9B78A' : no ? OX : '#D9C48F'); }
        letter(x, chat ? 'CHAT' : 'BATCH', a, b - h * 0.3, (chat ? 21 : 15) * s * (port ? 1.12 : 1), chat || no ? PAPER : C.ink, w * 0.9);
      });
      // the operator: takes the next one's paper, feeds the machine
      const take = R ? ease(come) * (1 - ease(ph(650, 850))) : 0, feed = R ? ease(ph(650, 850)) * (1 - ease(ph(1900, 2100))) : 0, op = px(G.op);
      const o = actor(x, op, FY, H * 1.04, OPERATOR, { near: feed ? [0.2, 0.7 + Math.sin(now * 17) * 0.012] : [0.25 + take * 0.1, 0.66], far: [0.14, 0.56], lean: take * 0.12 + feed * 0.05, gripN: take > 0.7 ? 1 : 0.2 }, { face: feed > 0.5 ? 1 : -1, t: now });
      engine.aims.set('inferscale:hand', [...o.near, FY - H * 1.17]); { const [a, b] = P((A['lane.0'] as Pt[])[1]); aim('carriage', [a + 30 * s, b + 4 * s]); }
      // the first word of the first chat: a green ticket out of the top of the machine, sooner or later by its place in the queue
      { const due = 600 + (fc - 1) * 520, u = R ? land(ph(due, due + 350)) : 0, [tx, ty] = P(G.ticket), w = 124 * s, h = 50 * s; if (u > 0) { x.save(); x.beginPath(); x.rect(tx - w, ty - h * 2.2, w * 2, h * 2.2); x.clip(); const y = ty - h * 0.86 * u; cut(x, [[tx - w / 2, y], [tx + w / 2, y - 3 * s], [tx + w / 2, y + h * 1.2], [tx - w / 2, y + h * 1.2]], GREEN); letter(x, 'First word', tx, y + h * 0.3, 21 * s, PAPER, w * 0.88); letter(x, `served ${ORD[fc - 1]}`, tx, y + h * 0.65, 17 * s, '#CDE3C4', w * 0.88); x.restore(); } }
      // the day's roll along the counter, and the brass peg that marks a full one (true whichever order is chosen)
      { const [rx, ry, rl, rh] = G.roll, [X, Y] = P([rx, ry]), h = rh * k, full = rl * k, L = R ? full * printed(O, input) * ease(ph(950, 1850)) : 0, e = X + L, r = h * 0.72; head += dt;
        if (L > 1) { cut(x, [[X, Y - h / 2], [e, Y - h / 2 - 1 * s], [e, Y + h / 2 - 1 * s], [X, Y + h / 2]], PAPER); for (let i = 0; i * 26 * s < L - 14 * s; i++) for (let j = 0; j < 3; j++) { const a = X + 8 * s + i * 26 * s, w = (9 + 11 * hash(i, j)) * s; cut(x, [[a, Y - h * 0.26 + j * h * 0.22], [a + w, Y - h * 0.26 + j * h * 0.22], [a + w, Y - h * 0.2 + j * h * 0.22], [a, Y - h * 0.2 + j * h * 0.22]], C.ink, false); } }
        cut(x, Array.from({ length: 16 }, (_, i): XY => [e + Math.cos(i / 16 * 6.283) * r, Y - r * 0.2 + Math.sin(i / 16 * 6.283) * r]), '#D5DFCE'); cut(x, Array.from({ length: 12 }, (_, i): XY => [e + Math.cos(i / 12 * 6.283) * r * 0.42, Y - r * 0.2 + Math.sin(i / 12 * 6.283) * r * 0.42]), '#8A8F78'); cut(x, Array.from({ length: 10 }, (_, i): XY => [e + Math.cos(i / 10 * 6.283) * r * 0.16, Y - r * 0.2 + Math.sin(i / 10 * 6.283) * r * 0.16]), C.ink, false);
        const M = X + full; cut(x, [[M - 3 * s, Y - h * 1.15], [M + 3 * s, Y - h * 1.15], [M + 3 * s, Y + h * 0.62], [M - 3 * s, Y + h * 0.62]], '#A9853F'); cut(x, [[M - 48 * s, Y - h * 1.75], [M + 48 * s, Y - h * 1.78], [M + 48 * s, Y - h * 1.12], [M - 48 * s, Y - h * 1.1]], '#13231C'); letter(x, 'FULL ROLL', M, Y - h * 1.43, 17 * s, '#CDAE62', 88 * s); }
    });
    engine.poke('inferscale'); // (its still picture, where nothing moves)
    return () => engine.setPainter('inferscale', null);
  }, [at, input]);

  const n = turned(order, input);
  const result = !ran ? (order === 'fifo' ? 'Whoever came first is served first. The first short question is third in the queue.' : 'People with a short question have moved ahead of the long jobs.')
    : order === 'sawds' ? 'Chat started sooner. The machine printed less overall and turned away a few more requests.' : 'The chat request waited behind two long jobs. The machine printed the full roll.';
  return (
    <Room id="inferscale" m={m} alt={c.alt} c={c as never} result={result} state={[['First chat served', ORD[firstChat(order) - 1]], ['Turned away', ran ? `${n} of ${ARRIVED}` : 'nobody yet']]} controls={<>
      <Choice label="Who is served next" value={order} onChange={choose} options={[{ v: 'fifo', name: 'In order', to: 'inferscale:hand', says: 'The operator takes whoever came first.' }, { v: 'sawds', name: 'Chat first', to: 'inferscale:hand', says: 'The operator takes short chat questions before long jobs.' }]} />
      <Board to="inferscale:carriage" says="The machine starts printing for the queue." onClick={run}>Run the queue</Board>
    </>} />
  );
}
