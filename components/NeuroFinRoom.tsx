'use client';
import { useEffect, useRef, useState } from 'react';
import { engine, type Manifest, type Mapper } from '@/lib/engine';
import { createSim, TINS, type Mode, type Pick, type Entry } from '@/lib/neurofin-sim';
import { nextFestival } from '@/lib/festivals';
import type { neurofin as Content, KINDS as Kinds, NfState } from '@/content/neurofin';
import type { Figure } from '@/content/index';
import { C, along, hash, crowd, dust, slip, figure, springEase, type Pt, type Anchor, type Figs, type Who } from '@/lib/sprites';
import { spring, step } from '@/lib/spring';
import { drawSprite, aspectOf } from '@/lib/chalk';
import { loadLedger, inkSprite, inkBudget } from '@/lib/ledger';
import { Room, Segmented } from './Room';
import type { Seg } from '@/content/artc';

const ALT = 'Painted account shop in the evening, seen across the counter: in the middle the clerk\'s sloped desk with a large open ledger, ruled in four columns (kind, particulars, rupees, paid from) and written in ink; beside it the merchant\'s spike and a cash register with brass keys; behind, three tins lettered savings, spending and goals on a ledge, the evening paper folded over the shelf rail and a wall calendar; over the shelves a sign, Accounts & Advice, with the firm\'s name in Gujarati beneath. The clerk, the merchant and the cashier stand behind the counter; errand boys bring bills in from the street.';
const BRASS = '#A9853F', INKC = '#142232', OX = '#6A161B', PAPER = '#E4E9D8', HEAD = '#4A5560', ROUTE = '#2C4A4E';
const NF = new Intl.NumberFormat('en-IN');
const rs = (v: number) => NF.format(Math.round(v));

type Q = [number, number][];
type TinA = { label: string; col: string; dark: string; light: string; front: Pt[]; left: Pt[] | null; right: Pt[] | null; mouth: number[]; aside: [number, number, number] };
type BoyA = { h: number; kind: Who['kind']; cloth: string; cloth2: string; skin: string };
const quad = (q: Pt[] | number[], map: Mapper): Q => (Array.isArray(q[0]) ? (q as Pt[]) : [0, 1, 2, 3].map((i) => [(q as number[])[i * 2], (q as number[])[i * 2 + 1]])).map((p) => map.p(p) as [number, number]);
const bil = (q: Q, u: number, v: number): [number, number] => { const t = [q[0][0] + (q[1][0] - q[0][0]) * u, q[0][1] + (q[1][1] - q[0][1]) * u], b = [q[3][0] + (q[2][0] - q[3][0]) * u, q[3][1] + (q[2][1] - q[3][1]) * u]; return [t[0] + (b[0] - t[0]) * v, t[1] + (b[1] - t[1]) * v]; };
const sub = (q: Q, u0: number, v0: number, u1: number, v1: number): Q => [bil(q, u0, v0), bil(q, u1, v0), bil(q, u1, v1), bil(q, u0, v1)];
const path = (x: CanvasRenderingContext2D, q: Q) => { x.beginPath(); q.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); };
const shift = (q: Q, dx: number, dy: number): Q => q.map(([a, b]) => [a + dx, b + dy]);
const fonts: Record<string, string> = {};
const font = (v: '--f-body' | '--f-display') => fonts[v] || (fonts[v] = getComputedStyle(document.documentElement).getPropertyValue(v).trim() || 'sans-serif');
/** Printed text laid into a painted quad (labels, the calendar, the advice note), shrunk to fit. */
function text(x: CanvasRenderingContext2D, q: Q, s: string, col: string, k = 0.7, weight = 600, align: CanvasTextAlign = 'center', disp = false) {
  const [tl, tr, , bl] = q, bw = 100, bh = (100 * Math.hypot(bl[0] - tl[0], bl[1] - tl[1])) / Math.max(1, Math.hypot(tr[0] - tl[0], tr[1] - tl[1]));
  const fam = font(disp ? '--f-display' : '--f-body');
  x.save(); x.transform((tr[0] - tl[0]) / bw, (tr[1] - tl[1]) / bw, (bl[0] - tl[0]) / bh, (bl[1] - tl[1]) / bh, tl[0], tl[1]);
  let size = bh * k; x.font = `${weight} ${size}px ${fam}`; const m = x.measureText(s).width; if (m > bw * 0.94) { size *= (bw * 0.94) / m; x.font = `${weight} ${size}px ${fam}`; }
  x.fillStyle = col; x.textAlign = align; x.textBaseline = 'middle'; x.fillText(s, align === 'left' ? bw * 0.03 : align === 'right' ? bw * 0.97 : bw / 2, bh / 2 + size * 0.06); x.restore();
}
/** A string in the clerk's hand, written on left to right while `reveal` < 1. */
const ink = (x: CanvasRenderingContext2D, q: Q, s: string, col: string, align: 'left' | 'right' | 'center' = 'left', reveal = 1) => drawSprite(x, q, inkSprite(s, col, aspectOf(q), { align }), reveal);
/** Where an entry's rupees went, as the clerk writes it in the right-hand column. */
const paidFrom = (e: Entry) => (!e.sorted ? (e.kind === 'salary' ? 'into the drawer' : 'drawer') : e.kind === 'salary' ? 'split 3 ways' : e.short ? 'savings (short)' : `${e.from ?? 'spending'} tin`);

export function NeuroFinRoom({ m, c, kinds: KINDS, tax }: { m: Manifest; c: typeof Content; kinds: typeof Kinds; tax: Figure }) {
  const [mode, setMode] = useState<Mode>('sorted'), [fest, setFest] = useState('The festival');
  const [view, setView] = useState<{ state: NfState; day: number }>({ state: 'sorted', day: 1 });
  // warmed up before it is seen: the month's first entries are in the ledger when the iris opens
  const sim = useRef((() => { const x = createSim(); x.advance(9); return x; })());
  const clock = useRef({ base: 0, last: 0 });
  const tick = () => { const k = clock.current, now = performance.now() / 1000; if (!k.last) k.base = now - sim.current.t; else if (now - k.last > 2) k.base += now - k.last; k.last = now; sim.current.advance(Math.max(sim.current.t, now - k.base)); };
  const first = useRef(true), festRef = useRef(''), handed = useRef(new Set<number>());
  // the festival: the next on the fixed list by today's date in India (computed in the browser, so the page is never stale)
  useEffect(() => { const f = nextFestival(); festRef.current = f.name; setFest(f.name); }, []);
  useEffect(() => { sim.current.set({ mode }); if (!first.current) engine.push('neurofin', mode === 'drawer' ? 'atTill' : 'atTins', 0.12); first.current = false; }, [mode]);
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
  // the ledger's hand, fetched once the page is idle and WebGL is drawing (the Still views have a page of entries baked)
  useEffect(() => { const go = () => { engine.whenGpu(loadLedger); }; const id = 'requestIdleCallback' in window ? requestIdleCallback(go) : setTimeout(go, 500); return () => { if ('cancelIdleCallback' in window) cancelIdleCallback(id as number); else clearTimeout(id as number); }; }, []);
  useEffect(() => {
    // events as motion: keys pop and the drawer slides when a bill is rung up, coins arc between the till and the tins, the tins' heaps
    // settle on springs; under one drawer the tins are shoved aside and the drawer stands open on its heap, and Sorted springs it all back
    const heaps = TINS.map(() => spring(0.5, 90, 0.5)), wheel = spring(0, 70, 0.6), aside = spring(0, 60, 0.55), open = spring(0, 80, 0.6), note = spring(1, 140, 0.45);
    const ev = { rung: -1, ringAt: -1e9, wrote: -1, pushAt: -1e9, note: -1, report: 0 };
    let loaded = false, stage: Element | null = null;
    engine.setPainter('neurofin', (sx, rx, map: Mapper, dt, A) => {
      if (!loaded) { loaded = true; loadLedger(); }
      const s = sim.current; tick(); const v = s.view(), k = map.k, P = (p: Pt) => map.p(p), now = performance.now() / 1000, shown = (id: string) => { const o = engine.obj(id); return !!o && (o.on || o.pinned || o.e.x > 0.003); };
      const phone = map.w < map.h;
      inkBudget(3); // at most three new strings lettered per frame: the first frame of the room stays short
      (A.dust as Pt[] | undefined)?.forEach(([x, y, rx0, ry0], i) => { const [X, Y] = P([x, y]); dust(sx, X, Y, rx0 * k, ry0 * k, now + i * 7, 8, '#E8E2C4', 1.5 * k); });
      crowd(sx, A.people as Anchor[], P, k, now, (a) => (a.role === 'boy' ? { hide: true } : undefined), A.figures as Figs);

      // ---- the tins on the ledge, drawn here so they can be shoved aside (one drawer) and spring back (sorted)
      aside.target = v.mode === 'drawer' ? 1 : 0; step(aside, dt); const as = aside.x;
      const tins = A.tins as TinA[], tinAt = (i: number) => { const t = tins[i], f = quad(t.front, map), dx = t.aside[0] * k * as, dy = t.aside[1] * k * as, bc = bil(f, 0.5, 1); return { t, f: shift(f, dx, dy), dx, dy, lean: t.aside[2] * as, bc: [bc[0] + dx, bc[1] + dy] as [number, number] }; };
      const lean = (x: CanvasRenderingContext2D, bc: [number, number], a: number) => { x.translate(bc[0], bc[1]); x.rotate(a); x.translate(-bc[0], -bc[1]); };
      tins.forEach((_, i) => { const { t, f, dx, dy, lean: a, bc } = tinAt(i); sx.save(); lean(sx, bc, a);
        const side = t.left ?? t.right; if (side) { sx.fillStyle = t.dark; path(sx, shift(quad(side, map), dx, dy)); sx.fill(); }
        sx.fillStyle = t.col; path(sx, f); sx.fill();
        sx.globalAlpha = 0.22; sx.strokeStyle = t.dark; sx.lineWidth = 2 * k; for (let j = 0; j < 6; j++) { const u = 0.08 + j * 0.16 + (hash(j, i) - 0.5) * 0.05, [a0, b0] = bil(f, u, 0.18), [a1, b1] = bil(f, u + 0.02, 0.95); sx.beginPath(); sx.moveTo(a0, b0); sx.lineTo(a1, b1); sx.stroke(); } sx.globalAlpha = 1;
        sx.strokeStyle = '#D8BF79'; sx.lineWidth = 2 * k; const [b0x, b0y] = bil(f, 0, 0.1), [b1x, b1y] = bil(f, 1, 0.1); sx.beginPath(); sx.moveTo(b0x, b0y); sx.lineTo(b1x, b1y); sx.stroke();
        const [mx, my] = P(t.mouth as Pt); sx.fillStyle = t.dark; sx.beginPath(); sx.ellipse(mx + dx, my + dy, t.mouth[2] * k, t.mouth[3] * k, 0, 0, 7); sx.fill();
        text(sx, sub(f, 0.06, 0.32, 0.94, 0.64), t.label, PAPER, 0.72, 400, 'center', true);
        // its heap of coins and notes, its height on a spring; under one drawer the tins are bare
        heaps[i].target = v.mode === 'sorted' ? Math.min(1.25, v.shares[i]) : 0; step(heaps[i], dt); const h = Math.max(0, heaps[i].x), rxm = t.mouth[2] * k, rym = t.mouth[3] * k;
        if (h > 0.02) { const n = Math.max(1, Math.round(h * 7)); for (let j = 0; j < n; j++) { const u = (hash(j, i + 1) - 0.5) * 1.3, lift = (1 - Math.abs(u)) * h * rym * 2.4 * hash(j, 7); sx.fillStyle = j % 3 === 0 ? '#C9D7B4' : j % 2 ? '#CDAE62' : BRASS; sx.beginPath(); sx.ellipse(mx + dx + u * rxm * 0.8, my + dy - lift, rxm * 0.24, rym * 0.8, 0, 0, 7); sx.fill(); } }
        sx.restore(); });

      // ---- the ledger: four columns in the clerk's hand. Kind (English, oxblood) and particulars on the left page; the rupees and where
      // they were paid from on the right. Under one drawer the kind is struck through: nothing to sort by.
      const S = (A.slots as number) || 6, lp = quad(A.lpage as Pt[], map), rp = quad(A.rpage as Pt[], map), cell = (q: Q, u0: number, u1: number, r: number) => sub(q, u0, r / S + 0.012, u1, (r + 1) / S - 0.012);
      ink(sx, cell(lp, 0.04, 0.38, 0), 'Kind', HEAD); ink(sx, cell(lp, 0.44, 0.97, 0), 'Particulars', HEAD); ink(sx, cell(rp, 0.04, 0.38, 0), 'Rupees', HEAD); ink(sx, cell(rp, 0.44, 0.97, 0), 'Paid from', HEAD);
      const rows = v.entries.slice(-(S - 1));
      rows.forEach((e, i) => { const r = i + 1, w = e.writing ? Math.min(1, e.age / 1.1) : 1, col = e.kind === 'salary' ? '#175C39' : INKC;
        ink(sx, cell(lp, 0.44, 0.97, r), e.text, col, 'left', w);
        ink(sx, cell(rp, 0.03, 0.37, r), (e.kind === 'salary' ? '+' : '') + rs(e.amount), col, 'right', Math.max(0, w * 1.6 - 0.6));
        if (!e.writing) {
          if (e.sorted) ink(sx, cell(lp, 0.03, 0.38, r), KINDS[e.kind], OX);
          else { const q = cell(lp, 0.06, 0.36, r), [a0, b0] = bil(q, 0, 0.62), [a1, b1] = bil(q, 1, 0.4); sx.strokeStyle = OX; sx.lineWidth = Math.max(2, 3 * k); sx.lineCap = 'round'; sx.beginPath(); sx.moveTo(a0, b0); sx.lineTo(a1, b1); sx.stroke(); }
          ink(sx, cell(rp, 0.44, 0.97, r), paidFrom(e), e.sorted ? ROUTE : OX);
        }
        // the X-ray: the clerk's pencil under the ink, the kind and the tin it was paid from
        if (shown('ledger')) { text(rx, cell(lp, 0.03, 0.38, r), e.sorted ? KINDS[e.kind] : '? no kind', e.sorted ? C.uv : C.line, 0.62, 600, 'left'); text(rx, cell(rp, 0.44, 0.97, r), e.sorted ? `→ ${e.kind === 'salary' ? 'three tins' : e.short ? 'savings' : e.from}` : '→ one pile', e.sorted ? C.uv : C.line, 0.62, 600, 'left'); }
      });
      // a push into the book as an entry is written: every handed-in bill, otherwise now and then
      const writing = rows.find((e) => e.writing && e.age < 0.3);
      if (writing && writing.id !== ev.wrote) { ev.wrote = writing.id; const mine = handed.current.has(writing.id); if (mine || now - ev.pushAt > 7) { ev.pushAt = now; engine.push('neurofin', 'atLedger', mine ? 0.16 : 0.08, mine ? 1.1 : 0.6); } }
      // for the readability test: where the rows are drawn on the page, in viewport pixels (twice a second)
      if (now - ev.report > 0.5) { ev.report = now; stage ??= document.querySelector('[data-stage="neurofin"]'); const sr = stage?.getBoundingClientRect();
        if (sr) { const box = (q: Q) => { const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]); return [sr.left + Math.min(...xs), sr.top + Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)].map((n) => Math.round(n)); };
          (stage as HTMLElement).dataset.ledger = JSON.stringify({ mode: v.mode, ink: INKC, margin: OX, rows: rows.filter((e) => !e.writing).map((e) => { const r = rows.indexOf(e) + 1; return { text: e.text, kind: e.sorted ? KINDS[e.kind] : '', amount: rs(e.amount), rect: box(cell(lp, 0.44, 0.97, r)), kindRect: box(cell(lp, 0.03, 0.38, r)), amountRect: box(cell(rp, 0.03, 0.37, r)) }; }) }); } }

      // ---- the register: the flag shows the last amount rung; keys pop; the drawer slides out on a sale, and under one drawer stands
      // open on the heap of every rupee
      const last = v.entries.filter((e) => !e.writing).slice(-1)[0];
      if (last && last.id !== ev.rung) { ev.rung = last.id; ev.ringAt = now; if (last.kind === 'salary') engine.push('neurofin', 'atTill', 0.1); }
      const ring = now - ev.ringAt, flag = quad(A.flag as Pt[], map);
      if (last) { const up = ring < 0.5 ? springEase(ring / 0.5, 0.35) : 1; sx.save(); path(sx, flag); sx.clip(); sx.translate(0, (1 - up) * (flag[3][1] - flag[0][1])); sx.fillStyle = PAPER; path(sx, flag); sx.fill(); ink(sx, sub(flag, 0.05, 0.1, 0.95, 0.9), `Rs. ${rs(last.amount)}`, INKC, 'center'); sx.restore(); }
      const keys = quad(A.keys as Pt[], map), kd = ring < 0.35 ? Math.sin((ring / 0.35) * Math.PI) : 0;
      if (kd > 0 && last) { const kx = Math.floor(hash(last.id, 2) * 5), [X, Y] = bil(keys, 0.12 + kx * 0.19, 0.25); sx.fillStyle = '#D8BF79'; sx.beginPath(); sx.ellipse(X, Y - kd * 4 * k, 6 * k, 5 * k, 0, 0, 7); sx.fill(); }
      open.target = v.mode === 'drawer' ? 1 : 0; step(open, dt);
      const drw = quad(A.drawer as Pt[], map), dh = drw[3][1] - drw[0][1], slide = Math.max(ring < 1.2 ? Math.sin(Math.min(1, ring / 1.2) * Math.PI) * 0.6 : 0, open.x * 1.3) * dh;
      if (slide > 0.5) {
        // the open drawer: its dark inside, the heap in it (one drawer: every rupee), then its front, pulled out
        sx.fillStyle = '#2E2414'; path(sx, [drw[0], drw[1], [drw[1][0], drw[1][1] + slide], [drw[0][0], drw[0][1] + slide]]); sx.fill();
        const heap = v.mode === 'drawer' ? Math.min(16, Math.ceil(v.drawer / 1800)) * Math.min(1, open.x * 1.2) : 0, wD = drw[1][0] - drw[0][0];
        for (let j = 0; j < heap; j++) { const u = 0.1 + 0.8 * hash(j, 31), lift = (1 - Math.abs(u - 0.5) * 2) * dh * 0.9 * hash(j, 33); sx.fillStyle = j % 3 === 0 ? '#C9D7B4' : j % 2 ? '#CDAE62' : BRASS; sx.beginPath(); sx.ellipse(drw[0][0] + wD * u, drw[0][1] + slide * 0.7 - lift, wD * 0.07, dh * 0.22, 0, 0, 7); sx.fill(); sx.strokeStyle = '#7E6534'; sx.lineWidth = 0.8 * k; sx.stroke(); }
        sx.save(); sx.translate(0, slide); sx.fillStyle = '#7E6534'; path(sx, drw); sx.fill(); sx.fillStyle = BRASS; const [hx, hy] = bil(drw, 0.5, 0.5); sx.fillRect(hx - 6 * k, hy - 1.5 * k, 12 * k, 3 * k); sx.restore();
      }

      // ---- coins in the air: from the till up to a tin on payday, from a tin to the boy for a bill, between tins and drawer on a switch
      const walk = A.walk as Pt[], spot = (w: string): [number, number] => { if (w === 'drawer') return bil(drw, 0.5, 0.3); if (w === 'out') { const [x, y, h] = walk[walk.length - 1]; const [X, Y] = P([x, y - h * 0.9]); return [X, Y]; } const i = TINS.indexOf(w as never), { t, dx, dy } = tinAt(i), [mx, my] = P(t.mouth as Pt); return [mx + dx, my + dy]; };
      v.coins.forEach((cn) => { const p = Math.min(1, cn.p), [x0, y0] = spot(cn.from), [x1, y1] = spot(cn.to), X = x0 + (x1 - x0) * p, Y = y0 + (y1 - y0) * p - Math.sin(p * Math.PI) * 34 * k;
        sx.fillStyle = cn.id % 4 === 0 ? '#C9D7B4' : '#CDAE62'; sx.beginPath(); sx.ellipse(X, Y, 3.6 * k, 2.7 * k, p * 6, 0, 7); sx.fill(); sx.strokeStyle = '#7E6534'; sx.lineWidth = 0.8 * k; sx.stroke(); });

      // ---- the spike: the merchant's notes. The newest stands above it as a card: his advice in ink (sorted), or under one drawer a
      // card stamped UNSORTED in large letters: there is nothing to advise on
      { const [px, py, ph, pw] = A.spike as number[], [PX, PY] = P([px, py]), H = ph * k, W = pw * k;
        v.advice.slice(0, -1).forEach((a, i) => slip(sx, PX, PY - 2 * k - i * 2.6 * k, (hash(a.id, 4) - 0.5) * 0.5, W, PAPER, a.kind === 'unsorted' || a.kind === 'short' ? OX : '#175C39'));
        const a = v.advice[v.advice.length - 1];
        if (a) { if (a.id !== ev.note) { ev.note = a.id; note.x = 0.55; note.v = 0; } note.target = 1; step(note, dt);
          const unsorted = a.kind === 'unsorted' || v.mode === 'drawer', say = unsorted ? 'UNSORTED' : a.kind === 'low' ? `Spending low: ${a.days} days to payday` : a.kind === 'festival' ? `${festRef.current}: the goals tin is ready` : a.kind === 'short' ? 'Short: the rest paid from savings' : a.kind === 'split' ? 'Salary split three ways' : `Most spent on ${KINDS[a.about!]}`;
          const top = Math.min(lp[0][1], lp[1][1], rp[0][1], rp[1][1]), cw = (phone ? 118 : 168) * k, ch = (phone ? 46 : 62) * k, cx = PX, cy = top - ch * 0.5 - 6 * k, sc = Math.max(0.3, note.x), ang = (hash(a.id, 5) - 0.5) * 0.12;
          sx.strokeStyle = INKC; sx.lineWidth = 1.2 * k; sx.beginPath(); sx.moveTo(PX, PY - H); sx.lineTo(cx, cy + ch * 0.5 * sc); sx.stroke(); // its string down to the spike
          sx.save(); sx.translate(cx, cy); sx.rotate(ang); sx.scale(sc, sc);
          sx.fillStyle = PAPER; sx.fillRect(-cw / 2, -ch / 2, cw, ch); sx.strokeStyle = INKC; sx.lineWidth = 1.2 * k; sx.strokeRect(-cw / 2, -ch / 2, cw, ch);
          
          const box = (u0: number, v0: number, u1: number, v1: number): Q => [[-cw / 2 + cw * u0, -ch / 2 + ch * v0], [-cw / 2 + cw * u1, -ch / 2 + ch * v0], [-cw / 2 + cw * u1, -ch / 2 + ch * v1], [-cw / 2 + cw * u0, -ch / 2 + ch * v1]];
          if (unsorted || v.mode === 'drawer') { sx.fillStyle = OX; path(sx, box(0.06, 0.12, 0.94, 0.88)); sx.fill(); text(sx, box(0.08, 0.14, 0.92, 0.86), 'UNSORTED', PAPER, 0.8, 800); }
          else { text(sx, box(0.06, 0.06, 0.94, 0.38), 'Advice', HEAD, 0.75, 700, 'left'); text(sx, box(0.06, 0.4, 0.94, 0.9), say, INKC, 0.62, 600, 'left'); }
          sx.restore(); } }

      // ---- the errand boys: in from the street door at the right, along the front of the counter, to stand before the ledger with a
      // slip; back without it. Two of them, told apart by build, clothes and the way they stand.
      const boysA = A.boys as BoyA[], on = (p: number) => { const [x, y] = along(walk, p), i = Math.min(walk.length - 2, Math.floor(p * (walk.length - 1))), t = p * (walk.length - 1) - i, h = walk[i][2] + (walk[i + 1][2] - walk[i][2]) * t; const [X, Y] = P([x, y]); return [X, Y, h * k] as const; };
      [...v.boys].sort((a, b) => (a.p > 1 ? 2 - a.p : a.p) - (b.p > 1 ? 2 - b.p : b.p)).forEach((b) => { const out = b.p <= 1, moving = b.p < 1 || b.p > 1, [X, Y, h1] = on(out ? Math.min(1, b.p) : Math.max(0, 2 - b.p)), who = boysA[b.who] ?? boysA[0];
        figure(sx, A.figures as Figs, undefined, X + (b.who ? 14 * k : 0), Y, h1 * who.h, { kind: who.kind, pose: moving ? 'walk' : b.who ? 'talk' : 'stand', phase: moving ? b.p * (b.who ? 6 : 8) : undefined, face: out ? -1 : 1, cloth: who.cloth, cloth2: who.cloth2, skin: who.skin, t: now, seed: b.who + 3, chit: out && b.p < 1 ? PAPER : undefined }); });

      // ---- the calendar: the festival's name, printed (the next on the list by today's date in India; a label, not a figure)
      if (festRef.current) text(sx, quad(A.calHead as Pt[], map), festRef.current, PAPER, 0.62, 700);
      // ---- reveal, the register: the wheel turns to the chute in use; that chute lit, its coin running up it to the tin
      if (shown('register')) { const [wx, wy, wr] = A.wheel as number[], [WX, WY] = P([wx, wy]), R = wr * k, cn = v.coins.find((x) => TINS.includes(x.to as never) || TINS.includes(x.from as never)), ci = cn ? TINS.indexOf((TINS.includes(cn.to as never) ? cn.to : cn.from) as never) : -1;
        if (ci >= 0) wheel.target = ci; step(wheel, dt); const an = -Math.PI / 2 + wheel.x * 0.9;
        rx.strokeStyle = C.uv; rx.lineWidth = 2.2 * k; rx.beginPath(); rx.moveTo(WX, WY); rx.lineTo(WX + Math.cos(an) * R * 0.9, WY + Math.sin(an) * R * 0.9); rx.stroke();
        (A.chutes as Pt[][]).forEach((ch, i) => { const pts = ch.map((p) => P(p)); rx.strokeStyle = i === ci && v.mode === 'sorted' ? C.uv : v.mode === 'sorted' ? C.mid : C.line; rx.globalAlpha = v.mode === 'sorted' ? 1 : 0.45; rx.lineWidth = (i === ci ? 3 : 1.6) * k; rx.beginPath(); pts.forEach(([a, b], j) => (j ? rx.lineTo(a, b) : rx.moveTo(a, b))); rx.stroke(); rx.globalAlpha = 1;
          if (cn && i === ci) { const [x, y] = along(pts, Math.min(1, cn.p)); rx.fillStyle = C.uv; rx.beginPath(); rx.arc(x, y, 3.5 * k, 0, 7); rx.fill(); } });
        if (v.mode === 'drawer') { const [ex, ey] = bil(drw, 0.5, 0.5); text(rx, [[ex - 60 * k, ey + 10 * k], [ex + 60 * k, ey + 10 * k], [ex + 60 * k, ey + 26 * k], [ex - 60 * k, ey + 26 * k]], 'CHUTES UNUSED', C.line, 0.9, 700); } }
      // ---- reveal, the tins under UV: each note marked with what it is set aside for; the amount in each
      if (shown('tins')) tins.forEach((_, i) => { const { f, lean: a, bc } = tinAt(i), tin = TINS[i], amt = v.mode === 'sorted' ? v.tins[tin] : 0; rx.save(); lean(rx, bc, a);
        rx.strokeStyle = C.line; rx.lineWidth = 1.6 * k; path(rx, f); rx.stroke();
        const notes = Math.min(5, Math.ceil(amt / 1500)); for (let j = 0; j < notes; j++) { const q = sub(f, 0.12, 0.62 - j * 0.1, 0.88, 0.7 - j * 0.1); rx.fillStyle = C.line; path(rx, q); rx.fill(); rx.fillStyle = C.uv; path(rx, sub(f, 0.6, 0.63 - j * 0.1, 0.84, 0.69 - j * 0.1)); rx.fill(); }
        // shoved together under one drawer they overlap: the labels give way to one line for the three
        if (as < 0.3) { text(rx, sub(f, 0.02, 0.06, 0.98, 0.24), tin === 'goals' ? festRef.current.toUpperCase() : tin.toUpperCase(), C.uv, 0.9, 700); text(rx, sub(f, 0.02, 0.76, 0.98, 0.96), `Rs. ${rs(amt)}`, C.uv, 0.9, 700); }
        rx.restore(); });
      if (shown('tins') && as >= 0.3) { const a0 = tinAt(0).f, a2 = tinAt(2).f; text(rx, [[a0[3][0], a0[3][1] + 4 * k], [a2[2][0], a2[2][1] + 4 * k], [a2[2][0], a2[2][1] + 20 * k], [a0[3][0], a0[3][1] + 20 * k]], 'THREE TINS, ALL EMPTY', C.line, 0.9, 700); }
      // ---- reveal, the paper under infrared: the README's own line
      if (shown('edition')) { const pr = quad(A.print as Pt[], map), f = tax; text(rx, sub(pr, 0, 0, 1, 0.35), `NeuroFin README, line ${f.line}`, C.line, 0.7, 700); text(rx, sub(pr, 0, 0.4, 1, 0.7), f.quote.slice(0, 16), C.uv, 0.8, 700); text(rx, sub(pr, 0, 0.7, 1, 1), f.quote.slice(17), C.uv, 0.8, 700); }
    });
    return () => engine.setPainter('neurofin', null);
  }, []);

  const shows = (show: string) => show === 'any' || show === (mode === 'sorted' ? 'sorted' : 'drawer');
  const fill = (l: Seg[]): Seg[] => l.map((sg) => (typeof sg === 'string' ? sg.replace('{festival}', fest) : sg)), live = fill(c.live[view.state]);
  return (
    <Room id="neurofin" m={m} alt={ALT} c={c} live={live} lives={Object.values(c.live).map(fill)} shows={shows} states={[['Day', `${view.day} of 30`]]} controls={<>
      <Segmented label={c.controls.mode} value={mode} onChange={setMode} options={c.modes} />
      <span className="seg" role="group" aria-label={c.controls.hand}>
        <span className="seg-l" aria-hidden="true">{c.controls.hand}</span>
        {(Object.entries(c.picks) as [Pick, string][]).map(([kd, name]) => <button key={kd} className="plate" onClick={() => { handed.current.add(sim.current.hand(kd)); }}>{name}</button>)}
      </span>
      <button className="plate" onClick={() => { sim.current.payday(); engine.push('neurofin', 'atTill'); }}>{c.controls.payday}</button>
    </>} />
  );
}
