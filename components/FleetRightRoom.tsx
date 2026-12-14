'use client';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { engine, type Manifest, type Mapper } from '@/lib/engine';
import { createSim, floorOf, VERDICT_SECS, WINGS, PER_WING } from '@/lib/fleetright-sim';
import type { fleetright as Content, FrState } from '@/content/fleetright';
import { C, along, hash, figure, crowd, birds, squash, SKIN, type Pt, type Anchor, type Who, type Figs } from '@/lib/sprites';
import { Room } from './Room';
import type { CastFR } from '@/lib/cast-fr';

const LIT = '#CDAE62', CLOTH = [C.ox, '#1F4B55', C.ink, '#175C39'], STYLE = 1.35; // street people a third larger than life, as in the painting
const OUT = 2; // "Close floor 3"

const KINDS: Who['kind'][] = ['kurta', 'shirt', 'sari', 'jacket'];
/** A guest: a period figure in one of four dresses, walking (phase) or standing; mono for a silhouette against a lit window. */
const dress = (id: number): Who => ({ kind: KINDS[id % 4], cloth: [C.paper, '#D9C9A0', CLOTH[id % 4], '#B9C4B0'][id % 4], cloth2: CLOTH[(id + 1) % 4], skin: SKIN[id % 4] });
const guest = (x: CanvasRenderingContext2D, figs: Figs, X: number, Y: number, h: number, id: number, t: number, walk?: number, mono?: string, o?: Partial<Who>) =>
  figure(x, figs, `guest.${KINDS[id % 4]}`, X, Y, h, { ...dress(id), pose: walk === undefined ? 'stand' : 'walk', phase: walk, face: walk === undefined ? -1 : walk < 0 ? 1 : -1, t, seed: id, mono, ...o });
const quadPath = (x: CanvasRenderingContext2D, q: [number, number][]) => { x.beginPath(); q.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); };
// a point at (u, v) inside a quad given as TL, TR, BR, BL
const bil = (q: [number, number][], u: number, v: number): [number, number] => { const top = [q[0][0] + (q[1][0] - q[0][0]) * u, q[0][1] + (q[1][1] - q[0][1]) * u], bot = [q[3][0] + (q[2][0] - q[3][0]) * u, q[3][1] + (q[2][1] - q[3][1]) * u]; return [top[0] + (bot[0] - top[0]) * v, top[1] + (bot[1] - top[1]) * v]; };

/**
 * The room's controls in the scene, on the wall of the shops to the left of the lodge (on a phone, on the road below the pavement),
 * the same state as the plates in the case file: the crowd in the street, a brass lever that closes floor 3, and a stamp that hands the
 * inspector a wrong plan (he refuses it). They step aside while a scene plays; the lamp reveals nothing under them.
 */
function Controls({ words, pct, setLoad, out, setOut, stamping, spoil }: { words: typeof Content.switches; pct: number; setLoad: (l: number) => void; out: boolean; setOut: (o: boolean) => void; stamping: boolean; spoil: () => void }) {
  const [host, setHost] = useState<HTMLElement | null>(null), box = useRef<HTMLDivElement>(null);
  useEffect(() => { setHost(document.querySelector<HTMLElement>('[data-stage="fleetright"] .cam')); }, []);
  useEffect(() => {
    if (!host) return; let raf = 0;
    const place = () => { raf = requestAnimationFrame(place); const b = box.current, s = engine.stages.find((x) => x.scene === 'fleetright'); if (!b) return;
      const A = s?.loaded ? s.vr.anchors : undefined, kb = A?.keys as number[] | undefined; b.hidden = !s || !kb; if (!s || !kb) return;
      if (s.rect.bottom < 0 || s.rect.top > innerHeight) return; // (off screen: nothing to place, no layout read)
      const W = b.offsetWidth, H = b.offsetHeight, SW = s.rect.width, [KX, KY] = s.map.p([kb[0], kb[1]]);
      // left of the reception, above the shopfronts' signs
      let x = KX - W - 36, y = KY - H - 30;
      // and clear of every X-ray tag (they stand where the painting puts them, centred on their anchor)
      host.querySelectorAll<HTMLElement>('.tag').forEach((t) => { const w = t.offsetWidth / 2 + 12, h = t.offsetHeight / 2 + 12, l = t.offsetLeft, tp = t.offsetTop;
        if (y < tp + h && y + H > tp - h && x + W > l - w && x < l + w) x = l - w - W; });
      if (x < 8) { const feet = Math.max(...(A!.people as Anchor[]).filter((a) => a.role?.startsWith('queue.')).map((a) => s.map.p([a.x, a.y])[1])); x = (SW - W) / 2; y = feet + 40; } // a phone
      b.style.transform = `translate(${Math.max(8, Math.min(SW - W - 8, x)).toFixed(1)}px, ${Math.max(8, y).toFixed(1)}px)`; };
    place(); return () => cancelAnimationFrame(raf);
  }, [host]);
  if (!host) return null;
  return createPortal(<div ref={box} className="switches fr-switches" role="group" aria-label={words.group} hidden onPointerEnter={() => { engine.quiet = true; }} onPointerLeave={() => { engine.quiet = false; }}>
    <label className="sw-range"><span>{words.crowd}</span><input type="range" min={0} max={100} value={pct} aria-valuetext={`${pct}% of the street`} onChange={(e) => setLoad(+e.target.value / 100)} /></label>
    <button type="button" className="sw-stamp" aria-disabled={stamping} data-stamped={stamping} onClick={spoil}>{words.spoil}</button>
    <button type="button" role="switch" aria-checked={out} className="sw-lever" onClick={() => setOut(!out)}><span className="sw-slot" aria-hidden="true"><i /></span>{words.floor}</button>
  </div>, host);
}

export function FleetRightRoom({ m, c }: { m: Manifest; c: typeof Content }) {
  const [load, setLoad] = useState(0.45), [out, setOut] = useState(false), [state, setState] = useState<FrState>('steady'), [verdict, setVerdict] = useState('passed');
  // warmed up before it is seen: rooms already lit when the iris opens
  const sim = useRef((() => { const x = createSim(); x.advance(40); return x; })());
  // one wall clock for the simulation, stepped by the painter (WebGL) and by the live-line timer (Still, reduced motion);
  // a long gap (hidden tab) is skipped, not replayed
  const clock = useRef({ base: 0, last: 0 });
  const tick = () => { const c2 = clock.current, now = performance.now() / 1000; if (!c2.last) c2.base = now - sim.current.t; else if (now - c2.last > 2) c2.base += now - c2.last; c2.last = now; sim.current.advance(Math.max(sim.current.t, now - c2.base)); };
  // the live line names the last change the visitor made, until the lodge has settled after it
  const ev = useRef<{ s: FrState; at: number; load: number; out: boolean }>({ s: 'steady', at: -1e9, load, out });
  const [stamping, setStamping] = useState(false);
  useEffect(() => { const e = ev.current; if (load === e.load) return; sim.current.set({ load }); Object.assign(e, { s: load > e.load ? 'more' : 'fewer', at: sim.current.t, load }); engine.push('fleetright', 'door', 0.1); }, [load]);
  useEffect(() => { const e = ev.current; if (out === e.out) return; sim.current.set({ out: out ? OUT : null }); Object.assign(e, { s: out ? 'floorOut' : 'floorBack', at: sim.current.t, out }); engine.push('fleetright', 'floor3'); }, [out]);
  const slapped = useRef(-10);
  const spoil = () => { if (stamping) return; sim.current.spoil(); setStamping(true); slapped.current = performance.now() / 1000; engine.push('fleetright', 'booth'); };
  // the cast (lib/cast-fr, its own chunk): the travellers on the pavement, fetched once the room is within half a screen, never with
  // the first load
  const castR = useRef<CastFR | null>(null), [cast, setCast] = useState<CastFR | null>(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect();
      import('@/lib/cast-fr').then((x) => { castR.current = x.createCast({ sim: sim.current, copy: c.cast }); setCast(castR.current); Object.assign(window, { __cast: castR.current, __frSim: sim.current }); }); }, { rootMargin: '50% 0px' });
    io.observe(document.getElementById('fleetright')!); return () => io.disconnect();
  }, [c]);
  useEffect(() => {
    const id = setInterval(() => { tick(); const v = sim.current.view(), bad = v.verdict.bad && v.verdict.age < VERDICT_SECS ? v.verdict.bad : null, e = ev.current;
      const settling = v.opening > 0 || v.closing > 0 || v.queue.length > 2 || sim.current.t - e.at < 4;
      setVerdict(bad ? `refused-${bad}` : 'passed'); setStamping(!!bad);
      setState(bad ? `refused-${bad}` : settling ? e.s : 'steady'); }, 250);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    engine.setPainter('fleetright', (sx, rx, map: Mapper, dt, A) => {
      const s = sim.current; tick(); const v = s.view(), k = map.k, P = (p: Pt) => map.p(p), now = performance.now() / 1000;
      birds(sx, now, map.w, map.h * 0.04, map.h * 0.2, k);
      // the travellers come with their cast (until then they are not drawn: the painting's Still layer has them)
      const cr = castR.current; cr?.begin(sx, A, P, k, dt, now);
      crowd(sx, A.people as Anchor[], P, k, now, (a, i) => (a.role?.startsWith('queue.') ? (cr ? cr.each(a, i, {}) : { hide: true }) : undefined), A.figures as Figs);
      cr?.front(sx);
      // a refused plan, slapped against the inspector's window: it squashes on impact and wobbles to rest, crossed out
      { const a = now - slapped.current; if (a < 2.5 && A.booth) { const [bx, by] = P(A.booth as Pt), [qx, qy] = squash(now, slapped.current, 0.5); sx.save(); sx.translate(bx, by); sx.rotate(-0.08); sx.scale(qx, qy); sx.globalAlpha = Math.min(1, (2.5 - a) * 2);
        sx.fillStyle = C.paper; sx.fillRect(-15 * k, -11 * k, 30 * k, 22 * k); sx.strokeStyle = C.ox; sx.lineWidth = 2.4 * k; sx.beginPath(); sx.moveTo(-10 * k, -7 * k); sx.lineTo(10 * k, 7 * k); sx.moveTo(10 * k, -7 * k); sx.lineTo(-10 * k, 7 * k); sx.stroke(); sx.restore(); } }
      const rooms = (A.rooms as number[][]).map((r) => [0, 1, 2, 3].map((i) => P([r[i * 2], r[i * 2 + 1]]))), beds = A.beds as number[][], route = A.route as Pt[][];
      // surface: lit windows, and the guests inside as silhouettes against the light
      v.rooms.forEach((r, i) => { const q = rooms[i];
        if (r.state === 'dark' || r.state === 'out') return;
        const flick = r.state === 'opening' ? (Math.sin(s.t * 23 + i) > 0.2 - r.p ? 1 : 0.25) * (0.35 + 0.65 * r.p) : r.state === 'closing' ? 0.55 : 1;
        sx.globalAlpha = flick; sx.fillStyle = LIT; quadPath(sx, q); sx.fill(); sx.globalAlpha = 1;
        const h = (q[3][1] - q[0][1]) * 0.66; r.guests.forEach((g, b) => { if (g) { const [X, Y] = bil(q, 0.25 + b * 0.25, 1); guest(sx, A.figures as Figs, X, Y, h, i * 3 + b, now, undefined, C.ink); } }); });
      // the street: guests walk up, wait by the door, and leave to the left
      const walk = A.walk as Pt[], qa = A.queue as Pt[], leave = A.leave as Pt[];
      // (each one a traveller the visitor can call on too: the cast is told where he stands, and plays him once he is pressed)
      const onPath = (path: Pt[], p: number) => { const [x, y] = along(path, p), h = path[0][2] + (path.at(-1)![2] - path[0][2]) * p; return [x, y, h * STYLE] as const; };
      const street = (id: number, x: number, y: number, h: number, walk?: number) => { const o = cr?.street(id, x, y, h, walk !== undefined, dress(id)); if (o?.hide) return;
        const [X, Y] = P([x, y]); guest(sx, A.figures as Figs, X, Y, h * k, id, now, walk, undefined, o); };
      v.walking.forEach((g) => { const [x, y, h] = onPath(walk, g.p); street(g.id, x, y, h, g.p * 16); });
      const ql = Math.hypot(qa[1][0] - qa[0][0], qa[1][1] - qa[0][1]);
      v.queue.forEach((id, i) => { const [x, y, h] = onPath(qa, Math.min(1, (i * qa[0][2] * 0.5) / ql) + hash(id) * 0.004); street(id, x, y, h); });
      v.leaving.forEach((g) => { const [X, Y, h] = onPath(leave, g.p); guest(sx, A.figures as Figs, X, Y, h * STYLE, g.id, now, g.p * 16); });
      // reveal: each room's state, its guests in their beds, guests climbing the stair to their room
      v.rooms.forEach((r, i) => { const q = rooms[i];
        if (r.state === 'out') { rx.strokeStyle = C.mid; rx.lineWidth = 1.4 * k; rx.save(); quadPath(rx, q); rx.clip(); for (let d = -60; d < 60; d += 7) { rx.beginPath(); rx.moveTo(q[0][0] + d * k, q[0][1]); rx.lineTo(q[0][0] + (d + 30) * k, q[3][1]); rx.stroke(); } rx.restore(); return; }
        if (r.state === 'dark') return;
        rx.globalAlpha = r.state === 'closing' ? 0.12 : 0.22; rx.fillStyle = C.line; quadPath(rx, q); rx.fill(); rx.globalAlpha = 1;
        if (r.state === 'opening') { const [a, b] = bil(q, 0, 1.08), [c2] = bil(q, 1, 1.08); rx.fillStyle = C.uv; rx.fillRect(a, b, (c2 - a) * r.p, 3 * k); }
        const bd = beds[i]; r.guests.forEach((g, b) => { if (!g) return; const [X, Y] = P([bd[b * 2], bd[b * 2 + 1]]); rx.fillStyle = C.uv; rx.fillRect(X - 6 * k, Y - 3.5 * k, 12 * k, 4 * k); rx.beginPath(); rx.arc(X - 7.5 * k, Y - 4 * k, 2.6 * k, 0, 7); rx.fill(); }); });
      v.inside.forEach((g) => { const [x, y] = along(route[g.room], g.p), [X, Y] = P([x, y]); guest(rx, undefined, X, Y, 19 * k, g.id, now, g.p * 10, C.uv); });
      // the ledger: the plan in force, one box a room; a refused plan flickers over it, crossed out
      const L = A.ledger as number[], lq = [0, 1, 2, 3].map((i) => P([L[i * 2], L[i * 2 + 1]]));
      const cell = (i: number) => { const f = floorOf(i), col = (Math.floor(i / PER_WING) % WINGS) * PER_WING + (i % PER_WING), u0 = 0.08 + col * 0.145, v0 = 0.08 + (3 - f) * 0.23; return [bil(lq, u0, v0), bil(lq, u0 + 0.115, v0), bil(lq, u0 + 0.115, v0 + 0.18), bil(lq, u0, v0 + 0.18)]; };
      v.plan.forEach((on, i) => { if (!on) return; rx.fillStyle = C.uv; quadPath(rx, cell(i)); rx.fill(); });
      const bad = v.verdict.bad && v.verdict.age < VERDICT_SECS;
      if (bad && Math.sin(v.verdict.age * 9) > -0.3) v.verdict.shown.forEach((on, i) => { if (!on) return; const q = cell(i); rx.strokeStyle = C.line; rx.lineWidth = 1.6 * k; quadPath(rx, q); rx.stroke(); rx.beginPath(); rx.moveTo(...q[0]); rx.lineTo(...q[2]); rx.stroke(); });
      // the rule book: a tick for each rule the last plan kept, a cross for the one it broke
      (A.rules as number[][]).forEach(([x, y, w], i) => { const [X, Y] = P([x, y]), s2 = Math.max(4, w * k * 0.45), ok = Object.values(v.verdict.rules)[i];
        rx.lineWidth = 2 * k; rx.strokeStyle = ok ? C.uv : C.line; rx.beginPath();
        if (ok) { rx.moveTo(X - s2, Y); rx.lineTo(X - s2 * 0.2, Y + s2 * 0.8); rx.lineTo(X + s2, Y - s2); } else { rx.moveTo(X - s2, Y - s2); rx.lineTo(X + s2, Y + s2); rx.moveTo(X + s2, Y - s2); rx.lineTo(X - s2, Y + s2); }
        rx.stroke(); });
    });
    return () => engine.setPainter('fleetright', null);
  }, []);

  const pct = Math.round(load * 100);
  return (
    <Room id="fleetright" m={m} alt={c.alt} c={c} live={c.live[state]} shows={(show) => show === 'any' || show === verdict} states={[['Floor 3', out ? 'closed' : 'open']]} controls={<>
      <label className="range"><span>{c.controls.crowd}</span><input type="range" min={0} max={100} value={pct} aria-valuetext={`${pct}% of the street`} onChange={(e) => setLoad(+e.target.value / 100)} /></label>
      <button className="plate" onClick={() => setOut(!out)}>{out ? c.controls.reopen : c.controls.floor}</button>
      {/* fires once: stamped while the inspector's verdict shows, then ready again */}
      <button className="plate once" aria-disabled={stamping} data-stamped={stamping} onClick={spoil}>{c.controls.spoil}</button>
      <Controls words={c.switches} pct={pct} setLoad={setLoad} out={out} setOut={setOut} stamping={stamping} spoil={spoil} />{/* (portaled into the scene, left of the reception) */}
      {cast && <cast.UI />}{/* (portaled into the scene, over the travellers) */}
    </>} />
  );
}
