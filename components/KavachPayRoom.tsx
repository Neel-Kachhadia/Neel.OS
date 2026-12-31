'use client';
import { useEffect, useRef, useState } from 'react';
import { engine, type Manifest, type Mapper } from '@/lib/engine';
import { LIMIT, send, spent, STEP, type Fate } from '@/lib/kavachpay-clamp';
import type { kavachpay as Content } from '@/content/kavachpay';
import { crowd, dust, fan, SKIN, type Pt, type Anchor, type Figs } from '@/lib/sprites';
import { actor, cut, ease, land, letter, mix, part, type Dress, type Pose, type XY } from '@/lib/actor';
import { spring, step } from '@/lib/spring';
import { Board } from './Board';
import { beat, Room, useBeats } from './Room';

const PAPER = '#E9ECE0', GREEN = '#175C39', OX = '#7B1F24', BRASS = '#A9853F', INK = '#13231C', BRASS2 = '#7A5E28';
const RUN: Dress[] = [{ skin: SKIN[1], coat: '#D8CBA0', legs: '#5A4A2A', shorts: true, hem: 0.47, sleeve: 0.5, hat: 'cap', hatCol: '#1F4B55', bag: '#8A5A2C', belt: '#3A2A1F' }, { skin: SKIN[0], coat: '#8FA9A6', legs: '#24352D', shorts: true, hem: 0.47, sleeve: 0.5, hat: 'cap', hatCol: '#7B1F24', bag: '#5A3A22', belt: '#3A2A1F' }];
// (image px) the two runners' feet and height; the clamp's middle on the counter; the ten notes along the counter's front: x0, y, step, height
const AT = { desktop: { x: [606, 1020], y: 822, h: 312, clamp: [813, 604], notes: [680, 640, 26.8, 38], s: 1 }, phone: { x: [44, 229], y: 474, h: 150, clamp: [136.5, 364], notes: [74, 382, 12.6, 18], s: 0.47 } };
const WAIT: Pose = { near: [0.17, 0.66], far: [0.1, 0.5], gripN: 1 }, PUSH: Pose = { ...WAIT, lean: 0.22, hip: [0.03, 0.49], footF: [0.17, 0], footN: [-0.08, 0], head: -0.05 };

export function KavachPayRoom({ m, c }: { m: Manifest; c: typeof Content }) {
  const [revoked, setRevoked] = useState(false), [fate, setFate] = useState<Fate[] | null>(null), at = useBeats(), live = useRef({ revoked, fate });
  const pay = () => { const f = send(revoked); live.current = { revoked, fate: f }; beat(at, 'send'); setFate(f); engine.poke('kavachpay'); };
  const mandate = () => { const r = !revoked; live.current = { revoked: r, fate: r ? fate : null }; beat(at, r ? 'revoke' : 'restore'); setRevoked(r); if (!r) setFate(null); engine.poke('kavachpay'); };
  useEffect(() => {
    const ndl = spring(1, 90, 0.4);
    engine.look('kavachpay', [0, 206, 300, 270], [446, 262, 640, 590]);
    engine.setPainter('kavachpay', (x, map: Mapper, dt, A, now) => {
      const { revoked: off, fate: F } = live.current, k = map.k, P = (p: Pt) => map.p(p) as XY, G = map.w < map.h ? AT.phone : AT.desktop, s = G.s * k, T = F ? at.send : undefined, ph = (a: number, b: number) => part(now, T, a, b), aim = (n: string, p: XY) => engine.aims.set(`kavachpay:${n}`, p);
      if (A.fan) { const [fx, fy, fr] = A.fan as Pt, [FX, FY] = P([fx, fy]); fan(x, FX, FY, fr * k, now); }
      (A.dust as Pt[] | undefined)?.forEach(([a, b, rx0, ry0], i) => { const [X, Y] = P([a, b]); dust(x, X, Y, rx0 * k, ry0 * k, now + i * 7, 10, '#E8E2C4', 1.6 * k); });
      crowd(x, A.people as Anchor[], P, k, now, (a) => (a.role?.startsWith('queue.') || a.role === 'walk.c' ? { hide: true } : a.role === 'bench.1' ? { seat: false } : undefined), A.figures as Figs);
      const won = !!F?.[0].ok, shut = off ? land(part(now, at.revoke, 60, 350)) : at.restore ? 1 - ease(part(now, at.restore, 60, 350)) : 0;
      // the limit's dial: what is still free on the mandate; it falls when an amount is reserved, before anything is paid
      { const [dx, dy, dr, A0, A1] = A.dial as number[], [X, Y] = P([dx, dy]), R = dr * k, free = off ? 0 : 1 - (won ? spent(F!) / LIMIT : 0) * (ph(560, 600) > 0 ? 1 : 0); ndl.target = free; if (dt === 9) { ndl.x = free; ndl.v = 0; } else step(ndl, dt); const a = A0 + (A1 - A0) * Math.max(-0.03, ndl.x), n = [-Math.sin(a), Math.cos(a)], tip: XY = [X + Math.cos(a) * R * 0.74, Y + Math.sin(a) * R * 0.74], b: XY = [X - Math.cos(a) * R * 0.18, Y - Math.sin(a) * R * 0.18];
        cut(x, [tip, [b[0] + n[0] * R * 0.07, b[1] + n[1] * R * 0.07], [b[0] - n[0] * R * 0.07, b[1] - n[1] * R * 0.07]], INK, false); cut(x, Array.from({ length: 10 }, (_, i): XY => [X + Math.cos(i / 10 * 6.283) * R * 0.1, Y + Math.sin(i / 10 * 6.283) * R * 0.1]), BRASS); }
      // ten notes on the counter's front, Rs. 100 each: free, reserved (held for the first runner), paid
      { const [nx, ny, nd, nh] = G.notes, held = won ? Math.floor(spent(F!) / STEP * ph(560, 820) + 1e-6) : 0, paid = won ? Math.floor(spent(F!) / STEP * ph(1250, 1950) + 1e-6) : 0, h = nh * k;
        for (let i = 0; i < LIMIT / STEP; i++) { const [X, Y] = P([nx + i * nd, ny]), w = nd * k * 0.88, st = i < paid ? 2 : i < held ? 1 : 0, y = Y - (st === 1 ? 5 * s : 0); cut(x, [[X, y], [X + w, y - 1 * s], [X + w, y + h], [X, y + h + 1 * s]], off && !st ? '#6F7A6C' : st === 2 ? GREEN : st === 1 ? '#CDAE62' : PAPER); cut(x, [[X + w * 0.2, y + h * 0.2], [X + w * 0.8, y + h * 0.18], [X + w * 0.8, y + h * 0.8], [X + w * 0.2, y + h * 0.82]], st === 2 ? '#2F7450' : st === 1 ? BRASS : '#B8C9B0'); letter(x, '100', X + w / 2, y + h * 0.5, 12.5 * s, st === 2 ? PAPER : INK, w * 0.56); }
        if (held > 0) { const [X, Y] = P([nx, ny]), w = nd * k * 6, y = Y + h + 5 * s, bh = 25 * s, done = paid >= 6; cut(x, [[X, y], [X + w - 3 * s, y - 1 * s], [X + w - 2 * s, y + bh], [X + 1 * s, y + bh]], done ? GREEN : INK); letter(x, done ? 'PAID' : 'RESERVED', X + w / 2, y + bh * 0.53, 19 * s, done ? PAPER : '#CDAE62', w * 0.9); } }
      // the clamp in the middle of the counter, one mouth to each side: the first slip in is held, the other mouth's flap falls
      const [cx, cy] = P(G.clamp), slam = won ? land(ph(520, 660)) : 0, flap = Math.max(F && !won ? land(ph(520, 700)) : 0, F && won ? land(ph(820, 1060)) : 0, shut), flap0 = Math.max(F && !won ? land(ph(520, 700)) : 0, shut);
      const paper = (f: Fate, p: XY, a: number, stamp?: string, big = 0) => { x.save(); x.translate(p[0], p[1]); x.rotate(a); const w = 82 * s * (1 + big * 0.42), h = 40 * s * (1 + big * 0.95); cut(x, [[-w / 2, -h / 2], [w / 2, -h / 2 - 1 * s], [w / 2, h / 2], [-w / 2, h / 2 + 1 * s]], PAPER); letter(x, `Rs. ${f.amount}`, 0, stamp ? -h * 0.24 : 0, stamp ? 25 * s : 22 * s, INK, w * 0.88); if (stamp) { cut(x, [[-w * 0.47, h * 0.0], [w * 0.47, -h * 0.01], [w * 0.47, h * 0.47], [-w * 0.47, h * 0.47]], stamp === 'PAID' ? GREEN : OX); letter(x, stamp, 0, h * 0.24, 24 * s, PAPER, w * 0.86); } x.restore(); };
      // (the press: a plinth, two pillars and a crossbar; its heavy head comes down on the first slip)
      cut(x, [[cx - 78 * s, cy + 3 * s], [cx + 78 * s, cy + 2 * s], [cx + 72 * s, cy - 17 * s], [cx - 72 * s, cy - 16 * s]], BRASS2); for (const d of [-1, 1]) cut(x, [[cx + d * 58 * s - 6 * s, cy - 15 * s], [cx + d * 58 * s + 6 * s, cy - 15 * s], [cx + d * 58 * s + 5 * s, cy - 138 * s], [cx + d * 58 * s - 5 * s, cy - 138 * s]], BRASS2);
      cut(x, [[cx - 76 * s, cy - 134 * s], [cx + 76 * s, cy - 136 * s], [cx + 70 * s, cy - 156 * s], [cx - 70 * s, cy - 155 * s]], BRASS); cut(x, [[cx - 5 * s, cy - 150 * s], [cx + 5 * s, cy - 150 * s], [cx + 5 * s, cy - 180 * s + slam * 18 * s], [cx - 5 * s, cy - 180 * s + slam * 18 * s]], BRASS2); cut(x, Array.from({ length: 14 }, (_, i): XY => [cx + Math.cos(i / 14 * 6.283) * 13 * s, cy - 188 * s + slam * 18 * s + Math.sin(i / 14 * 6.283) * 13 * s]), OX);
      // the runners: both push their slip in at the same instant
      const H = G.h * k, FY = P([0, G.y])[1], go = ease(ph(220, 520)), hands: XY[] = [];
      const ask: Fate[] = F ?? [{ amount: 600, ok: false }, { amount: 600, ok: false }];
      const man = (i: number) => { const f = i ? -1 : 1, X = P([G.x[i], 0])[0], no = !!F && !F[i].ok, ret = F ? ease(no ? ph(i && won ? 1000 : 700, i && won ? 1300 : 1000) : ph(2000, 2300)) : 0, k2 = go * (1 - ret), rest: XY = [X + f * H * 0.17, FY - H * 0.66], to: XY = [cx - f * (i ? 112 : 74) * s, cy - 36 * s], hd: XY = [rest[0] + (to[0] - rest[0]) * k2, rest[1] + (to[1] - rest[1]) * k2];
        const slip = (p: XY) => paper(ask[i], [p[0] + f * 26 * s, p[1] - 4 * s], f * -0.06 + (ret && no ? f * 0.14 : 0), F && ret > 0.5 ? (no ? (F[i].why === 'revoked' ? 'NO MANDATE' : 'REFUSED') : 'PAID') : undefined, F ? land(Math.max(0, ret * 2 - 1)) : 0); const inPress = !i && won && ph(520, 530) >= 1 && ret < 0.5; if (k2 > 0.4 && !inPress) slip(hd); hands[i] = actor(x, X, FY, H, RUN[i], mix(WAIT, { ...PUSH, head: no && ret ? 0.16 : -0.05 }, no && ret ? 0.25 : k2), { face: f, t: now + i * 2, near: hd }).near; if (k2 <= 0.4 && !inPress) slip(hd); };
      man(0); man(1);
      if (won && ph(520, 660) > 0 && ph(1950, 2000) < 1) paper(ask[0], [cx - 8 * s, cy - 37 * s], 0);
      { const y = cy - 112 * s + slam * 52 * s * (1 - ease(ph(1950, 2200))); cut(x, [[cx - 7 * s, cy - 136 * s], [cx + 7 * s, cy - 136 * s], [cx + 7 * s, y], [cx - 7 * s, y]], BRASS2); cut(x, [[cx - 50 * s, y], [cx + 50 * s, y - 1 * s], [cx + 46 * s, y + 24 * s], [cx - 46 * s, y + 25 * s]], BRASS); cut(x, [[cx - 46 * s, y + 18 * s], [cx + 46 * s, y + 17 * s], [cx + 46 * s, y + 24 * s], [cx - 46 * s, y + 25 * s]], BRASS2); }
      for (const [d, u] of [[-1, flap0], [1, flap]] as const) if (u > 0.01) { const X0 = cx + d * 50 * s, X1 = cx + d * 68 * s, y0 = cy - 134 * s, y1 = y0 + 118 * s * u; cut(x, [[X0, y0], [X1, y0], [X1, y1], [X0, y1]], OX); for (let i = 1; i < 4; i++) { const y = y0 + (y1 - y0) * i / 4; cut(x, [[X0, y], [X1, y], [X1, y + 1.6 * s], [X0, y + 1.6 * s]], '#D5DFCE', false); } }
      aim('clamp', [cx - 58 * s, cy - 104 * s]);
      // the teller's window closes too when the mandate is taken away; the letter comes off its hook
      { const q = A.shutter as number[], [a, b] = P([q[0], q[1]]), [e, f] = P([q[4], q[5]]); if (shut > 0.01) cut(x, [[a, b], [e, b], [e, b + (f - b) * shut], [a, b + (f - b) * shut]], '#1F4B55');
        const md = A.mandate as number[], [ma, mb] = P([md[0], md[1]]), [mc, me] = P([md[4], md[5]]), w = mc - ma, h = me - mb; aim('mandate', [ma + w * 0.5, mb + 8 * s]);
        if (shut > 0.01) { cut(x, [[ma + w * 0.02, mb + h * 0.02], [mc - w * 0.02, mb + h * 0.02], [mc - w * 0.02, me - h * 0.02], [ma + w * 0.02, me - h * 0.02]], '#3A2A1F'); const fall = shut * h * 0.34, r = shut * 0.2; x.save(); x.translate(ma + w * 0.5, mb + h * 0.5 + fall); x.rotate(r); cut(x, [[-w * 0.44, -h * 0.46], [w * 0.44, -h * 0.46], [w * 0.44, h * 0.46], [-w * 0.44, h * 0.46]], PAPER); letter(x, 'MANDATE', 0, -h * 0.34, w * 0.15, INK); for (let i = 0; i < 5; i++) cut(x, [[-w * 0.3, -h * 0.18 + i * h * 0.1], [w * (0.2 + (i % 2) * 0.1), -h * 0.18 + i * h * 0.1], [w * (0.2 + (i % 2) * 0.1), -h * 0.17 + i * h * 0.1], [-w * 0.3, -h * 0.17 + i * h * 0.1]], '#8A8F78', false); cut(x, [[-w * 0.46, -h * 0.02], [w * 0.46, -h * 0.1], [w * 0.46, h * 0.1], [-w * 0.46, h * 0.18]], OX); x.rotate(-Math.atan2(h * 0.08, w * 0.92)); letter(x, 'REVOKED', 0, h * 0.04, w * 0.17, PAPER, w * 0.8); x.restore(); } }
    });
    engine.poke('kavachpay'); // (its still picture, where nothing moves)
    return () => engine.setPainter('kavachpay', null);
  }, [at]);

  const f = fate, result = f ? (f[0].ok ? 'The first payment reserved its amount. The second exceeded the remaining allowance and was refused.' : 'Both payments were refused. Without a mandate, nothing can be reserved or paid.') + (revoked && f[0].ok ? ' Then the mandate was revoked: every window is shut.' : '')
    : revoked ? 'The mandate is off its hook. Every window is shut.' : `Two runners bring payments of Rs. 600 each. The mandate allows Rs. ${LIMIT.toLocaleString('en-IN')} in all.`;
  const rs = (v: number) => `Rs. ${v.toLocaleString('en-IN')}`, left = revoked ? 0 : LIMIT - (f ? spent(f) : 0);
  return (
    <Room id="kavachpay" m={m} alt={c.alt} c={c as never} result={result} state={[['Mandate', revoked ? 'revoked' : 'in force'], ['Still allowed', rs(left)]]} controls={<>
      <Board to="kavachpay:clamp" says="Both runners push their slips in at the same moment." onClick={pay}>Send both payments</Board>
      <Board to="kavachpay:mandate" stop={!revoked} says={revoked ? 'The letter goes back up and the windows open.' : 'The letter comes down and every window shuts at once.'} onClick={mandate}>{revoked ? 'Put the mandate back' : 'Revoke the mandate'}</Board>
    </>} />
  );
}
