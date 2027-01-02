'use client';
import { useEffect, useRef, useState } from 'react';
import { engine, type Manifest, type Mapper } from '@/lib/engine';
import { LIMIT, send, spent, STEP, type Fate } from '@/lib/kavachpay-clamp';
import type { kavachpay as Content } from '@/content/kavachpay';
import { dust, fan, type Pt, figure, type Figs } from '@/lib/sprites';
import { cut, ease, land, letter, part, type XY } from '@/lib/actor';
import { folk, stand, withPeople } from '@/lib/person';
import { spring, step } from '@/lib/spring';
import { Board, Says } from './Board';
import { beat, useBeats, Whole } from './Room';

const PAPER = '#E9ECE0', GREEN = '#175C39', OX = '#7B1F24', BRASS = '#A9853F', INK = '#13231C', BRASS2 = '#7A5E28';
// (image px) the two runners' feet and height; the clamp's middle on the counter; the ten notes along the counter's front: x0, y, step, height
// (they stand behind the near counter: nothing of them is drawn below its edge, anchors.near)
const AT = { desktop: { x: [580, 1080], y: 786, h: 416, clamp: [830, 574], notes: [692, 591, 27.8, 32], hold: 0.66, s: 1.18 }, phone: { x: [58, 332], y: 654, h: 262, clamp: [195, 463], notes: [115, 485, 16.2, 23], hold: 0.76, s: 0.62 } };

export function KavachPayRoom({ m, c }: { m: Manifest; c: typeof Content & { name: string; who: string } }) {
  const [revoked, setRevoked] = useState(false), [fate, setFate] = useState<Fate[] | null>(null), at = useBeats(), live = useRef({ revoked, fate });
  const pay = () => { const f = send(revoked); live.current = { revoked, fate: f }; beat(at, 'send'); setFate(f); engine.poke('kavachpay'); };
  const mandate = () => { const r = !revoked; live.current = { revoked: r, fate: r ? fate : null }; beat(at, r ? 'revoke' : 'restore'); setRevoked(r); if (!r) setFate(null); engine.poke('kavachpay'); };
  useEffect(() => {
    const ndl = spring(0, 90, 0.4); 
    return withPeople('kavachpay', () => { const who = folk('kavachpay')!; engine.setPainter('kavachpay', (x, map: Mapper, dt, A, now) => {
      const { revoked: off, fate: F } = live.current, k = map.k, P = (p: Pt) => map.p(p) as XY, G = map.w < map.h ? AT.phone : AT.desktop, s = G.s * k, T = F ? at.send : undefined, ph = (a: number, b: number) => part(now, T, a, b), aim = (n: string, p: XY) => engine.aims.set(`kavachpay:${n}`, p);
      if (A.fan) { const [fx, fy, fr] = A.fan as Pt, [FX, FY] = P([fx, fy]); fan(x, FX, FY, fr * k, now); }
      (A.dust as Pt[] | undefined)?.forEach(([a, b, rx0, ry0], i) => { const [X, Y] = P([a, b]); dust(x, X, Y, rx0 * k, ry0 * k, now + i * 7, 10, '#E8E2C4', 1.6 * k); });
      // two who wait behind: she looks up when the press falls
      (A.people as { role?: string; x: number; y: number; h: number }[]).forEach((a) => { const q = a.role === 'bench.0' ? who.lady : a.role === 'peon' ? who.peon : null; if (q) { const [X, Y] = P([a.x, a.y]), figs = A.figures as Figs; if (figs?.[a.role!]) figure(x, figs, a.role, X, Y, a.h * k); else stand(x, q, F && ph(300, 320) >= 1 && ph(3000, 3100) < 1 ? 'up' : 'a', X, Y, a.h * k, { face: a.role === 'peon' ? -1 : 1 }); } });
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
      const edge = P([0, A.near as number])[1] - 3 * s; // (a slip is always whole: it never goes below the near counter's edge)
      const paper = (f: Fate, p: XY, a: number, stamp?: string, big = 0) => { const w = 82 * s * (1 + big * 0.42), h = 40 * s * (1 + big * 0.95); x.save(); x.translate(p[0], Math.min(p[1], edge - h / 2 - Math.abs(Math.sin(a)) * w / 2 - 1 * s)); x.rotate(a); cut(x, [[-w / 2, -h / 2], [w / 2, -h / 2 - 1 * s], [w / 2, h / 2], [-w / 2, h / 2 + 1 * s]], PAPER); letter(x, `Rs. ${f.amount}`, 0, stamp ? -h * 0.24 : 0, stamp ? 25 * s : 22 * s, INK, w * 0.88); if (stamp) { cut(x, [[-w * 0.47, h * 0.0], [w * 0.47, -h * 0.01], [w * 0.47, h * 0.47], [-w * 0.47, h * 0.47]], stamp === 'PAID' ? GREEN : OX); letter(x, stamp, 0, h * 0.24, 24 * s, PAPER, w * 0.86); } x.restore(); };
      // the teller, both hands on his side of the press: he looks at whoever pushes, down at the slip he holds, then at the one he refuses
      { const [tx, ty, th] = A.teller as number[], [X, Y] = P([tx, ty]), a = ph(150, 400), b = ph(700, 900), c = ph(1400, 1700); const lk = F ? (won ? -a * (1 - b) * 0.6 + b * (1 - c * 0.5) : 0) : Math.sin(now * 0.5) * 0.7, nd = F ? a * (1 - b) + (won ? b * (1 - c) * 0.3 : 0) : 0, h2 = th * k / 0.415; x.save(); x.beginPath(); x.rect(X - h2, Y - h2, 2 * h2, h2); x.clip(); stand(x, who.teller, (nd > 0.5 ? 'd' : '') + (lk < -0.35 ? 'l' : lk > 0.35 ? 'r' : '') || 'c', X, Y + h2 * 0.585, h2, { shadow: false }); x.restore(); }
      // (the press: a plinth, two pillars and a crossbar; its heavy head comes down on the first slip)
      cut(x, [[cx - 78 * s, cy + 3 * s], [cx + 78 * s, cy + 2 * s], [cx + 72 * s, cy - 17 * s], [cx - 72 * s, cy - 16 * s]], BRASS2); for (const d of [-1, 1]) cut(x, [[cx + d * 58 * s - 6 * s, cy - 15 * s], [cx + d * 58 * s + 6 * s, cy - 15 * s], [cx + d * 58 * s + 5 * s, cy - 138 * s], [cx + d * 58 * s - 5 * s, cy - 138 * s]], BRASS2);
      cut(x, [[cx - 76 * s, cy - 134 * s], [cx + 76 * s, cy - 136 * s], [cx + 70 * s, cy - 156 * s], [cx - 70 * s, cy - 155 * s]], BRASS); cut(x, Array.from({ length: 14 }, (_, i): XY => [cx + Math.cos(i / 14 * 6.283) * 9 * s, cy - 145 * s + Math.sin(i / 14 * 6.283) * 9 * s]), OX); /* (its red boss sits on the bar, clear of the sign above) */
      // the runners: both push their slip in at the same instant
      const H = G.h * k, FY = P([0, G.y])[1], hands: XY[] = [];
      const ask: Fate[] = F ?? [{ amount: 600, ok: false }, { amount: 600, ok: false }];
      // (first both look up at the limit's dial, then they push; the refused one draws back and reads his slip; the paid one stands easy)
      const drawn = (i: number) => F ? (!F[i].ok ? ph(i && won ? 1000 : 700, i && won ? 1400 : 1100) : ph(2000, 2400)) : 0;
      const man = (i: number) => { const f = i ? -1 : 1, X = P([G.x[i], 0])[0], no = !!F && !F[i].ok, back = drawn(i), u = ph(0, 520), q = !F ? 'wait' : back > 0 ? (no ? ['push', 'b1', 'b2', 'back'] : ['push', 'p3', 'p1', 'wait'])[Math.min(3, Math.floor(back * 4))] : ['look', 'look', 'p1', 'p2', 'p3', 'p4', 'push'][Math.min(6, Math.floor(u * 7))];
        const inPress = !i && won && ph(520, 530) >= 1 && back < 0.5, shown = F && back > 0.5;
        hands[i] = stand(x, i ? who.runb : who.runa, q, X, FY, H, { face: f, hold: ({ near }) => { if (!inPress) paper(ask[i], [near[0] + f * (shown ? 50 : 37) * s, near[1] - 5 * s], f * -0.06 + (back && no ? f * 0.14 : 0), shown ? (no ? (F![i].why === 'revoked' ? 'NO MANDATE' : 'REFUSED') : 'PAID') : undefined, F ? land(Math.max(0, back * 2 - 1)) : 0); } }).near; };
      const men = (out: boolean) => { x.save(); x.beginPath(); x.rect(-50, -50, map.w + 100, P([0, A.near as number])[1] + 50); x.clip(); for (const i of [0, 1]) if (drawn(i) > 0.5 === out) man(i); x.restore(); };
      men(false);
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
      men(true); // (a slip that is out of the press again is in front of its flaps and of the shutter)
    });
    engine.poke('kavachpay'); /* (its still picture, where nothing moves) */ }, () => engine.setPainter('kavachpay', null));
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
      <div className="kp-send"><Board event to="kavachpay:clamp" via={1} says={revoked ? 'Without a mandate, both will be refused.' : fate ? 'The mandate is full again, and both push their slips in together.' : 'Both runners push their slips in at the same moment.'} onClick={pay}>{revoked ? 'Try both anyway' : fate ? 'Send both again' : 'Send both payments'}</Board></div>
      <div className="kp-receipt">
        <Says />
        <p className="result" role="status" aria-live="polite">{result}</p>
        <p className="stub"><span className="sim">A simulation</span><a href="#kavachpay-how" data-how="">How it works</a></p>
      </div>
    </Whole>
  );
}
