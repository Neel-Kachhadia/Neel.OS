'use client';
import { useEffect, useRef, useState } from 'react';
import { engine, type Manifest, type Mapper } from '@/lib/engine';
import { stall, type Plan } from '@/lib/artc-stall';
import type { artc as Artc, artcSimInput as ArtcInput } from '@/content/artc';
import { C, along, crowd, birds, hash, slip, SKIN, type Pt, type Anchor, type Figs } from '@/lib/sprites';
import { actor, cut, ease, land, letter, mix, part, type Dress, type Pose, type XY, run as sprint } from '@/lib/actor';
import { Board, Choice } from './Board';
import { beat, Room, useBeats } from './Room';

const OX = '#7B1F24', PAPER = '#E9ECE0', WOOD = '#5A3A22';
const BOY: Dress = { skin: SKIN[1], coat: '#D8CBA0', legs: '#5A4A2A', shorts: true, hem: 0.47, sleeve: 0.5, hat: 'cap', hatCol: '#7B1F24', bag: '#8A5A2C', belt: '#3A2A1F', shoe: '#3A2A1F' };
// (image px) the runner's height, where he stands at A2 and at A3, the slate that counts the wait, the pad of copies
const AT = { desktop: { h: 214, y: 838, a2: 962, a3: 1212, slate: [1112, 842, 92, 112], w: 1 }, phone: { h: 118, y: 606, a2: 122, a3: 300, slate: [196, 606, 52, 66], w: 0.55 } };
/** At the counter he leans in from the hips, one arm on it (SOURCES.md 6). */
const LEAN: Pose = { lean: 0.3, hip: [-0.03, 0.5], far: [0.2, 0.62], footN: [-0.12, 0], footF: [0.05, 0], head: 0.08, gripN: 0.6 };
const IDLE: Pose = { near: [0.17, 0.6], far: [0.12, 0.56], gripN: 1 };

/** content arrives as props, resolved on the server (content/evidence.json stays off the client) */
export function ArtcRoom({ m, c, input }: { m: Manifest; c: typeof Artc; input: typeof ArtcInput }) {
  const [plan, setPlan] = useState<Plan>('copy'), [ran, setRan] = useState<Plan | null>(null), at = useBeats(), live = useRef<{ plan: Plan; ran: Plan | null }>({ plan, ran });
  const choose = (p: Plan) => { live.current = { plan: p, ran: null }; setPlan(p); setRan(null); engine.poke('artc'); };
  const go = () => { live.current = { plan, ran: plan }; beat(at, 'stall'); setRan(plan); engine.poke('artc'); };
  useEffect(() => {
    engine.look('artc', [62, 372, 328, 262], [890, 470, 552, 380]);
    engine.setPainter('artc', (x, map: Mapper, _dt, A, now) => {
      const k = map.k, P = (p: Pt) => map.p(p) as XY, port = map.w < map.h, G = port ? AT.phone : AT.desktop, { ran: R } = live.current, T = R ? at.stall : undefined, copy = R === 'copy', out = R ? stall(R, input) : null, s = G.w * k;
      const ph = (a: number, b: number) => part(now, T, a, b), aim = (n: string, p: XY) => engine.aims.set(`artc:${n}`, p);
      crowd(x, A.people as Anchor[], P, k, now, (a) => (a.role === 'boy' || a.role?.startsWith('queue.') && +a.role.slice(6) > 2 ? { hide: true } : a.role === 'walk.a1' ? { dx: Math.sin(now * 0.22) * 60, face: Math.cos(now * 0.22) > 0 ? 1 : -1, phase: now * 1.15 } : a.role === 'clerk.A2' && T !== undefined && ph(300, 500) >= 1 && !(R === 'wait' && ph(3200, 3400) >= 1) ? { pose: 'buried' as const } : undefined), A.figures as Figs);
      for (let i = 0; i < 5; i++) { const [a, b, r] = along((A.wires as Pt[][])[i % 4].map((p) => P(p)), (now * 0.16 + i * 0.21) % 1); slip(x, a, b, r, 5 * k, C.paper, C.ox); }
      birds(x, now, map.w, map.h * 0.05, map.h * 0.22, k);
      const sill = (i: number) => { const [a, b, w] = A[`sill.A${i}`] as Pt, [X, Y] = P([a, b]); return [X, Y, w * k] as const; }, [X2, Y2, W2] = sill(2), [X3, Y3, W3] = sill(3);
      // A2's shutter: sticks halfway, the clerk still behind it; without a copy it is freed at last
      const jam = land(ph(220, 500)) * (R === 'wait' ? 1 - land(ph(3000, 3300)) : 1), top = Y2 - W2 * 0.42, drop = W2 * (0.05 + 0.26 * jam), sw = W2 * 1.06, tilt = jam * W2 * 0.035 * (ph(220, 700) < 1 ? 1 + Math.sin(now * 40) * 0.25 : 1);
      cut(x, [[X2 - sw / 2, top], [X2 + sw / 2, top], [X2 + sw / 2, top + drop + tilt], [X2 - sw / 2, top + drop - tilt]], '#1F4B55'); for (let i = 1; i < 6; i++) { const y = top + drop * i / 6; if (drop > 8 * k) cut(x, [[X2 - sw / 2, y], [X2 + sw / 2, y + tilt * i / 6], [X2 + sw / 2, y + tilt * i / 6 + 1.6 * k], [X2 - sw / 2, y + 1.6 * k]], '#13231C', false); }
      // the first telegram, caught under it: half in, half out, for as long as A2 is stuck
      if (R && ph(300, 420) > 0 && jam > 0.4) { const w = 74 * s, h = 48 * s, a = X2 - sw * 0.2, b = top + drop - tilt * 0.4 + h * 0.52 * ph(300, 420); x.save(); x.translate(a, b); x.rotate(-0.07); cut(x, [[-w / 2, -h * 0.6], [w / 2, -h * 0.62], [w / 2, h * 0.44], [-w / 2, h * 0.46]], PAPER); letter(x, '4,812', 0, h * 0.1, h * 0.44, OX, w * 0.86); x.restore(); }
      cut(x, [[X2 - sw / 2 - 2 * k, top + drop - tilt], [X2 + sw / 2 + 2 * k, top + drop + tilt], [X2 + sw / 2 + 2 * k, top + drop + tilt + 5 * k], [X2 - sw / 2 - 2 * k, top + drop - tilt + 5 * k]], '#A9853F');
      // the answer is in: STOP comes down across A2, so nobody answers the same telegram twice
      if (copy) { const u = land(ph(1650, 1900)); if (u > 0) { const w = sw * 0.66, h = W2 * 0.21, y = top - h * 1.1 + h * 1.35 * u; x.save(); x.beginPath(); x.rect(X2 - sw / 2, top - 1 * k, sw, W2); x.clip(); cut(x, [[X2 - w / 2, y], [X2 + w / 2, y - 2 * k], [X2 + w / 2, y + h], [X2 - w / 2, y + h + 1 * k]], '#D5DFCE'); cut(x, [[X2 - w / 2 + 2.5 * k, y + 2.5 * k], [X2 + w / 2 - 2.5 * k, y + 1 * k], [X2 + w / 2 - 2.5 * k, y + h - 2.5 * k], [X2 - w / 2 + 2.5 * k, y + h - 1.5 * k]], OX); letter(x, 'STOP', X2, y + h * 0.54, h * 0.66, '#D5DFCE', w * 0.8); x.restore(); } }
      aim('shutter', [X2, top + drop]);
      // the slate on the pavement: a chalk mark for every healthy answer's worth of waiting
      { const [a, b, w, h] = G.slate, [X, Y] = P([a, b]), w2 = w * k / 2, H = h * k, n = out ? Math.floor(out.marks * part(now, T, 500, copy ? 1650 : 3300) + 1e-6) : 0;
        cut(x, [[X - w2, Y], [X - w2 * 0.86, Y - H], [X + w2 * 0.86, Y - H - 2 * k], [X + w2, Y]], WOOD); cut(x, [[X - w2 * 0.88, Y - H * 0.12], [X - w2 * 0.76, Y - H * 0.94], [X + w2 * 0.76, Y - H * 0.95], [X + w2 * 0.88, Y - H * 0.12]], '#13231C');
        letter(x, 'WAIT', X, Y - H * 0.8, 21 * s, '#E3EADC'); x.strokeStyle = '#E3EADC'; x.lineWidth = 2.8 * s; x.lineCap = 'round'; const cw = w2 * 0.26; for (let i = 0; i < n; i++) { const g = Math.floor(i / 5), c5 = i % 5, x0 = X - w2 * 0.62 + (g % 2) * w2 * 0.68, y0 = Y - H * 0.64 + Math.floor(g / 2) * H * 0.26, hh = H * 0.19; x.beginPath(); if (c5 < 4) { x.moveTo(x0 + c5 * cw * 0.5, y0); x.lineTo(x0 + c5 * cw * 0.5 + (hash(i) - 0.5) * 2 * k, y0 + hh); } else { x.moveTo(x0 - cw * 0.3, y0 + hh * 0.8); x.lineTo(x0 + cw * 1.85, y0 + hh * 0.2); } x.stroke(); } }
      // the runner: the telegram under his hand at A2; with a copy he tears it off, runs it to A3, holds up the answer
      const H = G.h * k, [, FY] = P([0, G.y]), XA = P([G.a2, 0])[0], XB = P([G.a3, 0])[0], run = copy ? ease(ph(640, 1100)) : 0, X = XA + (XB - XA) * run, moving = copy && ph(640, 1100) > 0 && ph(640, 1100) < 1, wait = R === 'wait' && ph(500, 3000) > 0 && ph(3000, 3300) < 1, got = copy ? ph(1250, 1450) : R === 'wait' ? ph(3250, 3450) : 0;
      let pose: Pose = moving ? { ...sprint((X - XA) / H + 0.05), lean: 0.24, near: [0.3, 0.68], gripN: 1 } : wait ? { ...IDLE, footN: [-0.045, 0], footF: [0.09, Math.max(0, Math.sin(now * 9)) * 0.03], head: -0.12, near: [0.06, 0.55] } : !R ? LEAN : copy ? mix(LEAN, IDLE, ease(ph(300, 640))) : IDLE;
      if (got > 0) pose = mix(pose, { ...IDLE, near: [0.24, 0.9], far: [0.1, 0.5] }, ease(got)); const face = copy && ph(1450, 1650) >= 1 ? -1 : 1;
      let pad: XY = [X, FY - H * 0.6]; const reach: XY | undefined = !R ? [XA + H * 0.2, FY - H * 0.62] : copy && ph(1100, 1250) > 0 && got < 1 ? [X + (X3 - X) * 0.55, FY - H * 0.78] : undefined;
      const hands = actor(x, X, FY, H, BOY, pose, { face, t: now, near: got > 0 ? undefined : reach, behind: ({ far }) => {
        { const [a, b] = far, w = H * 0.17, h = H * 0.12; pad = [a + face * w * 0.2, b - h * 0.6]; cut(x, [[a - w * 0.3, b - h], [a + w * 0.7, b - h * 1.05], [a + w * 0.72, b], [a - w * 0.28, b + h * 0.05]], PAPER); cut(x, [[a - w * 0.3, b - h], [a + w * 0.7, b - h * 1.05], [a + w * 0.7, b - h * 0.8], [a - w * 0.3, b - h * 0.76]], '#A9853F'); } } });
      aim('pad', pad);
      if (moving || got > 0 || (copy && ph(500, 640) > 0 && got <= 0)) { const [a, b] = hands.near, up = got > 0, w = H * (up ? 0.29 : 0.24), h = H * (up ? 0.17 : 0.155); cut(x, [[a - w * 0.5, b - h], [a + w * 0.5, b - h * 1.1], [a + w * 0.52, b], [a - w * 0.48, b + h * 0.06]], up ? '#D9E8D3' : PAPER); letter(x, up ? 'ANSWER' : '4,812', a, b - h * 0.5, h * 0.58, up ? '#175C39' : OX, w * 0.86); }
      // the late answer from A2: nobody needs it, it goes into the bin by the counter
      if (copy) { const late = ph(1900, 2300); if (late > 0) { const X0 = X2, Y0 = Y2 - 6 * k, X1 = X2 - W2 * 0.42, Y1 = Y2 + W2 * 0.3; slip(x, X0 + (X1 - X0) * late, Y0 + (Y1 - Y0) * late - Math.sin(late * Math.PI) * 26 * k, late * 5, 8 * s, PAPER, OX, 1 - Math.max(0, late - 0.85) * 5); } cut(x, [[X3 - W3 * 0.3, Y3 - 6 * k], [X3 + W3 * 0.3, Y3 - 6 * k], [X3 + W3 * 0.3, Y3 - 6 * k], [X3 - W3 * 0.3, Y3 - 6 * k]], '#A9853F'); }
    });
    engine.poke('artc'); // (its still picture, where nothing moves)
    return () => engine.setPainter('artc', null);
  }, [at, input]);

  const result = ran === 'copy' ? 'A3 answered first. A2 was asked to stop. Only one reply went out.' : ran === 'wait' ? 'Nobody else was asked. The customer waited until A2 came unstuck.' : plan === 'copy' ? 'If A2 is slow, the boy will take a copy to A3.' : 'If A2 is slow, the customer simply waits.';
  return (
    <Room id="artc" m={m} alt={c.alt} c={c as never} result={result} state={[['Counter A2', ran ? 'stalled' : 'working'], ['Answered by', ran ? stall(ran, input).by : 'nobody yet']]} controls={<>
      <Choice label="When a counter is slow" value={plan} onChange={choose} options={[{ v: 'copy', name: 'Send a backup', to: 'artc:pad', says: 'After a short wait, a copy goes to another counter.' }, { v: 'wait', name: 'Just wait', to: 'artc:pad', says: 'No copy. The customer waits for A2.' }]} />
      <Board to="artc:shutter" says="The shutter sticks and A2 stops answering." onClick={go}>Stall counter A2</Board>
    </>} />
  );
}
