'use client';
import { useEffect, useRef, useState } from 'react';
import { engine, type Manifest, type Mapper } from '@/lib/engine';
import { createSim, type Policy } from '@/lib/inferscale-sim';
import type { inferscale as IS, isSimInput as ISInput } from '@/content/inferscale';
import { C, along, hash, slip, crowd, dust, fan, flutter, type Pt, type Anchor, type Figs } from '@/lib/sprites';
import { spring, step, type Spring } from '@/lib/spring';
import { Room, Segmented } from './Room';

const ALT = 'Painted newsroom: a copy desk with a rack marked CHAT and BATCH, a teleprinter printing four lines of copy at once, a "held over" basket, and an edition board with a clock on the back wall. In the foreground, the night editor\'s desk with a typewriter and a spike.';

export function InferScaleRoom({ m, c: inferscale, input: isSimInput }: { m: Manifest; c: typeof IS; input: typeof ISInput }) {
  const [policy, setPolicy] = useState<Policy>('fifo');
  // warmed up before it is seen, so the room is already at work when the iris opens
  const sim = useRef((() => { const x = createSim(isSimInput); x.advance(20); return x; })());
  const pol = useRef(policy);
  // a policy change is an event: the rack re-sorts on springs, the scale tips past and settles, the camera leans in
  useEffect(() => { sim.current.set({ policy }); if (pol.current !== policy) engine.push('inferscale', 'scale'); pol.current = policy; }, [policy]);
  useEffect(() => {
    const slots = new Map<number, { x: Spring; y: Spring }>(), tip = spring(0.5, 140, 0.35);
    engine.setPainter('inferscale', (sx, rx, map: Mapper, dt, A) => {
      const s = sim.current; s.advance(s.t + dt); const v = s.view(), k = map.k, P = (p: Pt) => map.p(p), now = performance.now() / 1000;
      // the room alive: the fan turning, dust in the lamplight, a sheet lifting under the fan, people breathing, the copy boy crossing
      { const [fx, fy, fr] = A.fan as Pt, [FX, FY] = P([fx, fy]); fan(sx, FX, FY, fr * k, now); }
      (A.dust as Pt[]).forEach(([x, y, rx0, ry0], i) => { const [X, Y] = P([x, y]); dust(sx, X, Y, rx0 * k, ry0 * k, now + i * 7, 12, '#E8E2C4', 1.6 * k); });
      { const d = (A.chute as Pt[]).at(-1)!, [X, Y] = P([d[0] + 26, d[1] + 22]); flutter(sx, X, Y, 16 * k, 11 * k, now, 1); }
      crowd(sx, A.people as Anchor[], P, k, now, (a) => { if (a.role === 'boy') { const u = (now * 0.05) % 1, dx = -260 + u * 620; return { dx, phase: now * 1.3, alpha: Math.min(1, Math.min(u, 1 - u) * 12) }; } }, A.figures as Figs);
      const at = (path: Pt[], p: number) => { const [x, y, a] = along(path, p); const [X, Y] = P([x, y]); return [X, Y, a] as const; };
      const mark = (kind: string) => (kind === 'chat' ? C.ox : C.ink);
      const chute = A.chute as Pt[], drop = chute[chute.length - 1], [tx, ty] = A.tray as Pt;
      // requests drop down the chute onto the desk
      v.chute.forEach((r) => { const [X, Y] = at(chute, r.p); slip(sx, X, Y, hash(r.id) - 0.5, 5 * k, C.paper, mark(r.kind)); slip(rx, X, Y, hash(r.id) - 0.5, 5 * k, r.kind === 'chat' ? C.uv : C.line, C.xray); });
      // turned away: an arc from the desk into the held-over basket, then the pile there
      v.toTray.forEach((r) => { const p = r.p, X0 = drop[0], Y0 = drop[1], x = X0 + (tx - X0) * p, y = Y0 + (ty - Y0) * p - Math.sin(p * Math.PI) * 60, [X, Y] = P([x, y]); slip(sx, X, Y, p * 4, 5 * k, C.paper, mark(r.kind)); });
      for (let i = 0; i < Math.min(v.held, 24); i++) { const [X, Y] = P([tx + (hash(i, 4) - 0.5) * 40, ty - 4 - hash(i, 6) * 8 - i * 0.4]); slip(sx, X, Y, (hash(i, 8) - 0.5) * 2, 4.4 * k, C.paper, C.ox, 0.95); slip(rx, X, Y, (hash(i, 8) - 0.5) * 2, 4.4 * k, C.line, C.xray, 0.9); }
      // the queue in the rack: chat on the top row, batch below, in the order the desk will serve them
      const seen = new Set<number>();
      (['chat', 'batch'] as const).forEach((kind) => { const [x0, y0, x1, y1] = A[`rack.${kind}`] as Pt, q = v.queue.filter((r) => r.kind === kind);
        q.forEach((r, i) => { const c = Math.min(i, 5), st = Math.floor(i / 6), tx = x0 + (x1 - x0) * (c + 0.5) / 6, ty = y0 + (y1 - y0) * (c + 0.5) / 6 - st * 4; seen.add(r.id);
          let o = slots.get(r.id); if (!o) { const d = chute.at(-1)!; o = { x: spring(d[0], 260, 0.45), y: spring(d[1], 260, 0.45) }; slots.set(r.id, o); }
          o.x.target = tx; o.y.target = ty; step(o.x, dt); step(o.y, dt); const [X, Y] = P([o.x.x, o.y.x]);
          slip(sx, X, Y + 4 * k, (hash(r.id) - 0.5) * 0.3 + o.x.v * 0.0008, 6 * k, C.paper, mark(kind)); slip(rx, X, Y + 4 * k, (hash(r.id) - 0.5) * 0.3, 6 * k, kind === 'chat' ? C.uv : C.line, C.xray); }); });
      for (const id of slots.keys()) if (!seen.has(id)) slots.delete(id);
      // the scale beside the rack: whose turn weighs more under this policy
      { tip.target = pol.current === 'sawds' ? 0.78 : 0.5; step(tip, dt); const [sx0, sy0, , sy1] = A.scale as Pt, w = [tip.x, 1 - tip.x]; [0, 1].forEach((i) => { const [X, Y0] = P([sx0 + i * 9, sy1]), [, Y1] = P([sx0, sy1 - (sy1 - sy0) * w[i]]); rx.fillStyle = i ? C.line : C.uv; rx.fillRect(X, Y1, 6 * k, Y0 - Y1); }); }
      // the teleprinter: copy rolls out of each busy line; one print head moves between them
      v.lanes.forEach((l, i) => {
        const path = A[`lane.${i}`] as Pt[]; if (!l) return; const w = path[0][2] * 0.7 * k, f = Math.min(1, (l.lines / l.total) * 0.95 + 0.05 * l.pre);
        const steps = 14; sx.fillStyle = C.paper; rx.fillStyle = l.kind === 'chat' ? C.uv : C.line;
        for (let j = 0; j < steps; j++) { const p0 = (j / steps) * f, p1 = ((j + 1) / steps) * f, [X0, Y0] = at(path, p0), [X1, Y1] = at(path, p1);
          sx.fillRect(Math.min(X0, X1) - w / 2, Math.min(Y0, Y1), w, Math.abs(Y1 - Y0) + 1);
          rx.globalAlpha = 0.85; rx.fillRect(Math.min(X0, X1) - w / 2, Math.min(Y0, Y1), w, Math.abs(Y1 - Y0) + 1); rx.globalAlpha = 1; }
        // printed lines on the strip
        sx.fillStyle = C.ink; for (let n = 0; n < Math.floor(l.lines); n++) { const [X, Y] = at(path, f * (1 - (n + 0.5) / Math.max(l.total, 1))); sx.fillRect(X - w * 0.35, Y, w * (0.4 + 0.3 * hash(n, l.id)), Math.max(1, k)); }
        // the first word: a small ring where a chat answer's first line comes out
        if (l.kind === 'chat' && l.firstAge >= 0 && l.firstAge < 0.9) { const [X, Y] = P([path[1][0], path[1][1]]); for (const c of [sx, rx]) { c.strokeStyle = c === sx ? C.ox : C.uv; c.globalAlpha = 1 - l.firstAge / 0.9; c.lineWidth = 2 * k; c.beginPath(); c.arc(X, Y, (6 + l.firstAge * 26) * k, 0, 7); c.stroke(); c.globalAlpha = 1; } }
      });
      { const [r0, ry, r1] = A.rail as Pt, busy = v.lanes.map((l, i) => (l ? i : -1)).filter((i) => i >= 0); if (busy.length) { const lane = busy[v.head % busy.length], lx = (A[`lane.${lane}`] as Pt[])[1][0], [X, Y] = P([Math.max(r0, Math.min(r1, lx)), ry]); rx.fillStyle = C.uv; rx.fillRect(X - 9 * k, Y - 5 * k, 18 * k, 10 * k); } }
    });
    return () => engine.setPainter('inferscale', null);
  }, []);

  return (
    <Room id="inferscale" m={m} alt={ALT} c={inferscale} live={inferscale.live[policy]} shows={(show) => show === policy || show === 'any'} controls={
      <Segmented label="Queue order" value={policy} onChange={setPolicy} options={inferscale.policies} />
    } />
  );
}
