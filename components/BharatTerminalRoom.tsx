'use client';
import { useEffect, useRef, useState } from 'react';
import { engine, type Manifest, type Mapper } from '@/lib/engine';
import { createSim, createBoard, type Mode } from '@/lib/bharatterminal-sim';
import type { bharatterminal as Content, BtState } from '@/content/bharatterminal';
import { C, along, hash, crowd, dust, fan, springEase, figure, STRIDE, type Pt, type Anchor, type Figs } from '@/lib/sprites';
import { createRing, drawRail, type Ring, type RingGeo } from '@/lib/ring';
import { spring, step } from '@/lib/spring';
import { Room, Segmented } from './Room';
import { loadChalk, chalkSprite, chalkBudget, smudgeSprite, drawSprite, drawChalking, aspectOf } from '@/lib/chalk';

const ALT = 'Painted trading hall of a Bombay share bazaar by day, seen from a gallery: tall windows letting in shafts of daylight, slow ceiling fans, dust in the light. On the far wall a slate quote board in three panels lists six Bombay scrips by their old short names (TISCO, Bom. Dyeing, A.C.C., Tata Power, Bom. Burmah, Mahindra) with columns Prev, Last, Change and At, the prices chalked by hand; a hanging sign reads Bhav, Quotations, in rupees, and a brass plate under the middle panel says the prices are invented and not market data. One clerk on a ladder chalks a figure now and then. Below the board, inside a wooden rail, a crowd of brokers in white shirts, dhotis and Gandhi caps, a few in dark coats and caps, each with a small exchange badge, gather around three jobbers with their arms raised, signalling with their palms and fingers and calling out bids; after a deal they scribble on small pads, and torn slips litter the floor. Two clerks on a bench at the edge copy deals into small red books. Three traders talk quietly by the door. A brass-rimmed wall clock, a steel cupboard marked Records with a printed Bhav Copy pinned beside it (its prices invented and labelled so), and the feed\'s ticker machine under a glass dome on a pedestal. In the foreground, the gallery\'s desk with a folded paper and a coil of ticker tape.';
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
  useEffect(() => { const go = () => { engine.whenGpu(loadChalk); document.fonts.ready.then(() => [600].forEach((w) => width(null, CHARS, w))); }; const id = 'requestIdleCallback' in window ? requestIdleCallback(go) : setTimeout(go, 500); return () => { if ('cancelIdleCallback' in window) cancelIdleCallback(id as number); else clearTimeout(id as unknown as number); }; }, []);
  useEffect(() => {
    // events as motion: the feed lever on a spring, the boy's ladder rolling to the wipe, a refused card swinging under the clock, chalk written on
    const lever = spring(1, 120, 0.45), ev = { wasCut: false, cutAt: -1e9, wasExpired: false, wasLimited: false, limitAt: -1e9, wheel: 0, tape: 0 };
    // the board as painted up: what is chalked, and the two clerks who change it by hand (lib/bharatterminal-sim createBoard)
    const board = createBoard(sim.current.view().tiles, false, (m.variants.desktop.anchors.rowFeet as number[]) ?? undefined), sprites: (HTMLCanvasElement | null)[] = [];
    // the trading ring below the boards (lib/ring.ts): one crowd per painting variant (its camera), stepped while the room is drawn;
    // under reduced motion it is never stepped, so it stands as a still tableau (the same one the Still views bake)
    const rings = new Map<unknown, Ring>(), TABLEAU = 12;
    const reduced = () => document.documentElement.classList.contains('rm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
    (window as unknown as { __btBoard?: unknown }).__btBoard = board;
    // the board's chalk font is fetched only when the board is drawn live (idle time on a WebGL tier, or here on a switch from Still;
    // the Still views have their prices baked)
    let chalk = false;
    engine.setPainter('bharatterminal', (sx, rx, map: Mapper, dt, A) => {
      if (!chalk) { chalk = true; loadChalk(); }
      const s = sim.current; tick(); const v = s.view(), k = map.k, P = (p: Pt) => map.p(p), now = performance.now() / 1000;
      if (v.feed === 'cut' && !ev.wasCut) ev.cutAt = now; ev.wasCut = v.feed === 'cut';
      // the moment the last tick runs out, the camera goes to the board
      if (v.spotExpired && !ev.wasExpired && v.feed === 'cut') engine.push('bharatterminal', (A.tiles as number[][][])[3][0], 0.12); ev.wasExpired = v.spotExpired;
      if (v.limited && !ev.wasLimited) { ev.limitAt = now; engine.push('bharatterminal', 'clock'); } ev.wasLimited = v.limited;
      // the hall alive: daylight through the tall windows in slow shafts with dust turning in them, the fans, the ring
      const still = reduced(), clockT = still ? TABLEAU : now;
      (A.shafts as Pt[][] | undefined)?.forEach((q, i) => { const pts = q.map((p) => P(p)); sx.fillStyle = '#F2E2B0'; sx.globalAlpha = 0.1 + (still ? 0 : 0.025 * Math.sin(now * 0.21 + i * 1.7)); sx.beginPath(); pts.forEach(([a, b], j) => (j ? sx.lineTo(a, b) : sx.moveTo(a, b))); sx.closePath(); sx.fill(); sx.globalAlpha = 1; });
      (A.dust as Pt[] | undefined)?.forEach(([x, y, rx0, ry0], i) => { const [X, Y] = P([x, y]); dust(sx, X, Y, rx0 * k, ry0 * k, clockT + i * 7, 16, '#F2E8C8', 1.6 * k); });
      (A.fans as Pt[] | undefined)?.forEach(([x, y, r], i) => { const [X, Y] = P([x, y]); fan(sx, X, Y, r * k, clockT * 0.3 + i); });
      crowd(sx, A.people as Anchor[], P, k, clockT, undefined, A.figures as Figs);
      const geo = A.ring as RingGeo | undefined;
      if (geo) {
        let ring = rings.get(A); if (!ring) { ring = createRing(geo, { brokers: (A.brokers as number) ?? 24 }); for (let i = 0; i < TABLEAU * 30; i++) ring.step(1 / 30); rings.set(A, ring); }
        if (!still) ring.step(dt);
        drawRail(sx, geo, P, k, 'far'); ring.draw(sx, P, k, clockT); drawRail(sx, geo, P, k, 'near');
        (window as unknown as { __ring?: Ring }).__ring = ring;
      }

      // the board: prices chalked into the windows under the painted headings, changed only by hand. A figure whose time runs out is
      // wiped into a haze at once (never left up stale); a new figure waits for its clerk, who climbs to its row, wipes the old one with
      // his duster and chalks the new one stroke by stroke (0.6-1 s). Reduced motion: a quick crossfade. A guess is chalked like a
      // price, its band stamped GUESSED for as long as it shows.
      const tiles = A.tiles as number[][][], names = A.names as number[][][], cols = (A.tileGrid as number[])[1];
      board.step(v.tiles, s.t, still); chalkBudget(8);
      const colOf = (t: { col: number; up?: boolean }) => (t.col === 4 && t.up !== undefined ? (t.up ? RISE : FALL) : CHALK);
      const sprite = (i: number, s2: string | null, guessed: boolean, up?: boolean) => { if (s2 === null) return null; const c = guessed ? CHALK : colOf({ col: v.tiles[i].col, up }), sp = chalkSprite(s2, c, asp(i), { seed: i, rub: 0.3 }); return sp ?? sprites[i]; };
      const winOf = (i: number) => quad(tiles[v.tiles[i].row * cols + v.tiles[i].col], map), asp = (i: number) => aspectOf(winOf(i));
      const hands: ([number, number] | null)[] = [null];
      v.tiles.forEach((t, i) => {
        const b = board.tiles[i], j = b.job, win = winOf(i), ci = board.clerk.tile === i ? 0 : -1;
        if (b.guessed || j?.guessed) { const strip = quad(names[t.row * cols + t.col], map); sx.fillStyle = C.ox; path(sx, strip); sx.fill(); text(sx, strip, 'GUESSED', C.paper, 0.78); }
        if (b.shown !== null && !j) { sprites[i] = sprite(i, b.shown, b.guessed, b.up); drawSprite(sx, win, sprites[i]); return; }
        if (!j) { if (b.wiped > -1e9) drawSprite(sx, win, smudgeSprite(CHALK, asp(i), i)); return; }
        if (j.kind === 'fade') { if (j.was !== null) { sx.globalAlpha = 1 - j.p; drawSprite(sx, win, sprite(i, j.was, b.guessed, b.up)); } sx.globalAlpha = j.p; drawSprite(sx, win, sprite(i, j.to, j.guessed, j.up)); sx.globalAlpha = 1; return; }
        if (j.kind === 'wipe') { // the duster sweeps left to right; the old figure goes under it into a haze
          const old = sprite(i, j.was, b.guessed, b.up), e = j.p; drawSprite(sx, win, smudgeSprite(CHALK, asp(i), i));
          const [a0, b0] = [bil(win, e, 0), bil(win, 1, 1)]; sx.save(); sx.beginPath(); sx.moveTo(...a0); sx.lineTo(...bil(win, 1, 0)); sx.lineTo(...b0); sx.lineTo(...bil(win, e, 1)); sx.closePath(); sx.clip(); drawSprite(sx, win, old); sx.restore();
          const [dx, dy] = bil(win, Math.min(0.92, Math.max(0.08, e)), 0.5 + 0.12 * Math.sin(e * 14)), dw = 9 * k, dh = 6 * k;
          sx.fillStyle = '#2B2622'; sx.fillRect(dx - dw / 2, dy - dh / 2, dw, dh); sx.fillStyle = '#8A8478'; sx.fillRect(dx - dw / 2, dy - dh / 2, dw, dh * 0.3); // the duster: felt under a wooden back
          if (ci >= 0) hands[ci] = [dx, dy]; return; }
        // chalking: stroke by stroke; the chalk in his hand at the writing point
        drawSprite(sx, win, smudgeSprite(CHALK, asp(i), i)); const sp = sprite(i, j.to, j.guessed, j.up), tip = drawChalking(sx, win, sp, j.p);
        sx.fillStyle = C.paper; sx.fillRect(tip[0] - 1.2 * k, tip[1] - 3.5 * k, 2.4 * k, 4 * k); if (ci >= 0) hands[ci] = tip;
      });
      // the board clerk, an exchange employee: up his ladder to the row he works, down and along the floor to the other ladder (his legs
      // driven by the distance walked: no sliding); the hand at work holds the duster or the chalk
      { const slots = A.slots as number[][], hC = ((A.clerkH as number) ?? (A.boyH as number) * 1.25) * k, c = board.clerk, hd = hands[0];
        const s0 = Math.floor(c.pos), s1 = Math.min(slots.length - 1, s0 + 1), f = c.pos - s0, sl = slots[s0].map((v, j) => v + (slots[s1][j] - v) * f);
        const [X, Y] = P([sl[0] + (sl[2] - sl[0]) * c.up, sl[1] + (sl[3] - sl[1]) * c.up]), walking = c.up < 1e-3 && Math.abs(c.pos - Math.round(c.pos)) > 1e-3;
        const toSlot = c.tile >= 0 ? (v.tiles[c.tile].col === 5 ? 3 : 2) : c.pos, face = walking ? (toSlot > c.pos ? 1 : -1) : hd ? Math.sign(hd[0] - X) || -1 : -1;
        const lean = hd ? Math.min(0.35, Math.max(0, (Math.abs(hd[0] - X) - hC * 0.3) / (hC * 0.6))) : 0;
        const gap = Math.abs(P([slots[s1][0], slots[s1][1]])[0] - P([slots[s0][0], slots[s0][1]])[0]) || 1;
        figure(sx, A.figures as Figs, 'clerk', X, Y, hC, { kind: 'shirt', pose: walking ? 'walk' : 'stand', phase: walking ? (c.walked * gap) / (STRIDE * hC) : 0, gait: walking ? 1 : 0, face, lean, grip: hd ?? undefined, skin: '#7A5236', cloth: C.paper, cloth2: '#1F4B55', badge: '#A9853F', t: clockT, seed: 41 });
      }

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
      // the slips stand on each pigeonhole's floor (its bottom edge), a small contact shadow under them: nothing floats
      const slips: number[][] = [];
      if (shown('quotes')) v.tiles.forEach((t) => { const win = quad(tiles[t.row * cols + t.col], map), [x0, y0] = bil(win, 0.06, 0.15), [x1] = bil(win, 0.94, 0.85), fl = bil(win, 0.5, 1)[1], y1 = fl;
        if (t.text === null) { text(rx, win, 'NO DATA', C.uv, 0.5); return; }
        const sw = (x1 - x0) * (t.guessed ? 1 : 0.7), sh = y1 - y0;
        rx.fillStyle = 'rgba(0,0,0,0.45)'; rx.beginPath(); rx.ellipse(x0 + sw / 2, fl, sw * 0.55, Math.max(1, sh * 0.06), 0, 0, 7); rx.fill(); // its shadow on the floor
        if (t.guessed) { rx.fillStyle = C.uv; rx.fillRect(x0, y0, sw, sh); text(rx, [[x0, y0], [x0 + sw, y0], [x0 + sw, y1], [x0, y1]], `GUESSED ${t.text}`, C.xray, 0.6); slips.push([y1, fl]); return; }
        rx.fillStyle = C.line; rx.fillRect(x0, y0, sw, sh); text(rx, [[x0, y0], [x0 + sw, y0], [x0 + sw, y1], [x0, y1]], t.text, C.xray, 0.7); slips.push([y1, fl]);
        if (t.source !== 'label') { rx.fillStyle = C.uv; rx.fillRect(x0 + (x1 - x0) * 0.74, y1 - sh * t.left, (x1 - x0) * 0.2, sh * t.left); } });
      (window as unknown as { __btSlips?: number[][] }).__btSlips = slips; // (tests: each slip's foot and its pigeonhole's floor)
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
