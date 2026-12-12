'use client';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { engine, type Manifest, type Mapper } from '@/lib/engine';
import { createSim, LIMIT, RUNNER_LIMIT, type Mode } from '@/lib/kavachpay-sim';
import type { kavachpay as Content, KpState } from '@/content/kavachpay';
import { C, along, hash, slip, figure, crowd, dust, fan, flutter, springEase, SKIN, type Pt, type Anchor, type Figs } from '@/lib/sprites';
import { spring, step } from '@/lib/spring';
import { Room, Segmented } from './Room';
import type { CastKP } from '@/lib/cast-kp';

const BRASS = '#A9853F', TEAL = '#1F4B55', TICKER = '#175C39', CLOTH = ['#2B3A44', TEAL, '#5E4B2A'];
const MARK = { ALLOW: TICKER, STEP_UP: BRASS, DENY: C.ox } as const;

const quad = (a: number[]) => [0, 1, 2, 3].map((i) => [a[i * 2], a[i * 2 + 1]] as [number, number]);
const quadPath = (x: CanvasRenderingContext2D, q: [number, number][]) => { x.beginPath(); q.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); };
// a point at (u, v) inside a quad given as TL, TR, BR, BL
const bil = (q: [number, number][], u: number, v: number): [number, number] => [q[0][0] + (q[1][0] - q[0][0]) * u + (q[3][0] + (q[2][0] - q[3][0]) * u - q[0][0] - (q[1][0] - q[0][0]) * u) * v, q[0][1] + (q[1][1] - q[0][1]) * u + (q[3][1] + (q[2][1] - q[3][1]) * u - q[0][1] - (q[1][1] - q[0][1]) * u) * v];
const STYLE = 1.35; // people a third larger than life, as in the painting
/** The agent (who 0, in a jacket and hat) and its two runners (messenger boys), walking (phase) or waiting; a chit in hand when carrying one. */
const agent = (x: CanvasRenderingContext2D, figs: Figs, X: number, Y: number, h: number, who: number, t: number, phase?: number, face = 1, chit = false) =>
  figure(x, figs, who ? 'runner' : 'agent', X, Y, h, { kind: who ? 'boy' : 'jacket', pose: phase === undefined ? 'stand' : 'walk', phase, face, cloth: who ? '#D9C9A0' : C.paper, cloth2: CLOTH[who], skin: SKIN[who + 1], t, seed: who + 7, chit: chit ? C.paper : undefined });

/**
 * The room's controls as period controls on the hall's wall, left of the mandate (on a phone, on the floor under the queue), the same
 * state as the plates in the case file, so every ending can be tried from the first view: the limit check as two printed choices, a
 * stamp that sends a burst, and a brass lever that revokes the mandate. They step aside while a scene plays; the lamp reveals nothing
 * under them.
 */
function Controls({ words, mode, setMode, revoked, setRevoked, bursting, burst }: { words: typeof Content.switches; mode: Mode; setMode: (m: Mode) => void; revoked: boolean; setRevoked: (r: boolean) => void; bursting: boolean; burst: () => void }) {
  const [host, setHost] = useState<HTMLElement | null>(null), box = useRef<HTMLDivElement>(null);
  useEffect(() => { setHost(document.querySelector<HTMLElement>('[data-stage="kavachpay"] .cam')); }, []);
  useEffect(() => {
    if (!host) return; let raf = 0;
    const place = () => { raf = requestAnimationFrame(place); const b = box.current, s = engine.stages.find((x) => x.scene === 'kavachpay'); if (!b) return;
      const A = s?.loaded ? s.vr.anchors : undefined, md = A?.mandate as number[] | undefined; b.hidden = !s || !md; if (!s || !md) return;
      const W = b.offsetWidth, SW = s.rect.width, [ML, MT] = s.map.p([md[0], md[1]]);
      // above the queue's heads, so nobody in it is covered
      const heads = Math.min(...(A!.people as Anchor[]).filter((a) => a.role?.startsWith('queue.')).map((a) => s.map.p([a.x, a.y - a.h])[1]));
      let x = ML - W - 18, y = Math.min(MT, heads - b.offsetHeight - 14);
      if (x < 8) { const feet = (A!.people as Anchor[]).filter((a) => a.role?.startsWith('queue.')).map((a) => s.map.p([a.x, a.y])[1]); x = (SW - W) / 2; y = Math.max(...feet, MT) + 18; } // a phone
      b.style.transform = `translate(${Math.max(8, Math.min(SW - W - 8, x)).toFixed(1)}px, ${y.toFixed(1)}px)`; };
    place(); return () => cancelAnimationFrame(raf);
  }, [host]);
  if (!host) return null;
  return createPortal(<div ref={box} className="switches kp-switches" role="group" aria-label={words.group} hidden onPointerEnter={() => { engine.quiet = true; }} onPointerLeave={() => { engine.quiet = false; }}>
    <fieldset className="sw-pick"><legend>{words.check}</legend><div>
      {(['wall', 'naive'] as const).map((m) => <label key={m} className="sw-opt"><input type="radio" name="kp-check" checked={mode === m} onChange={() => setMode(m)} /><span>{words[m]}</span></label>)}
    </div></fieldset>
    <button type="button" className="sw-stamp" aria-disabled={bursting} data-stamped={bursting} onClick={burst}>{words.burst}</button>
    <button type="button" role="switch" aria-checked={revoked} className="sw-lever" onClick={() => setRevoked(!revoked)}><span className="sw-slot" aria-hidden="true"><i /></span>{words.revoked}</button>
  </div>, host);
}

export function KavachPayRoom({ m, c }: { m: Manifest; c: typeof Content }) {
  const [mode, setMode] = useState<Mode>('wall'), [revoked, setRevoked] = useState(false);
  const [view, setView] = useState<{ state: KpState; vault: string; cage: string; bursting: boolean }>({ state: 'steady', vault: 'calm', cage: 'cage', bursting: false });
  // warmed up before it is seen: chits already on the spike when the iris opens
  const sim = useRef((() => { const x = createSim(); x.advance(30); return x; })());
  // the cast (lib/cast-kp, its own chunk): the agent and runners queuing with their chits, fetched once the room is within half a screen,
  // never with the first load; from then on the queue brings the chits (the sim's own stream stops)
  const castR = useRef<CastKP | null>(null), [cast, setCast] = useState<CastKP | null>(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect();
      import('@/lib/cast-kp').then((x) => { sim.current.set({ auto: false }); castR.current = x.createCast({ sim: sim.current, copy: c.cast }); setCast(castR.current); Object.assign(window, { __cast: castR.current, __kpSim: sim.current }); }); }, { rootMargin: '50% 0px' });
    io.observe(document.getElementById('kavachpay')!); return () => io.disconnect();
  }, [c]);
  // one wall clock for the simulation, stepped by the painter (WebGL) and by the live-line timer (Still, reduced motion); a long gap is skipped
  const clock = useRef({ base: 0, last: 0 });
  const tick = () => { const k = clock.current, now = performance.now() / 1000; if (!k.last) k.base = now - sim.current.t; else if (now - k.last > 2) k.base += now - k.last; k.last = now; sim.current.advance(Math.max(sim.current.t, now - k.base)); };
  const restoredAt = useRef(-1e9);
  const first = useRef(true);
  useEffect(() => { sim.current.set({ mode }); if (!first.current) engine.push('kavachpay', 'dial', 0.12); }, [mode]);
  useEffect(() => { const s = sim.current; if (!revoked && s.view().revoked) restoredAt.current = s.t; s.set({ revoked }); if (!first.current) engine.push('kavachpay', 'window'); first.current = false; }, [revoked]);
  // the live line and the tags follow the simulation, on change only
  useEffect(() => {
    const id = setInterval(() => {
      tick(); const s = sim.current, v = s.view(), b = v.lastBurst, recent = (code: string) => v.receipts.some((r) => r.code === code && v.t - r.t < 3);
      // a burst is described by what it did: overdrawn, held at the limit, or refused outright because the limit was already used
      const burst: KpState | null = v.over ? 'burst-naive' : b && b.age < 6 ? (b.allowed === 0 ? 'burst-full' : 'burst-wall') : null;
      const state: KpState = v.revoked ? 'revoked' : v.t - restoredAt.current < 4 ? 'restored' : burst ?? (v.confirming ? 'stepup' : v.mode === 'naive' ? 'naive' : 'steady');
      const vault = v.over ? 'over' : recent('LIMIT_EXCEEDED') || state === 'burst-wall' || state === 'burst-full' ? 'refused' : 'calm', cage = v.revoked ? 'revoked' : v.confirming ? 'stepup' : 'cage';
      const bursting = !v.ready || (!!b && b.age < 1.5);
      setView((o) => (o.state === state && o.vault === vault && o.cage === cage && o.bursting === bursting ? o : { state, vault, cage, bursting }));
    }, 250);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    // events as motion: the needle on a loose spring (it overshoots and settles), the shutter dropping with a bounce, the bell swinging
    const ndl = spring(0, 90, 0.32), ev = { shut: -1e9, open: -1e9, was: false, bell: -1e9, ring: false, receipts: 0 };
    engine.setPainter('kavachpay', (sx, rx, map: Mapper, dt, A) => {
      const s = sim.current; tick(); const v = s.view(), k = map.k, P = (p: Pt) => map.p(p), Q = (a: number[]) => quad(a).map((p) => P(p) as [number, number]), now = performance.now() / 1000;
      if (v.revoked !== ev.was) { ev.was = v.revoked; if (v.revoked) ev.shut = now; else ev.open = now; }
      if (v.confirming && !ev.ring) ev.bell = now; ev.ring = v.confirming;
      // the hall alive: the fan, dust in the lamplight, a chit lifting on the receipt desk, the customers breathing, one crossing the floor
      if (A.fan) { const [fx, fy, fr] = A.fan as Pt, [FX, FY] = P([fx, fy]); fan(sx, FX, FY, fr * k, now); }
      (A.dust as Pt[] | undefined)?.forEach(([x, y, rx0, ry0], i) => { const [X, Y] = P([x, y]); dust(sx, X, Y, rx0 * k, ry0 * k, now + i * 7, 10, '#E8E2C4', 1.6 * k); });
      const cr = castR.current; cr?.begin(sx, A, P, k, dt, now);
      const room = (a: Anchor) => { if (a.role === 'bench.1') return { seat: false }; if (a.role === 'walk.c') { const u = (now * 0.04) % 1, dx = (u < 0.5 ? u * 4 - 1 : 3 - u * 4) * 90; return { dx, phase: now * 1.2, face: u < 0.5 ? 1 : -1 }; }
        if (a.role?.startsWith('queue.') && !cr) return { hide: true }; }; // (the queue comes with its cast; until then the painting's own stream walks)
      crowd(sx, A.people as Anchor[], P, k, now, (a, i) => { const o = room(a); return cr ? cr.each(a, i, o) : o; }, A.figures as Figs);
      const walk = A.walk as Pt[], onPath = (path: Pt[], p: number) => { const [x, y] = along(path, p), i = Math.min(path.length - 2, Math.floor(p * (path.length - 1))), t = p * (path.length - 1) - i, h = path[i][2] + (path[i + 1][2] - path[i][2]) * t; const [X, Y] = P([x, y]); return [X, Y, h * k] as const; };
      // surface: the agent (taller) and its runners bring chits to the window and go back
      v.people.forEach((g) => { const out = g.p <= 1, moving = g.p < 1 || (g.p > 1 && g.p < 2), [X, Y, h] = onPath(walk, out ? Math.min(1, g.p) : Math.max(0, 2 - g.p)); agent(sx, A.figures as Figs, X, Y, h * STYLE * (g.who ? 0.8 : 1), g.who, now, moving ? g.p * 9 : undefined, out ? 1 : -1, out && g.p < 1); });
      // a burst: both runners at the rope, chits arcing through the window together
      const burst = A.burst as Pt[], [wx, wy] = P(A.window as Pt);
      if (v.flying.length || (v.lastBurst && v.lastBurst.age < 1.5)) burst.forEach(([bx, by, bh], i) => { const [X, Y] = P([bx, by]); agent(sx, A.figures as Figs, X, Y, bh * k * STYLE * 0.8, i + 1, now); });
      v.flying.forEach((f, i) => { const [bx, by, bh] = burst[(f.who - 1) % 2], [X0, Y0] = P([bx, by - bh * 0.6]), p = Math.min(1, f.p), lift = 40 * k * (1 + (i % 3) * 0.4);
        const X = X0 + (wx - X0) * p, Y = Y0 + (wy - Y0) * p - Math.sin(p * Math.PI) * lift; slip(sx, X + hash(f.id) * 6 * k, Y, p * 6 + hash(f.id, 2), 4.5 * k, C.paper, C.ox); });
      // the dial: the needle follows what is paid, and passes into the red only when paying is not held first
      const [dx, dy, dr, A0, A1, AX] = A.dial as number[], [DX, DY] = P([dx, dy]), R = dr * k, ang = (u: number) => A0 + (A1 - A0) * u;
      ndl.target = Math.min(v.spent / LIMIT, 1 + (AX - A1) / (A1 - A0) + 0.06); step(ndl, dt);
      const na = ang(ndl.x); sx.strokeStyle = C.ink; sx.lineWidth = Math.max(1.5, R * 0.06); sx.lineCap = 'round'; sx.beginPath(); sx.moveTo(DX - Math.cos(na) * R * 0.15, DY - Math.sin(na) * R * 0.15); sx.lineTo(DX + Math.cos(na) * R * 0.74, DY + Math.sin(na) * R * 0.74); sx.stroke();
      sx.fillStyle = BRASS; sx.beginPath(); sx.arc(DX, DY, R * 0.09, 0, 7); sx.fill();
      // step-up: the bell lamp over the window, lit while a person confirms
      { const [bx, by, br] = A.bell as number[], [BX, BY] = P([bx, by]), r = br * k * 1.5, a = now - ev.bell, swing = v.confirming ? Math.sin(a * 11) * 0.5 * Math.exp(-a * 0.9) + Math.sin(a * 11) * 0.12 : 0;
        // the step-up bell over the window: it swings while a person is asked to confirm, and hangs still otherwise
        sx.save(); sx.translate(BX, BY - r); sx.rotate(swing); sx.fillStyle = v.confirming ? '#CDAE62' : BRASS; sx.beginPath(); sx.moveTo(-r * 0.25, r * 0.15); sx.quadraticCurveTo(-r * 0.3, r * 0.9, -r * 0.8, r * 1.2); sx.lineTo(r * 0.8, r * 1.2); sx.quadraticCurveTo(r * 0.3, r * 0.9, r * 0.25, r * 0.15); sx.closePath(); sx.fill();
        sx.fillStyle = C.ink; sx.beginPath(); sx.arc(Math.sin(swing) * -r * 0.3, r * 1.3, r * 0.18, 0, 7); sx.fill(); sx.restore(); }
      // revoked: the shutter comes down over the window, and the mandate is struck through
      const md = Q(A.mandate as number[]);
      // the shutter: slams down with a bounce on revocation, rolls up on restore
      const down = v.revoked ? springEase(Math.min(1, (now - ev.shut) / 0.7), 0.3) : 1 - Math.min(1, (now - ev.open) / 0.45);
      if (down > 0.01) { const full = Q(A.shutter as number[]), sh: [number, number][] = [full[0], full[1], bil(full, 1, Math.min(1.06, down)), bil(full, 0, Math.min(1.06, down))]; sx.fillStyle = C.ox; quadPath(sx, sh); sx.fill(); sx.strokeStyle = C.paper; sx.lineWidth = 2 * k; for (let i = 1; i < 4; i++) { if (i / 4 > down) break; const [a, b] = bil(sh, 0, i / 4 / down), [c2, d] = bil(sh, 1, i / 4 / down); sx.beginPath(); sx.moveTo(a, b); sx.lineTo(c2, d); sx.stroke(); } }
      if (v.revoked) {
        sx.strokeStyle = C.ox; sx.lineWidth = 6 * k; sx.lineCap = 'butt'; sx.beginPath(); sx.moveTo(...bil(md, 0.05, 0.9)); sx.lineTo(...bil(md, 0.95, 0.1)); sx.stroke(); }
      // the spike: every decision's receipt, newest on top, marked by its decision
      const [px, py, ph, pw] = A.spike as number[], [PX, PY] = P([px, py]), H = ph * k, W = pw * k, n = Math.min(v.receipts.length, Math.floor(H / (2.4 * k)));
      flutter(sx, PX + W * 2.2, PY - 1 * k, 12 * k, 8 * k, now, 3);
      const spiked = v.receipts.slice(-n);
      spiked.forEach((r, i) => { const age = v.t - r.t, drop = age < 0.35 ? (1 - age / 0.35) * 18 * k : 0, Y = PY - 2 * k - i * 2.4 * k - drop, a = (hash(r.id, 4) - 0.5) * 0.5;
        for (const [x, col, mark] of [[sx, C.paper, MARK[r.decision]], [rx, C.line, C.uv]] as const) { x.save(); x.translate(PX, Y); x.rotate(a); x.fillStyle = col; x.fillRect(-W, -1.2 * k, W * 2, 2.2 * k); x.fillStyle = mark; x.fillRect(W * 0.2, -1.2 * k, W * 0.6, 2.2 * k); x.restore(); } });
      // reveal, the strong room: the limit wall, one compartment for each tenth of the limit; paid fills, held is outlined; a spill past the wall
      const [vx, vy, vr] = A.vault as number[], [VX, VY] = P([vx, vy]), VR = vr * k, seg = (i: number, r0: number, r1: number) => { const a0 = -Math.PI / 2 + (i / 10) * Math.PI * 2 + 0.05, a1 = a0 + Math.PI * 2 / 10 - 0.1; rx.beginPath(); rx.arc(VX, VY, VR * r0, a0, a1); rx.arc(VX, VY, VR * r1, a1, a0, true); rx.closePath(); };
      for (let i = 0; i < LIMIT; i++) { if (i < Math.min(v.spent, LIMIT)) { seg(i, 0.52, 0.82); rx.fillStyle = C.uv; rx.fill(); } else if (i < v.spent + v.held) { seg(i, 0.52, 0.82); rx.strokeStyle = C.uv; rx.lineWidth = 2 * k; rx.stroke(); } }
      if (v.over && Math.sin(v.t * 8) > -0.4) for (let i = 0; i < v.spent - LIMIT; i++) { seg(i, 0.87, 0.99); rx.fillStyle = C.line; rx.fill(); rx.strokeStyle = C.xray; rx.lineWidth = 1.5 * k; rx.stroke(); }
      // reveal, the cage: paid and held arcs on the dial, held chits in the first tray, the last ones paid in the second
      rx.lineCap = 'butt'; rx.lineWidth = R * 0.16; rx.strokeStyle = C.uv; rx.beginPath(); rx.arc(DX, DY, R * 0.82, A0, ang(Math.min(v.spent / LIMIT, 1.2))); rx.stroke();
      if (v.held) { rx.setLineDash([3 * k, 3 * k]); rx.strokeStyle = C.line; rx.beginPath(); rx.arc(DX, DY, R * 0.82, ang(v.spent / LIMIT), ang((v.spent + v.held) / LIMIT)); rx.stroke(); rx.setLineDash([]); }
      const held = Q(A.held as number[]), paid = Q(A.paid as number[]);
      v.heldChits.forEach((h, i) => { const [X, Y] = bil(held, 0.15 + (i % 4) * 0.23, 0.35 + Math.floor(i / 4) * 0.3); slip(rx, X, Y, (hash(h.id) - 0.5) * 0.6, 5 * k, C.uv, C.xray); });
      v.paidChits.filter((h) => h.age < 4).forEach((h, i) => { const [X, Y] = bil(paid, 0.15 + (i % 4) * 0.23, 0.35 + (Math.floor(i / 4) % 2) * 0.3); slip(rx, X, Y, (hash(h.id) - 0.5) * 0.6, 5 * k, C.line, C.xray, 1 - h.age / 4); });
      // reveal, the mandate: each runner's limit filling inside the agent's; a revocation crosses out the grant and every runner's
      (A.subs as number[][]).forEach((b, i) => { const q = Q(b), u = Math.min(1, v.runners[i] / RUNNER_LIMIT); if (u > 0) { rx.globalAlpha = 0.55; rx.fillStyle = C.uv; quadPath(rx, [bil(q, 0, 1 - u), bil(q, 1, 1 - u), q[2], q[3]]); rx.fill(); rx.globalAlpha = 1; }
        if (v.revoked) { rx.strokeStyle = C.line; rx.lineWidth = 2 * k; rx.beginPath(); rx.moveTo(...q[0]); rx.lineTo(...q[2]); rx.moveTo(...q[1]); rx.lineTo(...q[3]); rx.stroke(); } });
      if (v.revoked) { rx.strokeStyle = C.line; rx.lineWidth = 3 * k; rx.beginPath(); rx.moveTo(...md[0]); rx.lineTo(...md[2]); rx.moveTo(...md[1]); rx.lineTo(...md[3]); rx.stroke(); }
    });
    return () => engine.setPainter('kavachpay', null);
  }, []);

  const burst = () => { if (view.bursting) return; sim.current.burst(); engine.push('kavachpay', 'window'); setView((o) => ({ ...o, bursting: true })); };
  const shows = (show: string) => show === 'any' || show === view.vault || show === view.cage;
  return (
    <Room id="kavachpay" m={m} alt={c.alt} c={c} live={c.live[view.state]} shows={shows} states={[['Mandate', revoked ? 'revoked' : 'in force']]} controls={<>
      <Controls words={c.switches} mode={mode} setMode={setMode} revoked={revoked} setRevoked={setRevoked} bursting={view.bursting} burst={burst} />{/* (portaled into the scene, by the mandate) */}
      {cast && <cast.UI />}{/* (portaled into the scene, over the queue) */}
      <Segmented label={c.controls.check} value={mode} onChange={setMode} options={c.modes} />
      {/* fires once: stamped while the chits are in the air and until the limit has room again */}
      <button className="plate once" aria-disabled={view.bursting} data-stamped={view.bursting} onClick={burst}>{c.controls.burst}</button>
      <button className="plate" onClick={() => setRevoked(!revoked)}>{revoked ? c.controls.restore : c.controls.revoke}</button>
    </>} />
  );
}
