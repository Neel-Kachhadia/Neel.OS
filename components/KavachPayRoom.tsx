'use client';
import { useEffect, useRef, useState } from 'react';
import { engine, type Manifest, type Mapper } from '@/lib/engine';
import { LIMIT, send, spent, STEP, type Fate } from '@/lib/kavachpay-clamp';
import type { kavachpay as Content } from '@/content/kavachpay';
import { crowd, dust, fan, SKIN, type Pt, type Anchor, type Figs } from '@/lib/sprites';
import { actor, cut, ease, land, letter, mix, part, type Dress, type Pose, type XY } from '@/lib/actor';
import { clerk } from '@/lib/clerk';
import { spring, step } from '@/lib/spring';
import { Board, Says } from './Board';
import { beat, useBeats, Whole } from './Room';

const PAPER = '#E9ECE0', GREEN = '#175C39', OX = '#7B1F24', BRASS = '#A9853F', INK = '#13231C', BRASS2 = '#7A5E28';
const RUN: Dress[] = [{ skin: SKIN[1], coat: '#D8CBA0', legs: '#5A4A2A', shorts: true, hem: 0.47, sleeve: 0.5, hat: 'cap', hatCol: '#1F4B55', bag: '#8A5A2C', belt: '#3A2A1F' }, { skin: SKIN[0], coat: '#8FA9A6', legs: '#24352D', shorts: true, hem: 0.47, sleeve: 0.5, hat: 'cap', hatCol: '#7B1F24', bag: '#5A3A22', belt: '#3A2A1F' }];
// (image px) the two runners' feet and height; the clamp's middle on the counter; the ten notes along the counter's front: x0, y, step, height
// (they stand behind the near counter: nothing of them is drawn below its edge, anchors.near)
const AT = { desktop: { x: [580, 1080], y: 786, h: 416, clamp: [830, 574], notes: [692, 591, 27.8, 32], hold: 0.66, s: 1.18 }, phone: { x: [58, 332], y: 654, h: 262, clamp: [195, 463], notes: [115, 485, 16.2, 23], hold: 0.76, s: 0.62 } };
const WAIT: Pose = { near: [0.17, 0.66], far: [0.1, 0.5], gripN: 1 }, PUSH: Pose = { ...WAIT, lean: 0.34, hip: [0.02, 0.488], far: [-0.14, 0.56], footF: [0.16, 0], footN: [-0.13, 0], head: 0.06 } /* (tips from the hips, the other arm back, as the grey guide does) */;

export function KavachPayRoom({ m, c }: { m: Manifest; c: typeof Content & { name: string; who: string } }) {
  const [revoked, setRevoked] = useState(false), [fate, setFate] = useState<Fate[] | null>(null), at = useBeats(), live = useRef({ revoked, fate });
  const pay = () => { const f = send(revoked); live.current = { revoked, fate: f }; beat(at, 'send'); setFate(f); engine.poke('kavachpay'); };
  const mandate = () => { const r = !revoked; live.current = { revoked: r, fate: r ? fate : null }; beat(at, r ? 'revoke' : 'restore'); setRevoked(r); if (!r) setFate(null); engine.poke('kavachpay'); };
  useEffect(() => {
    const ndl = spring(0, 90, 0.4);
    engine.setPainter('kavachpay', (x, map: Mapper, dt, A, now) => {
      const { revoked: off, fate: F } = live.current, k = map.k, P = (p: Pt) => map.p(p) as XY, G = map.w < map.h ? AT.phone : AT.desktop, s = G.s * k, T = F ? at.send : undefined, ph = (a: number, b: number) => part(now, T, a, b), aim = (n: string, p: XY) => engine.aims.set(`kavachpay:${n}`, p);
      if (A.fan) { const [fx, fy, fr] = A.fan as Pt, [FX, FY] = P([fx, fy]); fan(x, FX, FY, fr * k, now); }
      (A.dust as Pt[] | undefined)?.forEach(([a, b, rx0, ry0], i) => { const [X, Y] = P([a, b]); dust(x, X, Y, rx0 * k, ry0 * k, now + i * 7, 10, '#E8E2C4', 1.6 * k); });
      crowd(x, A.people as Anchor[], P, k, now, (a) => (a.role?.startsWith('queue.') || a.role === 'walk.c' ? { hide: true } : undefined), A.figures as Figs);
      const won = !!F?.[0].ok, shut = off ? land(part(now, at.revoke, 60, 350)) : at.restore ? 1 - ease(part(now, at.restore, 60, 350)) : 0;
      // the limit's dial: how much of the mandate is used. Empty at first; it climbs toward the red when an amount is reserved, before anything is paid; with no mandate nothing is allowed and it stands in the red
      { const [dx, dy, dr, A0, A1] = A.dial as number[], [X, Y] = P([dx, dy]), R = dr * k, used = off ? 1.12 : won ? spent(F!) / LIMIT * (ph(560, 600) > 0 ? 1 : 0) : 0; ndl.target = used; if (dt === 9) { ndl.x = used; ndl.v = 0; } else step(ndl, dt); (window as unknown as { __needle?: number }).__needle = ndl.x; const a = A0 + (A1 - A0) * Math.max(-0.03, ndl.x), n = [-Math.sin(a), Math.cos(a)], tip: XY = [X + Math.cos(a) * R * 0.72, Y + Math.sin(a) * R * 0.72], b: XY = [X - Math.cos(a) * R * 0.14, Y - Math.sin(a) * R * 0.14];
        cut(x, [tip, [b[0] + n[0] * R * 0.07, b[1] + n[1] * R * 0.07], [b[0] - n[0] * R * 0.07, b[1] - n[1] * R * 0.07]], INK, false); cut(x, Array.from({ length: 10 }, (_, i): XY => [X + Math.cos(i / 10 * 6.283) * R * 0.1, Y + Math.sin(i / 10 * 6.283) * R * 0.1]), BRASS); }
      // ten notes on the counter's front, Rs. 100 each: free, reserved (held for the first runner), paid
      { const [nx, ny, nd, nh] = G.notes, held = won ? Math.floor(spent(F!) / STEP * ph(560, 820) + 1e-6) : 0, paid = won ? Math.floor(spent(F!) / STEP * ph(1250, 1950) + 1e-6) : 0, h = nh * k;
        for (let i = 0; i < LIMIT / STEP; i++) { const [X, Y] = P([nx + i * nd, ny]), w = nd * k * 0.88, st = i < paid ? 2 : i < held ? 1 : 0, y = Y - (st === 1 ? 5 * s : 0); cut(x, [[X, y], [X + w, y - 1 * s], [X + w, y + h], [X, y + h + 1 * s]], off && !st ? '#6F7A6C' : st === 2 ? GREEN : st === 1 ? '#CDAE62' : PAPER); cut(x, [[X + w * 0.1, y + h * 0.1], [X + w * 0.9, y + h * 0.1], [X + w * 0.9, y + h * 0.2], [X + w * 0.1, y + h * 0.2]], st === 2 ? '#2F7450' : st === 1 ? BRASS : '#B8C9B0'); letter(x, '100', X + w / 2, y + h * 0.52, 15 * s, st === 2 ? PAPER : INK, w * 0.86); }
        if (held > 0 && paid < 6) { const [X, Y] = P([nx, ny]), w = nd * k * 6, y = Y + h * 0.16 - 5 * s, bh = h * 0.72; // (a band round the notes that are held)
          cut(x, [[X, y], [X + w - 3 * s, y - 1 * s], [X + w - 2 * s, y + bh], [X + 1 * s, y + bh]], INK); letter(x, 'RESERVED', X + w / 2, y + bh * 0.53, 17 * s, '#CDAE62', w * 0.9); } }
      // the clamp in the middle of the counter, one mouth to each side: the first slip in is held, the other mouth's flap falls
      const [cx, cy] = P(G.clamp), slam = won ? land(ph(520, 660)) : 0, flap = Math.max(F && !won ? land(ph(520, 700)) : 0, F && won ? land(ph(820, 1060)) : 0, shut), flap0 = Math.max(F && !won ? land(ph(520, 700)) : 0, shut);
      const paper = (f: Fate, p: XY, a: number, stamp?: string, big = 0) => { x.save(); x.translate(p[0], p[1]); x.rotate(a); const w = 82 * s * (1 + big * 0.42), h = 40 * s * (1 + big * 0.95); cut(x, [[-w / 2, -h / 2], [w / 2, -h / 2 - 1 * s], [w / 2, h / 2], [-w / 2, h / 2 + 1 * s]], PAPER); letter(x, `Rs. ${f.amount}`, 0, stamp ? -h * 0.24 : 0, stamp ? 25 * s : 22 * s, INK, w * 0.88); if (stamp) { cut(x, [[-w * 0.47, h * 0.0], [w * 0.47, -h * 0.01], [w * 0.47, h * 0.47], [-w * 0.47, h * 0.47]], stamp === 'PAID' ? GREEN : OX); letter(x, stamp, 0, h * 0.24, 24 * s, PAPER, w * 0.86); } x.restore(); };
      // the teller, both hands on his side of the press: he looks at whoever pushes, down at the slip he holds, then at the one he refuses
      { const [tx, ty, th] = A.teller as number[], [X, Y] = P([tx, ty]), a = ph(150, 400), b = ph(700, 900), c = ph(1400, 1700); clerk(x, X, Y, th * k, { skin: SKIN[2], coat: '#1F4B55', tie: OX, cap: '#24352D', tash: true, specs: true }, { look: F ? (won ? -a * (1 - b) * 0.6 + b * (1 - c * 0.5) : 0) : Math.sin(now * 0.5) * 0.7, nod: F ? a * (1 - b) + (won ? b * (1 - c) * 0.3 : 0) : 0, t: now }); }
      // (the press: a plinth, two pillars and a crossbar; its heavy head comes down on the first slip)
      cut(x, [[cx - 78 * s, cy + 3 * s], [cx + 78 * s, cy + 2 * s], [cx + 72 * s, cy - 17 * s], [cx - 72 * s, cy - 16 * s]], BRASS2); for (const d of [-1, 1]) cut(x, [[cx + d * 58 * s - 6 * s, cy - 15 * s], [cx + d * 58 * s + 6 * s, cy - 15 * s], [cx + d * 58 * s + 5 * s, cy - 138 * s], [cx + d * 58 * s - 5 * s, cy - 138 * s]], BRASS2);
      cut(x, [[cx - 76 * s, cy - 134 * s], [cx + 76 * s, cy - 136 * s], [cx + 70 * s, cy - 156 * s], [cx - 70 * s, cy - 155 * s]], BRASS); cut(x, Array.from({ length: 14 }, (_, i): XY => [cx + Math.cos(i / 14 * 6.283) * 9 * s, cy - 145 * s + Math.sin(i / 14 * 6.283) * 9 * s]), OX); /* (its red boss sits on the bar, clear of the sign above) */
      // the runners: both push their slip in at the same instant
      const H = G.h * k, FY = P([0, G.y])[1], go = ease(ph(220, 520)), hands: XY[] = [];
      const ask: Fate[] = F ?? [{ amount: 600, ok: false }, { amount: 600, ok: false }];
      const man = (i: number) => { const f = i ? -1 : 1, X = P([G.x[i], 0])[0], no = !!F && !F[i].ok, ret = F ? ease(no ? ph(i && won ? 1000 : 700, i && won ? 1300 : 1000) : ph(2000, 2300)) : 0, k2 = go * (1 - ret), rest: XY = [X + f * H * 0.17, FY - H * G.hold], to: XY = [cx - f * (i ? 112 : 74) * s, cy - 36 * s], hd: XY = [rest[0] + (to[0] - rest[0]) * k2, rest[1] + (to[1] - rest[1]) * k2];
        const slip = (p: XY) => paper(ask[i], [p[0] + f * 26 * s, p[1] - 4 * s], f * -0.06 + (ret && no ? f * 0.14 : 0), F && ret > 0.5 ? (no ? (F[i].why === 'revoked' ? 'NO MANDATE' : 'REFUSED') : 'PAID') : undefined, F ? land(Math.max(0, ret * 2 - 1)) : 0); const inPress = !i && won && ph(520, 530) >= 1 && ret < 0.5; if (k2 > 0.4 && !inPress) slip(hd); hands[i] = actor(x, X, FY, H, RUN[i], mix(WAIT, { ...PUSH, head: no && ret ? 0.16 : 0.06 }, no && ret ? 0.25 : k2), { face: f, t: now + i * 2, near: hd }).near; if (k2 <= 0.4 && !inPress) slip(hd); };
      x.save(); x.beginPath(); x.rect(-50, -50, map.w + 100, P([0, A.near as number])[1] + 50); x.clip(); man(0); man(1); x.restore();
      if (won && ph(520, 660) > 0 && ph(1950, 2000) < 1) paper(ask[0], [cx - 8 * s, cy - 37 * s], 0);
      { const y = cy - 133 * s + slam * 73 * s * (1 - ease(ph(1950, 2200))); cut(x, [[cx - 7 * s, cy - 136 * s], [cx + 7 * s, cy - 136 * s], [cx + 7 * s, y], [cx - 7 * s, y]], BRASS2); cut(x, [[cx - 50 * s, y], [cx + 50 * s, y - 1 * s], [cx + 46 * s, y + 24 * s], [cx - 46 * s, y + 25 * s]], BRASS); cut(x, [[cx - 46 * s, y + 18 * s], [cx + 46 * s, y + 17 * s], [cx + 46 * s, y + 24 * s], [cx - 46 * s, y + 25 * s]], BRASS2); }
      for (const [d, u] of [[-1, flap0], [1, flap]] as const) if (u > 0.01) { const X0 = cx + d * 50 * s, X1 = cx + d * 68 * s, y0 = cy - 134 * s, y1 = y0 + 118 * s * u; cut(x, [[X0, y0], [X1, y0], [X1, y1], [X0, y1]], OX); for (let i = 1; i < 4; i++) { const y = y0 + (y1 - y0) * i / 4; cut(x, [[X0, y], [X1, y], [X1, y + 1.6 * s], [X0, y + 1.6 * s]], '#D5DFCE', false); } }
      aim('clamp', [cx, cy + 3 * s]);
      // the teller's window closes too when the mandate is taken away; the letter comes off its hook
      { const q = A.shutter as number[], [a, b] = P([q[0], q[1]]), [e, f] = P([q[4], q[5]]); if (shut > 0.01) cut(x, [[a, b], [e, b], [e, b + (f - b) * shut], [a, b + (f - b) * shut]], '#1F4B55'); if (shut > 0.01) { const y1 = b + (f - b) * shut, z = (f - b) / 9; for (let y = y1 - z; y > b; y -= z) cut(x, [[a, y], [e, y], [e, y + 1.6 * s], [a, y + 1.6 * s]], '#13231C', false); cut(x, [[a, y1 - 5 * s], [e, y1 - 5 * s], [e, y1], [a, y1]], BRASS); if (shut > 0.9) { const m = b + (f - b) * 0.5, h = 13 * s; cut(x, [[a + (e - a) * 0.13, m - h], [e - (e - a) * 0.13, m - h], [e - (e - a) * 0.13, m + h], [a + (e - a) * 0.13, m + h]], PAPER); letter(x, 'CLOSED', (a + e) / 2, m + 1 * s, 19 * s, INK, (e - a) * 0.66); } }
        // the mandate's wax seal; when the mandate is taken away a stamp comes down over it
        const [sx, sy, sr] = A.seal as number[], [SX, SY] = P([sx, sy]), r = sr * k; aim('mandate', [SX, SY + r * 0.9]);
        if (shut < 1) { cut(x, Array.from({ length: 16 }, (_, i): XY => [SX + Math.cos(i / 16 * 6.283) * r * (i % 2 ? 1 : 0.94), SY + Math.sin(i / 16 * 6.283) * r * (i % 2 ? 0.96 : 1)]), OX); cut(x, Array.from({ length: 12 }, (_, i): XY => [SX + Math.cos(i / 12 * 6.283) * r * 0.66, SY + Math.sin(i / 12 * 6.283) * r * 0.66]), '#8F2B30'); letter(x, 'K', SX, SY, r * 0.9, PAPER); }
        if (shut > 0.01) { const w = r * 2.9, h = r * 1.02, z = 1.5 - 0.5 * shut; x.save(); x.globalAlpha *= Math.min(1, shut * 1.6); x.translate(SX, SY); x.rotate(-0.09); x.scale(z, z); cut(x, [[-w, -h], [w, -h * 1.04], [w * 0.99, h], [-w * 0.99, h * 1.03]], OX); cut(x, [[-w * 0.93, -h * 0.8], [w * 0.93, -h * 0.83], [w * 0.92, h * 0.8], [-w * 0.92, h * 0.82]], PAPER); letter(x, 'REVOKED', 0, h * 0.06, h * 1.16, OX, w * 1.72); x.restore(); } }
    });
    engine.poke('kavachpay'); // (its still picture, where nothing moves)
    return () => engine.setPainter('kavachpay', null);
  }, [at]);

  const f = fate, result = f && !(revoked && f[0].ok) ? (f[0].ok ? 'The first payment reserved its amount. The second exceeded the remaining allowance and was refused.' : 'Both payments were refused. Without a mandate, nothing can be reserved or paid.')
    : revoked ? f ? 'The mandate was revoked after the first payment. Every window is shut.' : 'The mandate is revoked. Every window is shut.' : `Two runners bring payments of Rs.\u00a0600 each. The mandate allows Rs.\u00a0${LIMIT.toLocaleString('en-IN')} in all.`;
  const rs = (v: number) => `Rs.\u00a0${v.toLocaleString('en-IN')}`, left = revoked ? 0 : LIMIT - (f ? spent(f) : 0);
  return (
    <Whole id="kavachpay" m={m} alt={c.alt} c={c as never}>
      <h2 id="kavachpay-h" className="room-name">{c.name}</h2>
      <p className="room-who">{c.who}</p>
      <p className="lede">{c.sentence}</p>
      <dl className="states kp-letter"><div className="state"><dt className="sr">Mandate</dt><dd>{revoked ? 'revoked' : 'in force'}</dd></div></dl>
      <div className="kp-revoke"><Board to="kavachpay:mandate" stop={!revoked} says={revoked ? 'The seal goes back on and the windows open.' : 'The mandate is stamped and every window shuts at once.'} onClick={mandate}>{revoked ? 'Put the mandate back' : 'Revoke the mandate'}</Board></div>
      <dl className="states kp-dial"><div className="state"><dt>Still allowed</dt><dd>{rs(left)}</dd></div></dl>
      <div className="kp-send"><Board to="kavachpay:clamp" via={1} says={revoked ? 'Without a mandate, both will be refused.' : fate ? 'The mandate is full again, and both push their slips in together.' : 'Both runners push their slips in at the same moment.'} onClick={pay}>{revoked ? 'Try both anyway' : fate ? 'Send both again' : 'Send both payments'}</Board></div>
      <div className="kp-receipt">
        <Says />
        <p className="result" role="status" aria-live="polite">{result}</p>
        <p className="stub kp-stub"><span className="sim">A simulation</span><a href="#kavachpay-how" data-how="">How it works</a></p>
      </div>
    </Whole>
  );
}
