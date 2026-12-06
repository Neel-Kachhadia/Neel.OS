'use client';
import { useEffect, useRef, useState } from 'react';
import { engine, type Manifest, type Mapper } from '@/lib/engine';
import { createSim, TINS, type Mode, type Pick } from '@/lib/neurofin-sim';
import { nextFestival } from '@/lib/festivals';
import { neurofin as c, KINDS, type NfState } from '@/content/neurofin';
import { fig } from '@/content/index';
import { C, along, hash, crowd, dust, slip, figure, springEase, SKIN, type Pt, type Anchor, type Figs } from '@/lib/sprites';
import { spring, step } from '@/lib/spring';
import { drawSprite, aspectOf } from '@/lib/chalk';
import { loadLedger, inkSprite, inkBudget } from '@/lib/ledger';
import { Room, Segmented } from './Room';
import type { Seg } from '@/content/artc';

const ALT = 'Painted account shop on a market lane in the evening: a counter with the clerk\'s sloped desk and an open ledger written in ink, its margin kinds in Gujarati, a cash register with brass keys, three tins lettered savings, spending and goals, a spike for the merchant\'s notes and the evening paper; a sign over the shelves, the firm\'s name in Gujarati by the door, a wall calendar, a cashier, a clerk, the merchant on his cushion, a customer at the door and an errand boy with a satchel.';
const BRASS = '#A9853F', INKC = '#1B2A3A', OX = '#7B1F24', PAPER = '#E4E9D8';
const NF = new Intl.NumberFormat('en-IN');
const rs = (v: number) => NF.format(Math.round(v));

type Q = [number, number][];
const quad = (q: Pt[] | number[], map: Mapper): Q => (Array.isArray(q[0]) ? (q as Pt[]) : [0, 1, 2, 3].map((i) => [(q as number[])[i * 2], (q as number[])[i * 2 + 1]])).map((p) => map.p(p) as [number, number]);
const bil = (q: Q, u: number, v: number): [number, number] => { const t = [q[0][0] + (q[1][0] - q[0][0]) * u, q[0][1] + (q[1][1] - q[0][1]) * u], b = [q[3][0] + (q[2][0] - q[3][0]) * u, q[3][1] + (q[2][1] - q[3][1]) * u]; return [t[0] + (b[0] - t[0]) * v, t[1] + (b[1] - t[1]) * v]; };
const sub = (q: Q, u0: number, v0: number, u1: number, v1: number): Q => [bil(q, u0, v0), bil(q, u1, v0), bil(q, u1, v1), bil(q, u0, v1)];
const path = (x: CanvasRenderingContext2D, q: Q) => { x.beginPath(); q.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); };
let FONT = '';
const font = () => FONT || (FONT = getComputedStyle(document.documentElement).getPropertyValue('--f-body').trim() || 'sans-serif');
/** Printed text laid into a painted quad (the reveal's labels, the calendar), shrunk to fit. */
function text(x: CanvasRenderingContext2D, q: Q, s: string, col: string, k = 0.7, weight = 600, align: CanvasTextAlign = 'center') {
  const [tl, tr, , bl] = q, bw = 100, bh = (100 * Math.hypot(bl[0] - tl[0], bl[1] - tl[1])) / Math.max(1, Math.hypot(tr[0] - tl[0], tr[1] - tl[1]));
  x.save(); x.transform((tr[0] - tl[0]) / bw, (tr[1] - tl[1]) / bw, (bl[0] - tl[0]) / bh, (bl[1] - tl[1]) / bh, tl[0], tl[1]);
  let size = bh * k; x.font = `${weight} ${size}px ${font()}`; const m = x.measureText(s).width; if (m > bw * 0.94) { size *= (bw * 0.94) / m; x.font = `${weight} ${size}px ${font()}`; }
  x.fillStyle = col; x.textAlign = align; x.textBaseline = 'middle'; x.fillText(s, align === 'left' ? bw * 0.03 : align === 'right' ? bw * 0.97 : bw / 2, bh / 2 + size * 0.06); x.restore();
}
/** A string in the clerk's hand, written on left to right while `reveal` < 1. */
const ink = (x: CanvasRenderingContext2D, q: Q, s: string, col: string, o: { guj?: boolean; align?: 'left' | 'right' | 'center' } = {}, reveal = 1) => drawSprite(x, q, inkSprite(s, col, aspectOf(q), o), reveal);

export function NeuroFinRoom({ m }: { m: Manifest }) {
  const [mode, setMode] = useState<Mode>('sorted'), [fest, setFest] = useState('The festival');
  const [view, setView] = useState<{ state: NfState; day: number }>({ state: 'sorted', day: 1 });
  // warmed up before it is seen: the month's first entries are in the ledger when the iris opens
  const sim = useRef((() => { const x = createSim(); x.advance(9); return x; })());
  const clock = useRef({ base: 0, last: 0 });
  const tick = () => { const k = clock.current, now = performance.now() / 1000; if (!k.last) k.base = now - sim.current.t; else if (now - k.last > 2) k.base += now - k.last; k.last = now; sim.current.advance(Math.max(sim.current.t, now - k.base)); };
  const first = useRef(true), festRef = useRef('');
  // the festival: the next on the fixed list by today's date in India (computed in the browser, so the page is never stale)
  useEffect(() => { const f = nextFestival(); festRef.current = f.name; setFest(f.name); }, []);
  useEffect(() => { sim.current.set({ mode }); if (!first.current) engine.push('neurofin', 'atTins', 0.1); first.current = false; }, [mode]);
  useEffect(() => {
    const id = setInterval(() => {
      tick(); const v = sim.current.view(), recent = (k: string, s: number) => v.advice.some((a) => a.kind === k && a.age < s);
      const payday = v.entries.some((e) => e.kind === 'salary' && e.age < 4), short = v.entries.some((e) => e.short && e.age < 5);
      const state: NfState = v.mode === 'drawer' ? (payday ? 'drawer-payday' : short ? 'drawer-short' : 'drawer')
        : payday ? 'sorted-payday' : recent('short', 5) ? 'sorted-short' : recent('low', 6) ? 'sorted-low' : recent('festival', 6) || (v.festivalIn > 0 && v.festivalIn <= 3) ? 'sorted-festival' : 'sorted';
      setView((o) => (o.state === state && o.day === v.day ? o : { state, day: v.day }));
    }, 250);
    return () => clearInterval(id);
  }, []);
  // the ledger's fonts, fetched once the page is idle on a WebGL tier (the Still views have a page of entries baked)
  useEffect(() => { const go = () => { if (engine.gpu()) loadLedger(); }; const id = 'requestIdleCallback' in window ? requestIdleCallback(go) : setTimeout(go, 500); return () => { if ('cancelIdleCallback' in window) cancelIdleCallback(id as number); else clearTimeout(id as number); }; }, []);
  useEffect(() => {
    // events as motion: keys pop and the drawer slides when a bill is rung up, coins arc between the till and the tins, the tins' heaps
    // settle on springs, a note drops onto the spike, the wheel inside turns to the chute in use
    const heaps = TINS.map(() => spring(0.5, 90, 0.5)), wheel = spring(0, 70, 0.6), ev = { rung: -1, ringAt: -1e9 };
    let fonts = false;
    engine.setPainter('neurofin', (sx, rx, map: Mapper, dt, A) => {
      if (!fonts) { fonts = true; loadLedger(); }
      const s = sim.current; tick(); const v = s.view(), k = map.k, P = (p: Pt) => map.p(p), now = performance.now() / 1000, shown = (id: string) => { const o = engine.obj(id); return !!o && (o.on || o.pinned || o.e.x > 0.003); };
      inkBudget(6);
      // the shop alive: dust in the lamplight; the clerk, cashier, merchant and customer breathing (the errand boy is the code's)
      (A.dust as Pt[] | undefined)?.forEach(([x, y, rx0, ry0], i) => { const [X, Y] = P([x, y]); dust(sx, X, Y, rx0 * k, ry0 * k, now + i * 7, 8, '#E8E2C4', 1.5 * k); });
      crowd(sx, A.people as Anchor[], P, k, now, (a) => (a.role === 'boy' ? { hide: true } : undefined), A.figures as Figs);
      // the errand boys: out from the door with a slip, back without it
      const walk = A.walk as Pt[], on = (p: number) => { const [x, y] = along(walk, p), i = Math.min(walk.length - 2, Math.floor(p * (walk.length - 1))), t = p * (walk.length - 1) - i, h = walk[i][2] + (walk[i + 1][2] - walk[i][2]) * t; const [X, Y] = P([x, y]); return [X, Y, h * k] as const; };
      [...v.boys].sort((a, b) => (a.p > 1 ? 2 - a.p : a.p) - (b.p > 1 ? 2 - b.p : b.p)).forEach((b) => { const out = b.p <= 1, moving = b.p < 1 || b.p > 1, [X, Y, h] = on(out ? Math.min(1, b.p) : Math.max(0, 2 - b.p));
        figure(sx, A.figures as Figs, 'boy', X, Y, h, { kind: 'boy', pose: moving ? 'walk' : 'stand', phase: moving ? b.p * 7 : undefined, face: out ? 1 : -1, cloth: PAPER, cloth2: b.who ? '#1F4B55' : '#5E4B2A', skin: SKIN[b.who + 1], t: now, seed: b.who + 3, chit: out && b.p < 1 ? PAPER : undefined }); });
      // the ledger: the last entries in the clerk's hand, the kind in the margin (sorted) or left empty; the new one written on
      const lp = quad(A.lpage as Pt[], map), rp = quad(A.rpage as Pt[], map), rows = v.entries.slice(-7);
      rows.forEach((e, i) => { const v0 = (i + 1) / 9 + 0.012, v1 = (i + 2) / 9 - 0.012, w = e.writing ? Math.min(1, e.age / 1.1) : 1, col = e.kind === 'salary' ? '#175C39' : INKC;
        ink(sx, sub(lp, 0.22, v0, 0.73, v1), e.text, col, { align: 'left' }, w);
        ink(sx, sub(lp, 0.75, v0, 0.97, v1), (e.kind === 'salary' ? '+' : '') + rs(e.amount), col, { align: 'right' }, Math.max(0, w * 1.6 - 0.6));
        if (e.sorted && !e.writing) ink(sx, sub(lp, 0.02, v0, 0.19, v1), KINDS[e.kind].gu, OX, { guj: true, align: 'right' });
        if (shown('ledger')) text(rx, sub(lp, 0.22, v1 - 0.02, 0.73, v1 + 0.05), e.sorted ? `${KINDS[e.kind].en}${e.kind === 'salary' ? ', split three ways' : ` → ${e.from ?? '…'}`}` : '? no kind', e.sorted ? C.uv : C.line, 0.8, 600, 'left'); });
      // the right page: the balances, one line per tin (sorted) or one for the drawer
      const bal: [string, number][] = v.mode === 'sorted' ? [['Savings', v.tins.savings], ['Spending', v.tins.spending], ['Goals', v.tins.goals]] : [['Drawer', v.drawer]];
      bal.forEach(([n, a], i) => { const v0 = (i + 1) / 9 + 0.012, v1 = (i + 2) / 9 - 0.012; ink(sx, sub(rp, 0.04, v0, 0.58, v1), n, INKC); ink(sx, sub(rp, 0.62, v0, 0.97, v1), `₹${rs(a)}`, INKC, { align: 'right' }); });
      // the register: the flag window shows the last amount rung; keys pop and the drawer slides out
      const last = v.entries.filter((e) => !e.writing).slice(-1)[0];
      if (last && last.id !== ev.rung) { ev.rung = last.id; ev.ringAt = now; if (last.kind === 'salary') engine.push('neurofin', 'atTill', 0.1); }
      const ring = now - ev.ringAt, flag = quad(A.flag as Pt[], map);
      if (last) { const up = ring < 0.5 ? springEase(ring / 0.5, 0.35) : 1; sx.save(); path(sx, flag); sx.clip(); sx.translate(0, (1 - up) * (flag[3][1] - flag[0][1])); sx.fillStyle = PAPER; path(sx, flag); sx.fill(); ink(sx, sub(flag, 0.05, 0.1, 0.95, 0.9), `₹${rs(last.amount)}`, INKC, { align: 'center' }); sx.restore(); }
      const keys = quad(A.keys as Pt[], map), kd = ring < 0.35 ? Math.sin((ring / 0.35) * Math.PI) : 0;
      if (kd > 0 && last) { const kx = Math.floor(hash(last.id, 2) * 6), [X, Y] = bil(keys, 0.1 + kx * 0.16, 0.25); sx.fillStyle = '#D8BF79'; sx.beginPath(); sx.ellipse(X, Y - kd * 4 * k, 6 * k, 5 * k, 0, 0, 7); sx.fill(); }
      const drw = quad(A.drawer as Pt[], map), slide = ring < 1.2 ? Math.sin(Math.min(1, ring / 1.2) * Math.PI) * 7 * k : 0;
      if (slide > 0.2) { sx.save(); sx.translate(0, slide); sx.fillStyle = '#7E6534'; path(sx, drw); sx.fill(); sx.fillStyle = BRASS; const [hx, hy] = bil(drw, 0.5, 0.5); sx.fillRect(hx - 6 * k, hy - 1.5 * k, 12 * k, 3 * k); sx.restore(); }
      // the tins: a heap of coins and notes over each mouth, its height on a spring; one drawer leaves them bare
      const tins = A.tins as { mouth: number[] }[], spot = (w: string): [number, number] => { if (w === 'drawer') return bil(drw, 0.5, 0.3); if (w === 'out') { const [x, y, h] = walk[walk.length - 1]; const [X, Y] = P([x, y - h * 0.55]); return [X, Y]; } const [mx, my] = P(tins[TINS.indexOf(w as never)].mouth); return [mx, my]; };
      tins.forEach((t, i) => { heaps[i].target = v.mode === 'sorted' ? Math.min(1.25, v.shares[i]) : 0; step(heaps[i], dt); const [mx, my] = P(t.mouth), rxm = t.mouth[2] * k, rym = t.mouth[3] * k, h = Math.max(0, heaps[i].x);
        if (h < 0.02) return; const n = Math.max(1, Math.round(h * 7));
        for (let j = 0; j < n; j++) { const u = (hash(j, i + 1) - 0.5) * 1.3, lift = (1 - Math.abs(u)) * h * rym * 2.4 * hash(j, 7); sx.fillStyle = j % 3 === 0 ? '#C9D7B4' : j % 2 ? '#CDAE62' : BRASS; sx.beginPath(); sx.ellipse(mx + u * rxm * 0.8, my - lift, rxm * 0.24, rym * 0.5, 0, 0, 7); sx.fill(); } });
      // coins in the air: from the till to a tin on payday, from a tin to the boy for a bill, between tins and drawer on a switch
      v.coins.forEach((cn) => { const p = Math.min(1, cn.p), [x0, y0] = spot(cn.from), [x1, y1] = spot(cn.to), X = x0 + (x1 - x0) * p, Y = y0 + (y1 - y0) * p - Math.sin(p * Math.PI) * 26 * k;
        sx.fillStyle = cn.id % 4 === 0 ? '#C9D7B4' : '#CDAE62'; sx.beginPath(); sx.ellipse(X, Y, 3.2 * k, 2.4 * k, p * 6, 0, 7); sx.fill(); sx.strokeStyle = '#7E6534'; sx.lineWidth = 0.8 * k; sx.stroke(); });
      // the spike: the merchant's notes, the newest dropping on; one drawer's notes are stamped in oxblood (nothing to say)
      { const [px, py, ph, pw] = A.spike as number[], [PX, PY] = P([px, py]), H = ph * k, W = pw * k;
        v.advice.forEach((a, i) => { const drop = a.age < 0.35 ? (1 - a.age / 0.35) * 16 * k : 0, Y = PY - 2 * k - i * 2.6 * k - drop;
          slip(sx, PX, Y, (hash(a.id, 4) - 0.5) * 0.5, W, PAPER, a.kind === 'unsorted' || a.kind === 'short' ? OX : '#175C39'); });
        if (shown('tins') && v.advice.length) { const a = v.advice[v.advice.length - 1], say = a.kind === 'unsorted' ? 'UNSORTED: no advice' : a.kind === 'low' ? `spending low, ${a.days} days to payday` : a.kind === 'festival' ? `${festRef.current}: goals tin ready` : a.kind === 'short' ? 'short: paid from savings' : a.kind === 'split' ? 'salary split three ways' : `most spent on ${KINDS[a.about!].en}`;
          text(rx, [[PX - 70 * k, PY - H - 26 * k], [PX + 70 * k, PY - H - 26 * k], [PX + 70 * k, PY - H - 12 * k], [PX - 70 * k, PY - H - 12 * k]], say, a.kind === 'unsorted' ? C.line : C.uv, 0.85); } }
      // the calendar: the festival's name, printed (the next on the list by today's date in India; a label, not a figure)
      if (festRef.current) text(sx, quad(A.calHead as Pt[], map), festRef.current, PAPER, 0.62, 700);
      // reveal, the register: the wheel turns to the chute in use; that chute lit, its coin running down it
      if (shown('register')) { const [wx, wy, wr] = A.wheel as number[], [WX, WY] = P([wx, wy]), R = wr * k, cn = v.coins.find((x) => TINS.includes(x.to as never) || TINS.includes(x.from as never)), ci = cn ? TINS.indexOf((TINS.includes(cn.to as never) ? cn.to : cn.from) as never) : -1;
        if (ci >= 0) wheel.target = ci; step(wheel, dt); const an = -Math.PI / 2 + wheel.x * 0.9;
        rx.strokeStyle = C.uv; rx.lineWidth = 2.2 * k; rx.beginPath(); rx.moveTo(WX, WY); rx.lineTo(WX + Math.cos(an) * R * 0.9, WY + Math.sin(an) * R * 0.9); rx.stroke();
        (A.chutes as Pt[][]).forEach((ch, i) => { const pts = ch.map((p) => P(p)); rx.strokeStyle = i === ci && v.mode === 'sorted' ? C.uv : C.mid; rx.lineWidth = (i === ci ? 3 : 1.6) * k; rx.beginPath(); pts.forEach(([a, b], j) => (j ? rx.lineTo(a, b) : rx.moveTo(a, b))); rx.stroke();
          const [ex, ey] = pts[pts.length - 1]; text(rx, [[ex - 30 * k, ey + 4 * k], [ex + 30 * k, ey + 4 * k], [ex + 30 * k, ey + 14 * k], [ex - 30 * k, ey + 14 * k]], v.mode === 'sorted' ? TINS[i].toUpperCase() : 'UNUSED', i === ci ? C.uv : C.line, 0.9, 700);
          if (cn && i === ci) { const [x, y] = along(pts, Math.min(1, cn.p)); rx.fillStyle = C.uv; rx.beginPath(); rx.arc(x, y, 3.5 * k, 0, 7); rx.fill(); } }); }
      // reveal, the tins under UV: each note marked with what it is set aside for; the amount in each
      if (shown('tins')) (A.tins as { front: Pt[] }[]).forEach((t, i) => { const f = quad(t.front, map), tin = TINS[i], amt = v.mode === 'sorted' ? v.tins[tin] : 0;
        const notes = Math.min(5, Math.ceil(amt / 1500)); for (let j = 0; j < notes; j++) { const q = sub(f, 0.12, 0.62 - j * 0.1, 0.88, 0.7 - j * 0.1); rx.fillStyle = C.line; path(rx, q); rx.fill(); rx.fillStyle = C.uv; path(rx, sub(f, 0.6, 0.63 - j * 0.1, 0.84, 0.69 - j * 0.1)); rx.fill(); }
        text(rx, sub(f, 0.02, 0.08, 0.98, 0.22), tin === 'goals' ? festRef.current.toUpperCase() : tin.toUpperCase(), C.uv, 0.9, 700);
        text(rx, sub(f, 0.02, 0.76, 0.98, 0.94), v.mode === 'sorted' ? `₹${rs(amt)}` : 'EMPTY', v.mode === 'sorted' ? C.uv : C.line, 0.9, 700); });
      // reveal, the paper under infrared: the README's own line
      if (shown('edition')) { const pr = quad(A.print as Pt[], map), f = fig('nf.tax'); text(rx, sub(pr, 0, 0, 1, 0.35), `NeuroFin README, line ${f.line}`, C.line, 0.7, 700); text(rx, sub(pr, 0, 0.4, 1, 0.7), f.quote.slice(0, 16), C.uv, 0.8, 700); text(rx, sub(pr, 0, 0.7, 1, 1), f.quote.slice(17), C.uv, 0.8, 700); }
    });
    return () => engine.setPainter('neurofin', null);
  }, []);

  const shows = (show: string) => show === 'any' || show === (mode === 'sorted' ? 'sorted' : 'drawer');
  const live: Seg[] = c.live[view.state].map((sg) => (typeof sg === 'string' ? sg.replace('{festival}', fest) : sg));
  return (
    <Room id="neurofin" m={m} alt={ALT} c={c} live={live} shows={shows} states={[['Day', `${view.day} of 30`]]} controls={<>
      <Segmented label={c.controls.mode} value={mode} onChange={setMode} options={c.modes} />
      <span className="seg" role="group" aria-label={c.controls.hand}>
        <span className="seg-l" aria-hidden="true">{c.controls.hand}</span>
        {(Object.entries(c.picks) as [Pick, string][]).map(([kd, name]) => <button key={kd} className="plate" onClick={() => { sim.current.hand(kd); }}>{name}</button>)}
      </span>
      <button className="plate" onClick={() => { sim.current.payday(); engine.push('neurofin', 'atTill'); }}>{c.controls.payday}</button>
    </>} />
  );
}
