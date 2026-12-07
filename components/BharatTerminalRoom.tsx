'use client';
import { useEffect, useRef, useState } from 'react';
import { engine, type Manifest, type Mapper } from '@/lib/engine';
import { createSim, type Mode } from '@/lib/bharatterminal-sim';
import type { bharatterminal as Content, BtState } from '@/content/bharatterminal';
import { C, along, hash, crowd, dust, springEase, figure, type Pt, type Anchor, type Figs } from '@/lib/sprites';
import { spring, step } from '@/lib/spring';
import { Room, Segmented } from './Room';
import { loadChalk, chalkSprite, chalkBudget, smudgeSprite, drawSprite, aspectOf } from '@/lib/chalk';

const ALT = 'Painted quote hall of a Dalal Street broker\'s office in the evening: a slate quote board in three panels with prices chalked under painted headings, a hanging sign reading Bhav, Quotations, a brass plate under the middle panel saying the prices are invented and not market data, ladders standing between the panels for the chalk boy, a brass-rimmed wall clock, a steel cupboard marked Records, the feed\'s ticker machine under a glass dome on a pedestal with its cable running to the wall, a window onto the building across the street at dusk, a broker reading the evening paper by it, clerks at two desks of ticker machines and telephones, and in the foreground a desk with the evening paper and a coil of ticker tape.';
const BRASS = '#A9853F', RISE = '#6FC58C', FALL = '#E27A78', CHALK = '#E3EADC';

type Q = [number, number][];
const quad = (q: Pt[] | number[], map: Mapper): Q => (Array.isArray(q[0]) ? (q as Pt[]) : [0, 1, 2, 3].map((i) => [(q as number[])[i * 2], (q as number[])[i * 2 + 1]])).map((p) => map.p(p) as [number, number]);
const path = (x: CanvasRenderingContext2D, q: Q) => { x.beginPath(); q.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); };
// a point at (u, v) inside a quad given as TL, TR, BR, BL
const bil = (q: Q, u: number, v: number): [number, number] => { const t = [q[0][0] + (q[1][0] - q[0][0]) * u, q[0][1] + (q[1][1] - q[0][1]) * u], b = [q[3][0] + (q[2][0] - q[3][0]) * u, q[3][1] + (q[2][1] - q[3][1]) * u]; return [t[0] + (b[0] - t[0]) * v, t[1] + (b[1] - t[1]) * v]; };
let FONT = '';
const font = () => FONT || (FONT = getComputedStyle(document.documentElement).getPropertyValue('--f-body').trim() || 'sans-serif');
// text widths at 1 px, summed from per-character widths: prices change every tick, their characters don't (the board redraws every frame)
const W1 = new Map<string, number>();
const width = (x: CanvasRenderingContext2D | null, s: string, weight: number) => { let w = 0; for (const ch of s) { const key = weight + ch; let c = W1.get(key); if (c === undefined) { if (!x) { const cv = document.createElement('canvas').getContext('2d'); if (!cv) return 0; x = cv; } x.font = `${weight} 100px ${font()}`; c = x.measureText(ch).width / 100; W1.set(key, c); } w += c; } return w; };
const CHARS = '0123456789.,:%+−· ABCDEFGHIJKLMNOPQRSTUVWXYZ';
/** Text laid into a painted quad (affine fit), shrunk to fit its width; `reveal` 0..1 writes it on left to right, like chalk. */
function text(x: CanvasRenderingContext2D, q: Q, s: string, col: string, k = 0.7, weight = 600, reveal = 1) {
  const [tl, tr, , bl] = q, bw = 100, bh = (100 * Math.hypot(bl[0] - tl[0], bl[1] - tl[1])) / Math.max(1, Math.hypot(tr[0] - tl[0], tr[1] - tl[1]));
  x.save(); x.transform((tr[0] - tl[0]) / bw, (tr[1] - tl[1]) / bw, (bl[0] - tl[0]) / bh, (bl[1] - tl[1]) / bh, tl[0], tl[1]);
  let size = bh * k; const m = width(x, s, weight) * size; if (m > bw * 0.9) size *= (bw * 0.9) / m; x.font = `${weight} ${size}px ${font()}`;
  if (reveal < 1) { x.beginPath(); x.rect(0, 0, bw * (0.05 + 0.9 * reveal), bh); x.clip(); }
  x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, bw / 2, bh / 2 + size * 0.06); x.restore();
}

export function BharatTerminalRoom({ m, c }: { m: Manifest; c: typeof Content }) {
  const [mode, setMode] = useState<Mode>('blank'), [cut, setCut] = useState(false);
  const [view, setView] = useState<{ state: BtState; board: string; feed: string; chain: string; limited: boolean }>({ state: 'live', board: 'calm', feed: 'feed-live', chain: 'chain-ok', limited: false });
  // warmed up before it is seen: the board is full when the iris opens
  const sim = useRef((() => { const x = createSim(c.simInput); x.advance(6); return x; })());
  // one wall clock for the simulation, stepped by the painter (WebGL) and by the live-line timer (Still, reduced motion); a long gap is skipped
  const clock = useRef({ base: 0, last: 0 });
  const tick = () => { const k = clock.current, now = performance.now() / 1000; if (!k.last) k.base = now - sim.current.t; else if (now - k.last > 2) k.base += now - k.last; k.last = now; sim.current.advance(Math.max(sim.current.t, now - k.base)); };
  const guessedAtRestore = useRef(false), first = useRef(true);
  useEffect(() => { sim.current.set({ mode }); if (!first.current) engine.push('bharatterminal', (m.variants.desktop.anchors.tiles as number[][][])[8][0], 0.08); }, [mode, m]);
  useEffect(() => { const s = sim.current; if (!cut) guessedAtRestore.current = s.view().guesses > 0 && s.view().feed === 'cut'; s.set({ feed: cut ? 'cut' : 'live' }); if (!first.current) engine.push('bharatterminal', 'ticker'); first.current = false; }, [cut]);
  // the live line and the tags follow the simulation, on change only
  useEffect(() => {
    const id = setInterval(() => {
      tick(); const v = sim.current.view(), guess = v.mode === 'guess';
      const state: BtState = v.feed === 'live' && v.limited ? (guess ? 'limited-guess' : 'limited-blank')
        : v.feed === 'cut' ? (!v.spotExpired ? 'cut-wait' : guess ? 'cut-guess' : 'cut-blank')
        : v.sinceBack < 4 ? (guessedAtRestore.current ? 'back-guess' : 'back') : guess ? 'live-guess' : 'live';
      const board = v.guesses > 0 ? 'guessed' : v.blanks > 0 ? 'blank' : 'calm', feed = v.feed === 'live' ? 'feed-live' : 'feed-cut', chain = v.limited || v.chainExpired ? 'chain-limited' : 'chain-ok';
      setView((o) => (o.state === state && o.board === board && o.feed === feed && o.chain === chain && o.limited === v.limited ? o : { state, board, feed, chain, limited: v.limited }));
    }, 250);
    return () => clearInterval(id);
  }, []);
  // measure the board's characters before the room is reached, once the page is idle (after the fonts load)
  useEffect(() => { const go = () => { if (engine.gpu()) loadChalk(); document.fonts.ready.then(() => [600].forEach((w) => width(null, CHARS, w))); }; const id = 'requestIdleCallback' in window ? requestIdleCallback(go) : setTimeout(go, 500); return () => { if ('cancelIdleCallback' in window) cancelIdleCallback(id as number); else clearTimeout(id as unknown as number); }; }, []);
  useEffect(() => {
    // events as motion: the feed lever on a spring, the boy's ladder rolling to the wipe, a refused card swinging under the clock, chalk written on
    const lever = spring(1, 120, 0.45), ev = { wasCut: false, cutAt: -1e9, wasExpired: false, wasLimited: false, limitAt: -1e9, wheel: 0, tape: 0 };
    // per tile: when its price last came back (chalked on), when it ran out (wiped), when the boy chalked its dash (0: not yet)
    const prev: (string | null | undefined)[] = [], changed: number[] = [], wiped: number[] = [], dashed: number[] = [], last: (HTMLCanvasElement | null)[] = [];
    // the chalk boy: p = where along the four ladders (0..3, a ladder at each whole number), y = how far up (a share of the ladder)
    const boy = { p: 2, y: 0, face: -1, writeAt: 0, writing: -1, wanderAt: 6, wander: 2, phase: 0 };
    // the board's chalk font is fetched only when the board is drawn live (idle time on a WebGL tier, or here on a switch from Still;
    // the Still views have their prices baked)
    let chalk = false;
    engine.setPainter('bharatterminal', (sx, rx, map: Mapper, dt, A) => {
      if (!chalk) { chalk = true; loadChalk(); }
      const s = sim.current; tick(); const v = s.view(), k = map.k, P = (p: Pt) => map.p(p), now = performance.now() / 1000;
      if (v.feed === 'cut' && !ev.wasCut) ev.cutAt = now; ev.wasCut = v.feed === 'cut';
      // the moment the last tick runs out, the camera goes to the board
      if (v.spotExpired && !ev.wasExpired && v.feed === 'cut') engine.push('bharatterminal', (A.tiles as number[][][])[1][0], 0.12); ev.wasExpired = v.spotExpired;
      if (v.limited && !ev.wasLimited) { ev.limitAt = now; engine.push('bharatterminal', 'clock'); } ev.wasLimited = v.limited;
      // the hall alive: dust in the lamplight, the clerks and the broker breathing, the runner crossing in front of the feed
      (A.dust as Pt[] | undefined)?.forEach(([x, y, rx0, ry0], i) => { const [X, Y] = P([x, y]); dust(sx, X, Y, rx0 * k, ry0 * k, now + i * 7, 10, '#E8E2C4', 1.6 * k); });
      const walk = A.walk as Pt[];
      crowd(sx, A.people as Anchor[], P, k, now, (a) => { if (a.role === 'walk.r') { const u = (now * 0.05) % 1, e = u < 0.5 ? u * 2 : 2 - u * 2, x = walk[0][0] + (walk[1][0] - walk[0][0]) * (e * e * (3 - 2 * e)); return { dx: x - a.x, phase: now * 1.3, face: u < 0.5 ? 1 : -1, pose: 'walk' }; } }, A.figures as Figs);

      // the board: prices chalked into the windows under the painted headings. A price that runs out is wiped into a haze at once
      // (never left up stale); the chalk boy then climbs beside its column and chalks a small dash, so the gap reads as deliberate.
      // A guess is chalked like a price, its heading stamped GUESSED every time it shows.
      const tiles = A.tiles as number[][][], names = A.names as number[][][], cols = (A.tileGrid as number[])[1];
      chalkBudget(8);
      v.tiles.forEach((t, i) => {
        if (prev[i] !== t.text) { if (t.text === null) { wiped[i] = now; dashed[i] = 0; last[i] = null; } /* a price that ran out is never shown again, not even for a frame */ else { if (prev[i] === null) changed[i] = now; dashed[i] = 0; } prev[i] = t.text; }
        const win = quad(tiles[i], map), asp = aspectOf(win);
        if (t.guessed) { const strip = quad(names[i], map); sx.fillStyle = C.ox; path(sx, strip); sx.fill(); text(sx, strip, 'GUESSED', C.paper, 0.78); sx.strokeStyle = C.ox; sx.lineWidth = Math.max(1.5, 2 * k); path(sx, win); sx.stroke(); }
        if (t.text !== null) { const col = t.row === 0 && t.col < 2 && t.up !== undefined && !t.guessed ? (t.up ? RISE : FALL) : CHALK; last[i] = chalkSprite(t.text, col, asp, { seed: i, rub: 0.3 }) ?? last[i]; drawSprite(sx, win, last[i], Math.min(1, (now - (changed[i] ?? 0)) / 0.22)); }
        else { drawSprite(sx, win, smudgeSprite(CHALK, asp, i)); if (dashed[i]) drawSprite(sx, win, chalkSprite('–', CHALK, asp, { k: 0.8, seed: i % 3, rub: 0.3 }), Math.min(1, (now - dashed[i]) / 0.18)); }
      });
      // the chalk boy works beside the columns, never in front of them: he walks along the floor (his head below the plate) to the
      // ladder next to a wiped column, climbs to its row and chalks the dash, one tile at a time; a dash he hasn't reached in 6 s appears anyway
      { const slots = A.slots as number[][], feet = A.rowFeet as number[], slotOf = (c: number) => (c === 0 ? 0 : c === cols - 1 ? 3 : (c + 1) >> 1);
        const pend = v.tiles.flatMap((t, i) => (t.text === null && wiped[i] !== undefined && !dashed[i] ? [i] : []));
        pend.forEach((i) => { if (now - wiped[i] > 6) dashed[i] = now; });
        let goal: { s: number; row: number; tiles: number[] } | null = null;
        for (const i of pend) { if (dashed[i]) continue; const t = v.tiles[i], s = slotOf(t.col);
          if (!goal || Math.abs(s - boy.p) < Math.abs(goal.s - boy.p) || (s === goal.s && t.row < goal.row)) goal = { s, row: t.row, tiles: [] }; }
        if (goal) goal.tiles = pend.filter((i) => !dashed[i] && slotOf(v.tiles[i].col) === goal!.s && v.tiles[i].row === goal!.row);
        // wandering when there is nothing to chalk: every few seconds to another ladder's foot (not the second: the feed's dome hides it)
        if (!goal && now > boy.wanderAt) { boy.wander = [0, 2, 3][Math.floor(hash(Math.floor(now), 3) * 3)]; boy.wanderAt = now + 7 + hash(Math.floor(now), 5) * 6; }
        const ts = goal ? goal.s : boy.wander, ty = goal ? Math.max(0, feet[goal.row]) : 0, WALK = 0.75, CLIMB = 0.45;
        let pose: 'walk' | 'stand' | 'talk' = 'stand';
        if (Math.abs(boy.p - ts) > 0.002) { if (boy.y > 0) boy.y = Math.max(0, boy.y - CLIMB * dt); else { const d = ts - boy.p; boy.p += Math.sign(d) * Math.min(Math.abs(d), WALK * dt); boy.face = Math.sign(d) || boy.face; boy.phase += dt * 1.6; pose = 'walk'; } boy.writing = -1; }
        else if (Math.abs(boy.y - ty) > 0.002) { const d = ty - boy.y; boy.y += Math.sign(d) * Math.min(Math.abs(d), CLIMB * dt); boy.writing = -1; }
        else if (goal && goal.tiles.length) { const i = goal.tiles[0], left = v.tiles[i].col < (goal.s === 0 ? 0 : goal.s * 2); boy.face = left ? -1 : 1; pose = 'talk';
          if (boy.writing !== i) { boy.writing = i; boy.writeAt = now; } else if (now - boy.writeAt > 0.4) { dashed[i] = now; boy.writing = -1; } }
        boy.p = Math.max(0, Math.min(3, boy.p));
        const s0 = Math.floor(boy.p), s1 = Math.min(3, s0 + 1), u = boy.p - s0, foot = [slots[s0][0] + (slots[s1][0] - slots[s0][0]) * u, slots[s0][1] + (slots[s1][1] - slots[s0][1]) * u];
        const at = slots[Math.round(boy.p)], fx = foot[0] + (at[2] - at[0]) * boy.y, fy = foot[1] + (at[3] - at[1]) * boy.y, [X, Y] = P([fx, fy]);
        // he is behind the clerks' desk and the feed's pedestal: cut out their silhouettes
        sx.save(); sx.beginPath(); sx.rect(-1e4, -1e4, 2e4, 2e4); for (const o of [A.desk, A.pedestal]) if (o) { quad(o as Pt[], map).forEach(([a, b], j) => (j ? sx.lineTo(a, b) : sx.moveTo(a, b))); sx.closePath(); } sx.clip('evenodd');
        figure(sx, A.figures as Figs, 'chalk', X, Y, (A.boyH as number) * k, { kind: 'boy', pose, face: boy.face, skin: '#7A5236', cloth: C.paper, cloth2: '#1F4B55', t: now, seed: 41, phase: boy.phase }); sx.restore(); }

      // the clock: hours and minutes of the (compressed) session; while the exchange refuses, a card swings under it
      { const [cx, cy, cr] = A.clock as number[], [X, Y] = P([cx, cy]), R = cr * k, sec = v.session, hand = (a: number, l: number, w: number) => { sx.strokeStyle = C.ink; sx.lineWidth = w; sx.lineCap = 'round'; sx.beginPath(); sx.moveTo(X, Y); sx.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); sx.stroke(); };
        hand(((sec / 3600) % 12) / 12 * Math.PI * 2 - Math.PI / 2, R * 0.5, Math.max(2, R * 0.07)); hand(((sec / 60) % 60) / 60 * Math.PI * 2 - Math.PI / 2, R * 0.74, Math.max(1.5, R * 0.05));
        sx.fillStyle = BRASS; sx.beginPath(); sx.arc(X, Y, R * 0.07, 0, 7); sx.fill();
        if (v.limited) { const a = now - ev.limitAt, drop = springEase(Math.min(1, a / 0.6), 0.35), sw = Math.sin(a * 6) * 0.35 * Math.exp(-a * 1.2) + Math.sin(now * 1.4) * 0.03;
          sx.save(); sx.translate(X, Y + R * 1.18); sx.rotate(sw); const w = R * 1.25, h = R * 0.5, yy = R * 0.25 + (drop - 1) * R * 0.6;
          sx.strokeStyle = C.ink; sx.lineWidth = 1.2; sx.beginPath(); sx.moveTo(-w * 0.3, 0); sx.lineTo(-w * 0.3, yy); sx.moveTo(w * 0.3, 0); sx.lineTo(w * 0.3, yy); sx.stroke();
          sx.fillStyle = C.ox; sx.fillRect(-w / 2, yy, w, h); text(sx, [[-w / 2, yy], [w / 2, yy], [w / 2, yy + h], [-w / 2, yy + h]], 'REFUSED', C.paper, 0.62); sx.restore(); } }

      // the feed: the lever on the wall plate (up: live, down: cut) and its lamp; the type wheel turns and the tape runs while ticks arrive
      { const [px, py, pr] = A.plate as number[], [X, Y] = P([px, py]), R = pr * k; lever.target = v.feed === 'live' ? 1 : -1; step(lever, dt);
        sx.strokeStyle = BRASS; sx.lineWidth = Math.max(2, R * 0.18); sx.lineCap = 'round'; sx.beginPath(); sx.moveTo(X, Y + R * 0.2); sx.lineTo(X + Math.sin(lever.x * 0.9) * R * 0.2, Y + R * 0.2 - lever.x * R * 0.75); sx.stroke();
        sx.fillStyle = v.feed === 'live' ? RISE : C.ink; sx.beginPath(); sx.arc(X - R * 0.55, Y - R * 0.55, R * 0.16, 0, 7); sx.fill(); }
      const live = v.feed === 'live'; if (live) { ev.wheel += dt * 9; ev.tape += dt * 0.08; }
      const [tx, ty, tr] = A.ticker as number[], [TX, TY] = P([tx, ty]), TR = tr * k;
      for (const [x, col] of [[sx, BRASS], [rx, C.line]] as const) { x.strokeStyle = col; x.lineWidth = Math.max(1, TR * 0.06); for (let i = 0; i < 6; i++) { const a = ev.wheel + (i * Math.PI) / 3; x.beginPath(); x.moveTo(TX, TY); x.lineTo(TX + Math.cos(a) * TR * 0.36, TY + Math.sin(a) * TR * 0.24); x.stroke(); } }
      // the tape: a slip per tick still kept, walking down the paper path; in the reveal each carries how much of its time is left
      const tape = A.tape as Pt[], tp = tape.map((p) => P(p));
      v.tape.forEach((tk, i) => { const u = Math.min(0.98, ((v.tape.length - 1 - i) / 14) + (ev.tape % (1 / 14)) * (live ? 1 : 0)), [X, Y] = along(tp, u);
        if (tk.left > 0) { sx.fillStyle = C.paper; sx.fillRect(X - 3 * k, Y - 1.5 * k, 6 * k, 3 * k); sx.fillStyle = C.ink; sx.fillRect(X - 2 * k, Y - 0.4 * k, 4 * k, 0.8 * k); }
        rx.globalAlpha = tk.left > 0 ? 1 : 0.25; rx.fillStyle = C.line; rx.fillRect(X - 4 * k, Y - 2 * k, 8 * k, 4 * k); if (tk.left > 0) { rx.fillStyle = C.uv; rx.fillRect(X - 4 * k, Y + 2.2 * k, 8 * k * tk.left, 1.6 * k); } rx.globalAlpha = 1; });

      // reveals are drawn only while their object shows them (lamp, focus, tap or Reveal all): the board's back office is most of the frame's text
      const shown = (id: string) => { const o = engine.obj(id); return !!o && (o.on || o.pinned || o.e.x > 0.003); };
      // reveal, the back office: one slot per price. A slip with how much time it has left; empty when it ran out; a guessed slip in UV, labelled
      if (shown('quotes')) v.tiles.forEach((t, i) => { const win = quad(tiles[i], map), [x0, y0] = bil(win, 0.06, 0.15), [x1, y1] = bil(win, 0.94, 0.85);
        if (t.text === null) { text(rx, win, 'NO DATA', C.uv, 0.5); return; }
        if (t.guessed) { rx.fillStyle = C.uv; rx.fillRect(x0, y0, x1 - x0, y1 - y0); text(rx, win, `GUESSED ${t.text}`, C.xray, 0.6); return; }
        rx.fillStyle = C.line; rx.fillRect(x0, y0, (x1 - x0) * 0.7, y1 - y0); text(rx, [[x0, y0], [x0 + (x1 - x0) * 0.7, y0], [x0 + (x1 - x0) * 0.7, y1], [x0, y1]], t.text, C.xray, 0.7);
        if (t.source !== 'label') { rx.fillStyle = C.uv; rx.fillRect(x0 + (x1 - x0) * 0.74, y1 - (y1 - y0) * t.left, (x1 - x0) * 0.2, (y1 - y0) * t.left); } });
      // reveal, the clock: the fetch wheel's time left, and a cross for each refused fetch
      if (shown('wallclock')) { const [cx, cy, cr] = A.clock as number[], [X, Y] = P([cx, cy]), R = cr * k * 0.85, left = Math.max(0, 1 - v.chainAge);
        if (left > 0) { rx.fillStyle = C.uv; rx.beginPath(); rx.moveTo(X, Y); rx.arc(X, Y, R * 0.7, -Math.PI / 2, -Math.PI / 2 + left * Math.PI * 2); rx.closePath(); rx.fill(); }
        v.polls.forEach((p, i) => { if (p.ok) return; const a = -Math.PI / 2 + (i / 6) * Math.PI * 2, px = X + Math.cos(a) * R * 1.15, py = Y + Math.sin(a) * R * 1.15, d = R * 0.1; rx.strokeStyle = C.line; rx.lineWidth = 2 * k; rx.beginPath(); rx.moveTo(px - d, py - d); rx.lineTo(px + d, py + d); rx.moveTo(px + d, py - d); rx.lineTo(px - d, py + d); rx.stroke(); }); }
      // reveal, the cupboard: the live drawer holds the ticks still kept, the history drawer fills a line at a time
      if (shown('almirah')) { const [live0, hist] = (A.drawers as number[][]).map((d) => quad(d, map));
        for (let i = 0; i < Math.min(v.kept, 24); i++) { const [X, Y] = bil(live0, 0.1 + (i % 12) * 0.07, i < 12 ? 0.55 : 0.8); rx.fillStyle = C.line; rx.fillRect(X, Y - 2 * k, 4 * k, 3 * k); }
        const lines = Math.min(6, 1 + (v.history % 7)); for (let i = 0; i < lines; i++) { const [a, b] = bil(hist, 0.12, 0.45 + i * 0.08), [c2, d] = bil(hist, 0.6 + hash(i, 3) * 0.3, 0.45 + i * 0.08); rx.strokeStyle = C.mid; rx.lineWidth = 1.2 * k; rx.beginPath(); rx.moveTo(a, b); rx.lineTo(c2, d); rx.stroke(); } }
    });
    return () => engine.setPainter('bharatterminal', null);
  }, []);

  const shows = (show: string) => show === 'any' || show === view.board || show === view.feed || show === view.chain;
  return (
    <Room id="bharatterminal" m={m} alt={ALT} c={c} live={c.live[view.state]} shows={shows} states={[['Feed', cut ? 'cut' : 'live'], ['Option chain', view.limited ? 'refused' : 'fetched']]} controls={<>
      <Segmented label={c.controls.mode} value={mode} onChange={setMode} options={c.modes} />
      <button className="plate" onClick={() => setCut(!cut)}>{cut ? c.controls.restore : c.controls.cut}</button>
      {/* fires once: stamped while the exchange refuses */}
      <button className="plate once" aria-disabled={view.limited} data-stamped={view.limited} onClick={() => { if (view.limited) return; sim.current.rateLimit(); engine.push('bharatterminal', 'clock'); setView((o) => ({ ...o, limited: true })); }}>{c.controls.limit}</button>
    </>} />
  );
}
