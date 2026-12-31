'use client';
import { useEffect, useRef, useState } from 'react';
import { engine, type Manifest, type Mapper } from '@/lib/engine';
import { BILLS, KINDS, MONTHLY, NEED, short, total } from '@/lib/neurofin-plan';
import { nextFestival } from '@/lib/festivals';
import type { neurofin as Content } from '@/content/neurofin';
import { crowd, dust, hash, SKIN, type Pt, type Anchor, type Figs } from '@/lib/sprites';
import { actor, cut, dark, ease, land, letter, part, type Dress, type XY } from '@/lib/actor';
import { Board } from './Board';
import { beat, Room, useBeats } from './Room';

const PAPER = '#E9ECE0', GREEN = '#175C39', OX = '#7B1F24', TEAL = '#1F4B55', INK = '#13231C', COL = { savings: GREEN, spending: OX, goals: TEAL }, NAME = { savings: 'Savings', spending: 'Spending', goals: 'Goals' };
const KEEPER: Dress = { skin: SKIN[1], coat: '#E9ECE0', legs: '#D5DFCE', hem: 0.24, hat: 'round', hatCol: '#5B2A2C', hair: '#8C928A', tash: true, tashCol: '#A9AEA3', specs: true, placket: true } /* (his cap, short grey hair and open band collar: SOURCES.md 7) */, BUYER: Dress = { skin: SKIN[3], coat: '#8FA9A6', legs: '#24352D', hem: 0.3, hair: '#16302B' };
// (image px) the shopkeeper behind the counter (feet, height, and the counter's edge that hides his legs) and the customer in front
const AT = { desktop: { jar: [1058, 456, 136, 148], keep: [1236, 858, 500], edge: 600, buy: [1392, 1050, 600], s: 1, bill: 1.45 }, phone: { jar: [236, 288, 66, 74], keep: [312, 560, 300], edge: 361, buy: [376, 588, 330], s: 0.5, bill: 1.8 } };

export function NeuroFinRoom({ m, c }: { m: Manifest; c: typeof Content }) {
  const [st, setSt] = useState({ sorted: false, put: 0, day: false }), at = useBeats(), live = useRef(st), [fest, setFest] = useState('the festival');
  useEffect(() => { setFest(nextFestival().name); }, []);
  const set = (o: Partial<typeof st>, k: string) => { live.current = { ...live.current, ...o }; beat(at, k); setSt(live.current); engine.poke('neurofin'); };
  useEffect(() => {
    engine.look('neurofin', [8, 118, 382, 300], [604, 160, 800, 500]);
    engine.setPainter('neurofin', (x, map: Mapper, _dt, A, now) => {
      const S = live.current, k = map.k, P = (p: Pt) => map.p(p) as XY, G = map.w < map.h ? AT.phone : AT.desktop, s = G.s * k, ph = (key: string, a: number, b: number) => part(now, at[key], a, b), aim = (n: string, p: XY) => engine.aims.set(`neurofin:${n}`, p);
      (A.dust as Pt[]).forEach(([a, b, rx0, ry0], i) => { const [X, Y] = P([a, b]); dust(x, X, Y, rx0 * k, ry0 * k, now + i * 7, 10, '#E8E2C4', 1.6 * k); });
      crowd(x, A.people as Anchor[], P, k, now, () => ({ hide: true }), A.figures as Figs);
      const tins = A.tins as { front: Pt[] }[], [jx, jy, jw, jh] = G.jar, [TX, TY] = P([jx + jw / 2, jy]), TW = jw * 0.42 * k, plan = S.put > 0 ? at.plan : undefined, pp = (a: number, b: number) => part(now, plan, a, b);
      // the calendar: its page turns to the festival
      { const q = (map.w < map.h ? [[284, 148], [338, 148], [338, 220], [284, 220]] : (A.calendar as Pt[])).map((p) => P(p)), turn = S.day ? ease(ph('day', 220, 760)) : 0, [a, b] = q[0], w = q[1][0] - a, h = q[3][1] - b, name = nextFestival().name; cut(x, [[a, b], [a + w, b], [a + w, b + h], [a, b + h]], PAPER); cut(x, [[a, b], [a + w, b], [a + w, b + h * 0.27], [a, b + h * 0.27]], S.day ? '#A9853F' : TEAL); letter(x, S.day ? name : 'This month', a + w / 2, b + h * 0.14, h * 0.13, S.day ? INK : PAPER, w * 0.9);
        if (S.day) { letter(x, 'TODAY', a + w / 2, b + h * 0.6, h * 0.2, OX, w * 0.8); } else for (let i = 0; i < 28; i++) { const X = a + w * (0.1 + (i % 7) * 0.118), Y = b + h * (0.35 + Math.floor(i / 7) * 0.14); cut(x, [[X, Y], [X + w * 0.075, Y], [X + w * 0.075, Y + h * 0.075], [X, Y + h * 0.075]], '#8A8F78', false); }
        if (S.day && turn < 1) { const u = 1 - turn; cut(x, [[a, b], [a + w, b], [a + w * (1 + 0.16 * Math.sin(turn * 3.14)), b + h * u], [a - w * 0.06 * Math.sin(turn * 3.14), b + h * u]], '#C6CFB8'); } aim('calendar', [q[2][0] - w * 0.12, q[2][1] - h * 0.1]); }
      // the open ledger: three columns under the three jars' names; each expense's slip slides into its own
      const L = (A.lpage as Pt[]).map((p) => P(p)), Rr = (A.rpage as Pt[]).map((p) => P(p)), q: XY[] = [L[0], Rr[1], Rr[2], L[3]], B = (u: number, v: number): XY => { const l: XY = [q[0][0] + (q[3][0] - q[0][0]) * v, q[0][1] + (q[3][1] - q[0][1]) * v], r: XY = [q[1][0] + (q[2][0] - q[1][0]) * v, q[1][1] + (q[2][1] - q[1][1]) * v]; return [l[0] + (r[0] - l[0]) * u, l[1] + (r[1] - l[1]) * u]; }, cell = (u0: number, v0: number, u1: number, v1: number): XY[] => [B(u0, v0), B(u1, v0), B(u1, v1), B(u0, v1)];
      cut(x, cell(0, 0, 1, 1), '#DDE4D0'); const row = { savings: 0, spending: 0, goals: 0 };
      KINDS.forEach((kd, i) => { const u = i / 3; cut(x, cell(u + 0.008, 0.02, u + 0.325, 0.19), COL[kd]); const [a, b] = B(u + 0.166, 0.105); letter(x, NAME[kd], a, b, 21 * s, PAPER, 118 * s); cut(x, cell(u + 0.008, 0.19, u + 0.012, 0.98), '#8A8F78', false); });
      BILLS.forEach((b, i) => { const ci = KINDS.indexOf(b.kind), r = row[b.kind]++, go = S.sorted ? land(ph('sort', 220 + i * 70, 520 + i * 70)) : 0, heap = B(0.36 + hash(i) * 0.26, 0.5 + hash(i, 2) * 0.22), to = B(ci / 3 + 0.166, 0.32 + r * 0.2), X = heap[0] + (to[0] - heap[0]) * go, Y = heap[1] + (to[1] - heap[1]) * go, w = 122 * s, h = 31 * s, a = (hash(i, 3) - 0.5) * 0.9 * (1 - go);
        x.save(); x.translate(X, Y); x.rotate(a); cut(x, [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], go > 0.5 ? '#F0F2E6' : '#D9C48F'); if (go > 0.5) cut(x, [[-w / 2, -h / 2], [-w / 2 + 5 * s, -h / 2], [-w / 2 + 5 * s, h / 2], [-w / 2, h / 2]], COL[b.kind]); letter(x, b.name, -w / 2 + 9 * s, -h * 0.2, 13.5 * s, INK, w * 0.88, undefined, 'left'); letter(x, `Rs. ${b.amount}`, -w / 2 + 9 * s, h * 0.24, 13 * s, INK, w * 0.7, undefined, 'left'); x.restore(); });
      aim('ledger', B(0.12, 0.62));
      // the shopkeeper has the GOALS jar down on the counter: he puts the month's amount in; on the day he lifts the lid and it is all still there
      const [kx, ky, kh] = G.keep, [KX, KY] = P([kx, ky]), H = kh * k, put = S.put > 0 ? ease(pp(500, 800)) * (1 - ease(pp(1300, 1600))) : 0, open = S.day ? ease(ph('day', 1300, 1600)) : 0, up = Math.max(put, open), rest: XY = [KX - H * 0.2, KY - H * 0.62], to: XY = [TX + TW * 0.3, TY - 30 * s], hn: XY = [rest[0] + (to[0] - rest[0]) * up, rest[1] + (to[1] - rest[1]) * up];
      const lid = Math.max(put > 0.3 ? ease((put - 0.3) / 0.4) : 0, open), n = Math.min(3, S.put / MONTHLY), inTin = n - (pp(1000, 1300) < 1 && S.put > 0 ? 1 : 0);
      ([['SAVINGS', GREEN], ['SPENDING', OX]] as const).forEach(([t, col], i) => { const [f0, f1, f2, f3] = tins[i].front.map((p) => P(p)), w = f1[0] - f0[0]; cut(x, [f0, f1, f2, f3], col); cut(x, [[f1[0] - w * 0.12, f1[1]], f1, f2, [f2[0] - w * 0.12, f2[1]]], dark(col)); letter(x, t, f0[0] + w * 0.46, f0[1] + (f3[1] - f0[1]) * 0.5, w * 0.2, PAPER, w * 0.8); cut(x, [[f0[0] - w * 0.05, f0[1] + w * 0.02], [f1[0] + w * 0.05, f0[1] + w * 0.02], [f1[0] + w * 0.05, f0[1] - w * 0.11], [f0[0] - w * 0.05, f0[1] - w * 0.11]], '#A9853F'); cut(x, [[f0[0] + w * 0.42, f0[1] - w * 0.1], [f0[0] + w * 0.58, f0[1] - w * 0.1], [f0[0] + w * 0.58, f0[1] - w * 0.2], [f0[0] + w * 0.42, f0[1] - w * 0.2]], '#7A5E28'); });
      x.save(); x.beginPath(); x.rect(0, 0, map.w, P([0, G.edge])[1]); x.clip(); actor(x, KX, KY, H, KEEPER, { near: [0.2, 0.62], far: [0.16, 0.6], gripN: 1, lean: up * 0.06, head: up * 0.1 }, { face: -1, t: now, near: hn, shadow: false }); x.restore();
      { const [f0, f1, f2, f3] = [[jx, jy], [jx + jw, jy], [jx + jw, jy + jh], [jx, jy + jh]].map((p) => P(p)), w = f1[0] - f0[0], lift = lid * w * 0.34; for (let i = 0; i < inTin; i++) { const X = TX - TW * 0.7 + i * TW * 0.55, h = w * (0.16 + 0.2 * open), Y = TY; cut(x, [[X, Y - h], [X + TW * 0.5, Y - h - 2 * s], [X + TW * 0.5, Y + 6 * s], [X, Y + 6 * s]], '#CDAE62'); letter(x, '100', X + TW * 0.25, Y - h * 0.6, w * 0.16, INK, TW * 0.44); }
        cut(x, [f0, f1, f2, f3], TEAL); letter(x, 'GOALS', (f0[0] + f1[0]) / 2, f0[1] + (f3[1] - f0[1]) * 0.36, w * 0.22, PAPER, w * 0.86); letter(x, `Rs. ${S.put - (S.put > 0 && pp(1000, 1300) < 1 ? MONTHLY : 0)}`, (f0[0] + f1[0]) / 2, f0[1] + (f3[1] - f0[1]) * 0.68, w * 0.2, '#CDAE62', w * 0.86);
        const lx = f0[0] - w * 0.05, lw = w * 1.1, y = f0[1] - lift - w * 0.02; cut(x, [[lx, y], [lx + lw, y - lift * 0.5], [lx + lw, y - lift * 0.5 - w * 0.13], [lx, y - w * 0.13]], '#A9853F'); cut(x, [[lx + lw * 0.42, y - lift * 0.25 - w * 0.12], [lx + lw * 0.58, y - lift * 0.25 - w * 0.12], [lx + lw * 0.58, y - lift * 0.25 - w * 0.22], [lx + lw * 0.42, y - lift * 0.25 - w * 0.22]], '#7A5E28'); aim('lid', [f3[0] + w * 0.1, f3[1] - w * 0.08]); }
      if (put > 0 && pp(1000, 1300) < 1) { const w = 58 * s, h = 27 * s, d = ease(pp(850, 1300)), X = hn[0] + (TX - hn[0]) * d, Y = hn[1] + (TY - hn[1]) * d; cut(x, [[X - w / 2, Y - h], [X + w / 2, Y - h - 1 * s], [X + w / 2, Y], [X - w / 2, Y + 1 * s]], '#CDAE62'); letter(x, '100', X, Y - h * 0.5, 17 * s, INK, w * 0.8); }
      // the customer, close to us: on the day unfolds the list of what the festival needs
      { const [bx, by, bh] = G.buy, [X, Y] = P([bx, by]), h = bh * k, un = S.day ? land(ph('day', 760, 1250)) : 0; actor(x, X, Y, h, BUYER, { near: [0.14, 0.58 + un * 0.1], far: [0.2, 0.56 + un * 0.12], gripN: 1, gripF: 1, head: un * 0.12 }, { face: -1, t: now + 3, shadow: false, behind: ({ far }) => { if (un <= 0.02) return; const w = 122 * s * G.bill, H2 = 118 * s * G.bill * un, a = far[0] - w * 1.0, b = far[1] - H2 * (0.34 + (G.s < 1 ? 0.16 : 0)), ok = S.put >= NEED; cut(x, [[a, b], [a + w, b - 3 * s], [a + w, b + H2], [a, b + H2 + 3 * s]], PAPER); if (un > 0.6) { letter(x, `Needs Rs. ${NEED}`, a + w / 2, b + H2 * 0.17, 19 * s * G.bill, INK, w * 0.9); letter(x, `Put by Rs. ${S.put}`, a + w / 2, b + H2 * 0.41, 19 * s * G.bill, INK, w * 0.9); cut(x, [[a + 4 * s, b + H2 * 0.56], [a + w - 4 * s, b + H2 * 0.545], [a + w - 4 * s, b + H2 * 0.95], [a + 4 * s, b + H2 * 0.96]], ok ? GREEN : OX); letter(x, ok ? 'Nothing short' : `Short Rs. ${short(S.put)}`, a + w / 2, b + H2 * 0.76, 22 * s * G.bill, PAPER, w * 0.86); } } }); }
    });
    engine.poke('neurofin'); // (its still picture, where nothing moves)
    return () => engine.setPainter('neurofin', null);
  }, [at]);

  const done = st.put >= NEED;
  const result = st.day ? (done ? `It is ${fest}. The plan had put the whole amount by, apart from everyday spending and savings.` : st.put ? `It is ${fest}. Rs. ${st.put} was put by, so the list is Rs. ${short(st.put)} short.` : `It is ${fest}, and nothing was put by for it.`)
    : st.put ? `The plan sets aside festival money separately from everyday spending and savings. Rs. ${st.put} of Rs. ${NEED} so far.` : st.sorted ? `Every expense has its kind: Rs. ${total('spending').toLocaleString('en-IN')} spent, Rs. ${total('savings')} saved, Rs. ${total('goals')} for goals.` : 'A month of expenses lies in one heap.';
  return (
    <Room id="neurofin" m={m} alt={c.alt} c={c as never} result={result} state={[['Expenses', st.sorted ? 'sorted' : 'one heap'], ['Put by', `Rs. ${st.put} of ${NEED}`]]} controls={<>
      <Board to="neurofin:ledger" says="Each expense goes under its own kind." off={st.sorted ? 'The expenses are sorted already.' : undefined} onClick={() => set({ sorted: true }, 'sort')}>Sort the expenses</Board>
      <Board to="neurofin:lid" says={`One month’s Rs. ${MONTHLY} goes into the goals jar.`} off={done ? 'The whole amount is put by.' : undefined} onClick={() => set({ put: st.put + MONTHLY, day: false }, 'plan')}>Plan for the festival</Board>
      <Board to="neurofin:calendar" says={st.day ? 'Back to this month, with an empty jar.' : `The calendar turns to ${fest}.`} onClick={() => (st.day ? set({ day: false, put: 0 }, 'back') : set({ day: true }, 'day'))}>{st.day ? 'Start again' : 'See the festival day'}</Board>
    </>} />
  );
}
