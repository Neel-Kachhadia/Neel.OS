'use client';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { engine, type Manifest, type Mapper } from '@/lib/engine';
import { createSim } from '@/lib/artc-sim';
import type { artc as Artc, artcSimInput as ArtcInput } from '@/content/artc';
import { Room } from './Room';
import { C, along, hash, slip, crowd, birds, squash, springEase, type Pt, type Anchor, type Figs, type Who } from '@/lib/sprites';
import { spring, step } from '@/lib/spring';
import type { CastARTC } from '@/lib/cast-artc';

const WARM = '#CDAE62';

/** A counter's window light: a pendant bulb and the warm glass around the clerk, at `level` (0 off .. 1 on). Flat inks. */
function windowLight(x: CanvasRenderingContext2D, X: number, Y: number, w: number, level: number) {
  if (level <= 0) return;
  x.globalAlpha = 0.26 * level; x.fillStyle = WARM; x.fillRect(X - w * 0.46, Y - w * 0.37, w * 0.92, w * 0.37);
  x.globalAlpha = level; x.strokeStyle = C.ink; x.lineWidth = Math.max(1, w * 0.008); x.beginPath(); x.moveTo(X, Y - w * 0.37); x.lineTo(X, Y - w * 0.3); x.stroke();
  x.fillStyle = '#F0DC98'; x.beginPath(); x.arc(X, Y - w * 0.285, w * 0.022, 0, 7); x.fill(); x.globalAlpha = 1;
}
/** A light going out (on = false) or coming on, over 300 ms: it stutters, then holds. */
const flicker = (now: number, t0: number, on: boolean) => { const a = (now - t0) / 0.3; if (a >= 1) return on ? 1 : 0; const lit = hash(Math.floor(a * 14), 7) > (on ? 1 - a : a); return lit ? 1 : 0.12; };

/**
 * The room's two switches as period controls on the exchange's wall, by the counters (the same state as the plates in the case file),
 * so all three endings can be tried from the first view: a brass lever thrown down stalls A2; a tick on the card sends carbon copies.
 * On the camera's front layer, where the painting puts the wall between A1 and A2 (on a phone, whose camera frames A2 and A3, above
 * the awnings between them). They step aside while a scene plays (lib/cast: the stage's data-cast). The lamp reveals nothing under them.
 */
function Switches({ words, stalled, copies, onStall, onCopies }: { words: typeof Artc.switches; stalled: boolean; copies: boolean; onStall: () => void; onCopies: () => void }) {
  const [host, setHost] = useState<HTMLElement | null>(null), box = useRef<HTMLDivElement>(null);
  useEffect(() => { setHost(document.querySelector<HTMLElement>('[data-stage="artc"] .cam')); }, []);
  useEffect(() => {
    if (!host) return; let raf = 0;
    const place = () => { raf = requestAnimationFrame(place); const b = box.current, s = engine.stages.find((x) => x.scene === 'artc'); if (!b) return;
      const A = s?.loaded ? s.vr.anchors : undefined, a1 = A?.['sill.A1'] as number[] | undefined, a2 = A?.['sill.A2'] as number[] | undefined, a3 = A?.['sill.A3'] as number[] | undefined;
      b.hidden = !a1 || !a2 || !a3; if (!s || !a1 || !a2 || !a3) return;
      const [X1] = s.map.p([a1[0] + a1[2] / 2, a1[1]]), [X2, Y2] = s.map.p([a2[0] - a2[2] / 2, a2[1]]), W = b.offsetWidth, H = b.offsetHeight;
      let x: number, y: number;
      if (X1 - 8 > 0 && X2 - X1 > W * 0.7) { x = (X1 + X2) / 2 - W / 2; y = Y2 - H * 0.62; } // on the wall between A1 and A2, at the counters' height
      else { const [X3] = s.map.p([a3[0] - a3[2] / 2, a3[1]]), [X2r, Yt] = s.map.p([a2[0] + a2[2] / 2, a2[1] - a2[2] * 0.95]); x = (X2r + X3) / 2 - W / 2; y = Yt - H; }
      x = Math.max(8, Math.min(s.rect.width - W - 8, x)); b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; };
    place(); return () => cancelAnimationFrame(raf);
  }, [host]);
  if (!host) return null;
  return createPortal(<div ref={box} className="switches" role="group" aria-label={words.group} hidden onPointerEnter={() => { engine.quiet = true; }} onPointerLeave={() => { engine.quiet = false; }}>
    <button type="button" role="switch" aria-checked={stalled} className="sw-lever" onClick={onStall}><span className="sw-slot" aria-hidden="true"><i /></span>{words.stall}</button>
    <label className="sw-tick"><input type="checkbox" checked={copies} onChange={onCopies} /><span className="sw-box" aria-hidden="true" />{words.copies}</label>
  </div>, host);
}

/** content arrives as props, resolved on the server (content/evidence.json stays off the client) */
export function ArtcRoom({ m, c: artc, input: artcSimInput }: { m: Manifest; c: typeof Artc; input: typeof ArtcInput }) {
  const [stalled, setStalled] = useState(true), [copies, setCopies] = useState(true);
  const sim = useRef((() => { const x = createSim(artcSimInput); x.advance(12); return x; })()); // already busy when the iris opens
  // what the painter needs to stage each change as an event: when it happened
  const ev = useRef({ stalled: true, tStall: -10, copies: true, tCopies: -10 });
  // the cast (lib/cast-artc, its own chunk): the people in A2's queue a visitor can call on and the street's extras, fetched once the
  // room is on screen (it is the first room: with any margin it would come with the first load)
  const castR = useRef<CastARTC | null>(null), [cast, setCast] = useState<CastARTC | null>(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect();
      import('@/lib/cast-artc').then((x) => { castR.current = x.createCast({ sim: sim.current, copy: artc.cast }); setCast(castR.current); (window as unknown as { __cast?: unknown }).__cast = castR.current; }); }, { rootMargin: '0px 0px -10% 0px' }); // (an edge touching counts as intersecting: the section starts at the first screen's foot)
    io.observe(document.getElementById('artc')!); return () => io.disconnect();
  }, [artc]);
  useEffect(() => {
    sim.current.set({ stalled, hedging: copies }); const e = ev.current, now = performance.now() / 1000;
    if (stalled !== e.stalled) { Object.assign(e, { stalled, tStall: now }); engine.push('artc', 'sill.A2'); }
    if (copies !== e.copies) { Object.assign(e, { copies, tCopies: now }); engine.push('artc', copies ? 'sill.A3' : 'pile', 0.12); }
  }, [stalled, copies]);
  useEffect(() => {
    const queue = Array.from({ length: 8 }, () => spring(1, 40, 0.8));
    engine.setPainter('artc', (sx, rx, map: Mapper, dt, A) => {
      const s = sim.current; s.advance(s.t + dt); const v = s.view(), k = map.k, P = (p: Pt) => map.p(p), now = performance.now() / 1000, e = ev.current;
      const at = (path: Pt[], p: number) => { const [x, y, a] = along(path, Math.min(1, p)); let [X, Y] = P([x, y]); if (p > 1) { const n = path.length, d = Math.hypot(path[n - 1][0] - path[n - 2][0], path[n - 1][1] - path[n - 2][1]); X += Math.cos(a) * (p - 1) * d * k; Y += Math.sin(a) * (p - 1) * d * k; } return [X, Y, a] as const; };
      const sill = (c: number) => A[`sill.A${c + 1}`] as Pt;
      // the window lights: A2's flickers out over 300 ms when it stalls, and back on when it recovers; A3 brightens as a copy lands
      for (let c = 0; c < 3; c++) { const [x, y, w] = sill(c), [X, Y] = P([x, y]), landed = c === 2 && v.done.some((d) => d.copy && d.age < 0.4) ? 0.5 : 0;
        windowLight(sx, X, Y - 4 * k, w * k, (c === 1 ? flicker(now, e.tStall, !e.stalled) : 1) + landed); }
      // people: clerks breathing at their windows; the queue at A2 grows with its pile (people walk in, or drift away when it clears)
      const want = !e.stalled ? 1 : Math.max(3, Math.min(6, 2 + Math.round(v.queues[1] / 2)));
      queue.forEach((q, i) => { q.target = i < want ? 1 : 0; step(q, dt); });
      const cr = castR.current; cr?.begin(sx, A, P, k, dt, now);
      crowd(sx, A.people as Anchor[], P, k, now, (a, i) => { const o = room(a, i); return cr ? cr.each(a, i, o) : o; }, A.figures as Figs);
      cr?.front(sx);
      function room(a: Anchor, i: number): (Partial<Who> & { dx?: number; alpha?: number; hide?: boolean }) | undefined {
        if (a.role === 'clerk.A2' && e.stalled) return { pose: 'buried' as const }; // at A2 the clerk is snowed under
        if (a.role === 'boy') return { pose: 'stand' };
        if (a.role === 'walk.a1') { const u = now * 0.22; return { dx: Math.sin(u) * 60, face: Math.cos(u) > 0 ? 1 : -1, phase: now * 1.15 }; }
        if (a.role?.startsWith('queue.')) { const p = queue[+a.role.slice(6)].x, moving = Math.abs(queue[+a.role.slice(6)].v) > 0.02;
          return { dx: (1 - p) * 90, alpha: Math.max(0, Math.min(1, p * 1.4)), hide: p < 0.02, ...(moving ? { pose: 'walk' as const, phase: now * 1.6 + i, face: queue[+a.role.slice(6)].target ? -1 : 1 } : {}) }; }
      }
      // surface: telegrams come up the street on the wires, then wait on each counter's sill
      v.wire.forEach((w) => { const [X, Y, a] = at((A.wires as Pt[][])[w.id % 4], w.p); slip(sx, X, Y, a, 5 * k, C.paper, C.ox); });
      v.queues.forEach((n, c) => { const [x, y, w] = sill(c); const [X, Y] = P([x, y]), W = w * k;
        for (let i = 0; i < Math.min(n, 30); i++) { const col = i % 6, row = Math.floor(i / 6); slip(sx, X - W * 0.36 + col * W * 0.145 + hash(i) * 3, Y - 4 * k - row * 6 * k - hash(i, 2) * 2, (hash(i, 3) - 0.5) * 0.8, 4.2 * k, C.paper, C.ox); } });
      // the jam: a slip stuck in A2's slot, squashed on impact, wobbling to rest (and held squashed while A2 stays stalled)
      if (e.stalled) { const [x, y] = sill(1), [X, Y] = P([x, y]), [qx, qy] = squash(now, e.tStall, 0.45); sx.save(); sx.translate(X, Y - 2 * k); sx.scale(qx * 1.12, qy * 0.88); slip(sx, 0, 0, 0, 6 * k, C.paper, C.ox); sx.restore(); }
      // a copy leaves A2 for another counter across the front, springing past the window and settling into it
      v.out.filter((o) => o.copy).forEach((o) => { const [x0, y0] = sill(1), [x1, y1] = sill(o.counter), u = springEase(Math.min(1, o.p * 1.15)), [X0, Y0] = P([x0, y0 - 10]), [X1, Y1] = P([x1, y1 - 10]);
        slip(sx, X0 + (X1 - X0) * u, Y0 + (Y1 - Y0) * u - Math.sin(Math.min(1, o.p * 1.15) * Math.PI) * 46 * k, (u - 1) * 3, 5.5 * k, C.paper, C.ox); });
      birds(sx, now, map.w, map.h * 0.05, map.h * 0.22, k);
      // reveal: slips in the tubes, the pile at A2, copies rushing to their counter with an overshoot
      v.inTube.forEach((p) => { const [X, Y, a] = at(A['tube.in'] as Pt[], p); slip(rx, X, Y, a, 4.5 * k, C.line, C.xray, 0.95); });
      v.out.forEach((o) => { const path = A[`tube.A${o.counter + 1}`] as Pt[], q = o.copy ? springEase(o.p) : o.p, [X, Y, a] = at(path, q);
        if (o.copy) { for (let t = 1; t <= 8; t++) { const [bx, by] = at(path, Math.max(0, Math.min(1, q) - t * 0.025)); rx.strokeStyle = C.uv; rx.globalAlpha = 0.6 * (1 - t / 9); rx.lineWidth = 3 * k * (1 - t / 10); rx.beginPath(); rx.moveTo(bx, by); rx.lineTo(X, Y); rx.stroke(); } rx.globalAlpha = 1; slip(rx, X, Y, a, 6.5 * k, C.uv, C.xray); }
        else slip(rx, X, Y, a, 4.5 * k, C.line, C.xray, 0.95); });
      if (e.stalled) { const path = A['tube.A2'] as Pt[], [X, Y, a] = at(path, 0.97), [qx, qy] = squash(now, e.tStall, 0.5); rx.save(); rx.translate(X, Y); rx.rotate(a); rx.scale(qx * 1.15, qy * 0.85); slip(rx, 0, 0, 0, 5.5 * k, C.uv, C.xray); rx.restore(); }
      const [px, py, pr] = A.pile as Pt, [PX, PY] = P([px, py]), R = pr * k, n = v.queues[1];
      const spread = Math.min(1, 0.35 + Math.sqrt(n) / 7), H = R * Math.min(1.5, 0.15 + n * 0.035);
      for (let i = 0; i < Math.min(n * 3, 180); i++) { const u = hash(i) * 2 - 1, h = hash(i, 5); slip(rx, PX + u * R * spread, PY - h * H * (1 - u * u) - 3 * k, (hash(i, 7) - 0.5) * 2.4, 4.6 * k, hash(i, 9) < 0.8 ? C.uv : C.line, C.xray, 0.9); }
      [0, 2].forEach((c) => { const [dx, dy] = P(A[`desk.A${c + 1}`] as Pt); for (let i = 0; i < Math.min(v.queues[c], 8); i++) slip(rx, dx - 10 * k + hash(i + c * 9) * 20 * k, dy - 3 * k - i * 3 * k, (hash(i, c) - 0.5) * 0.6, 4.4 * k, v.copiesWaiting[c] > i ? C.uv : C.line, C.xray); });
      v.done.forEach((d) => { const [dx, dy] = P(A[`desk.A${d.counter + 1}`] as Pt); rx.strokeStyle = d.copy ? C.uv : C.line; rx.globalAlpha = 1 - d.age / 0.6; rx.lineWidth = 2 * k; rx.beginPath(); rx.arc(dx, dy - 14 * k, (6 + d.age * 30) * k, 0, 7); rx.stroke(); rx.globalAlpha = 1; });
    });
    return () => engine.setPainter('artc', null);
  }, []);

  const state = !stalled ? 'healthy' : copies ? 'stalledCopies' : 'stalledNoCopies';
  return (
    <Room id="artc" m={m} alt={artc.alt} c={artc} live={artc.live[state]} shows={(show) => show === state || (show === 'stalled' && stalled)}
      states={[['A2', stalled ? 'stalled' : 'healthy'], ['Backup copies', copies ? 'on' : 'off']]} controls={<>
      <Switches words={artc.switches} stalled={stalled} copies={copies} onStall={() => setStalled(!stalled)} onCopies={() => setCopies(!copies)} />{/* (portaled into the scene, by the counters) */}
      {cast && <cast.UI />}{/* (portaled into the scene, over the queue) */}
      {/* the button names the action; the state reads beside the controls */}
      <button className="plate" onClick={() => setStalled(!stalled)}>{stalled ? 'Recover A2' : 'Stall A2'}</button>
      <button className="plate" onClick={() => setCopies(!copies)}>{copies ? 'Turn copies off' : 'Turn copies on'}</button>
    </>} />
  );
}
