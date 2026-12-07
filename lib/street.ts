// The tram down Dalal Street: between cases the camera rides the intro's tram past painted building fronts (two depths) to the next
// case's building. Its signboard (DOM, .titlecard .tc-board) carries the case's title card; the iris then opens on its doorway.
// Painted in the code painter's language: form-following dabs over paper, the intro's dusk palette, a low sun from behind-left with
// warm rims, a slight perspective (side faces toward the vanishing point), period figures from lib/sprites. Panoramas are painted
// once per stop in idle slices as the stop approaches; each frame only places them and walks the figures.
import { person, flutter, along, SKIN, type Who } from './sprites';

export type Kind = 'telegraph' | 'newspaper' | 'hotel' | 'bank' | 'exchange' | 'shop';
export const STOPS: Record<string, Kind> = { artc: 'telegraph', inferscale: 'newspaper', fleetright: 'hotel', kavachpay: 'bank', bharatterminal: 'exchange', neurofin: 'shop' };
// rhythm (C3 item 5): the street before a peak is busy (lit windows, people on the pavement, level 2); the street after InferScale
// and after KavachPay is quiet (shutters down, nobody about, level 1), so the peaks either side never run back to back
export const BUSY: Record<string, boolean> = { artc: true, inferscale: true, fleetright: false, kavachpay: true, bharatterminal: false, neurofin: true };

type RGB = number[]; type Poly = number[][]; export type Box = { l: number; r: number; t: number; b: number };
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: RGB, b: RGB, t: number) => a.map((v, i) => v + (b[i] - v) * t);
const css = (c: RGB) => `rgb(${c.map((v) => v | 0)})`;
const K = { ink: hex('#13231C'), paper: hex('#D5DFCE'), ox: hex('#7B1F24'), brass: hex('#A9853F'), teal: hex('#1F4B55'), sky: hex('#3E7A80'), green: hex('#175C39'), celadon: hex('#C3D1BC') };
const RIM = mix(K.brass, K.paper, 0.45), LIT = mix(K.brass, K.paper, 0.52), DARK = mix(K.teal, K.ink, 0.35), SHADE = mix(K.teal, K.ink, 0.25);
const WALLS = [K.celadon, K.paper, mix(K.brass, K.paper, 0.45), mix(K.teal, K.celadon, 0.45), mix(K.ox, K.paper, 0.55)];
const rnd = (seed: number) => { let s = (Math.abs(seed | 0) % 2147483646) + 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
let R = rnd(1);

/** Fill a shape with short strokes along angle a (form-following dabs), coloured between lo and hi by tf(x, y) in 0..1, jittered. */
function dabs(x: CanvasRenderingContext2D, poly: Poly, lo: RGB, hi: RGB, tf: (px: number, py: number) => number, a = Math.PI / 2, cell = 5, len = 8, w = 3) {
  const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const N = 9, paths = Array.from({ length: N }, () => new Path2D()), clip = new Path2D();
  poly.forEach(([px, py], i) => (i ? clip.lineTo(px, py) : clip.moveTo(px, py))); clip.closePath();
  x.save(); x.clip(clip); x.fillStyle = css(mix(lo, hi, tf((x0 + x1) / 2, (y0 + y1) / 2))); x.fill(clip);
  for (let py = y0; py < y1 + cell; py += cell) for (let px = x0 + R() * cell; px < x1 + cell; px += cell) {
    const qx = px + (R() - 0.5) * cell, qy = py + (R() - 0.5) * cell, v = tf(qx, qy), t = Math.min(1, Math.max(0, (v === v ? v : 0.5) + (R() - 0.5) * 0.24)), b = a + (R() - 0.5) * 0.5, L = len * (0.6 + R() * 0.7);
    const p = paths[Math.round(t * (N - 1))], c = (Math.cos(b) * L) / 2, s = (Math.sin(b) * L) / 2; p.moveTo(qx - c, qy - s); p.lineTo(qx + c, qy + s);
  }
  x.lineCap = 'round'; x.lineWidth = w; paths.forEach((p, k) => { x.strokeStyle = css(mix(lo, hi, k / (N - 1))); x.stroke(p); }); x.restore();
}
const rect = (l: number, t: number, r: number, b: number): Poly => [[l, t], [r, t], [r, b], [l, b]];
function edge(x: CanvasRenderingContext2D, a: number[], b: number[], c: RGB, w: number) { x.strokeStyle = css(c); x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
/** paper grain over what is painted (keeps transparency) */
let GRAIN: HTMLCanvasElement | undefined;
export function grain(x: CanvasRenderingContext2D) {
  if (!GRAIN) { GRAIN = document.createElement('canvas'); GRAIN.width = GRAIN.height = 96; const g = GRAIN.getContext('2d')!, r = rnd(9); for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? 'rgba(19,35,28,.5)' : 'rgba(213,223,206,.5)'; g.fillRect(r() * 96, r() * 96, 1 + r() * 1.5, 1 + r()); } }
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = 0.09; x.fillStyle = x.createPattern(GRAIN, 'repeat')!; x.fillRect(0, 0, x.canvas.width, x.canvas.height); x.restore();
}

/** A building front in slight perspective: side faces toward the vanishing point (sides first, fronts over them), shade with a warm rim. */
export type Bld = { l: number; r: number; t: number; g: number; u: number; seed: number; lit: number; kind?: Kind; vp: number[]; wall?: RGB };
export function* side(x: CanvasRenderingContext2D, b: Bld) {
  const { l, r, t, g, vp } = b, k = 0.07, P = (px: number, py: number) => [px + (vp[0] - px) * k, py + (vp[1] - py) * k];
  if (r < vp[0]) dabs(x, [[r, t], P(r, t), P(r, g), [r, g]], mix(SHADE, K.ink, 0.35), SHADE, () => 0.5, Math.atan2(vp[1] - t, vp[0] - r), 5, 7, 3); // in shade
  else if (l > vp[0]) { const q = P(l, t); dabs(x, [[l, t], q, P(l, g), [l, g]], mix(SHADE, K.brass, 0.5), mix(LIT, K.paper, 0.2), (_, py) => 1 - ((py - t) / (g - t)) * 0.7, Math.atan2(vp[1] - t, vp[0] - l), 5, 7, 3); edge(x, [l, t], q, RIM, 2.5); } // the sun's side
  yield;
}
export function* front(x: CanvasRenderingContext2D, b: Bld): Generator<void, number> {
  R = rnd(b.seed); const { l, r, t, g, u } = b, w = r - l, wall = b.wall ?? WALLS[Math.floor(R() * WALLS.length)], cell = Math.max(4, u * 0.007);
  const lo = mix(wall, SHADE, 0.62), hi = mix(wall, RIM, 0.25); // the front in shade keeps its colour; the sky lights its top
  dabs(x, rect(l, t, r, g), lo, hi, (_, py) => 0.1 + 0.55 * Math.pow(1 - (py - t) / (g - t), 3), Math.PI / 2, cell, cell * 1.8, cell * 0.6); yield;
  // cornice in shadow, its top caught by the low sun; the left edge rimmed
  dabs(x, rect(l - u * 0.008, t, r + u * 0.008, t + u * 0.022), mix(K.ink, wall, 0.2), mix(wall, K.ink, 0.45), () => 0.5, 0, 3, 6, 2);
  edge(x, [l - u * 0.008, t], [r + u * 0.008, t], RIM, 2.6); edge(x, [l, t], [l, g], mix(RIM, K.ink, 0.35), 1.6);
  // windows: lit warm or dark, shutters, a sill
  const shut = R() < 0.5 ? K.green : K.ox, ww = u * 0.04, wh = u * 0.058, k = b.kind;
  for (let y = t + u * 0.05; y < g - u * 0.2; y += u * 0.1) for (let wx = l + u * 0.04; wx < r - u * 0.06; wx += u * 0.085) {
    if (k && Math.abs(wx + ww / 2 - (l + r) / 2) < u * 0.09 && y > g - u * 0.36) continue;
    const on = R() < b.lit; dabs(x, rect(wx, y, wx + ww, y + wh), on ? mix(LIT, K.brass, 0.4) : DARK, on ? LIT : mix(DARK, K.teal, 0.6), (_, py) => (py - y) / wh, Math.PI / 2, 3, 4, 2);
    x.fillStyle = css(mix(shut, K.ink, 0.25)); x.fillRect(wx - ww * 0.28, y, ww * 0.22, wh); x.fillRect(wx + ww * 1.06, y, ww * 0.22, wh);
    edge(x, [wx - 2, y + wh + 1], [wx + ww + 2, y + wh + 1], mix(RIM, K.ink, 0.45), 1.5);
  }
  yield;
  // ground floor: an arcade of shopfronts, warm inside where people still work
  for (let ax = l + u * 0.03; ax < r - u * 0.08; ax += u * 0.13) { if (k && Math.abs(ax + u * 0.05 - (l + r) / 2) < u * 0.1) continue; const on = R() < b.lit; dabs(x, rect(ax, g - u * 0.12, ax + u * 0.1, g), DARK, on ? LIT : mix(DARK, K.brass, 0.3), (_, py) => (py - (g - u * 0.12)) / (u * 0.12), Math.PI / 2, 3, 5, 2); if (!on) { x.fillStyle = css(mix(K.paper, K.ink, 0.55)); x.fillRect(ax, g - u * 0.12, u * 0.1, u * 0.07); } }
  // what tells the case buildings apart, then the doorway (the iris opens here)
  const cx = (l + r) / 2, I = mix(K.ink, wall, 0.15);
  if (k === 'telegraph') { edge(x, [cx, t], [cx, t - u * 0.09], I, 3); edge(x, [cx - u * 0.05, t - u * 0.07], [cx + u * 0.05, t - u * 0.07], I, 2); edge(x, [cx + u * 0.05, t - u * 0.07], [r + u * 0.3, t - u * 0.02], I, 1); }
  if (k === 'newspaper') [0.72, 0.84].forEach((f, i) => dabs(x, rect(l + w * f, t - u * (0.1 - i * 0.03), l + w * f + u * 0.035, t), mix(wall, K.ink, 0.55), mix(wall, RIM, 0.1), () => 0.4));
  if (k === 'hotel') for (let y = t + u * 0.11; y < g - u * 0.2; y += u * 0.1) edge(x, [l + u * 0.02, y], [r - u * 0.02, y], mix(K.ink, K.brass, 0.25), 3);
  if (k === 'bank') { dabs(x, [[l - u * 0.01, t], [cx, t - u * 0.09], [r + u * 0.01, t]], mix(wall, K.ink, 0.5), mix(wall, RIM, 0.2), (px) => (px - l) / w, 0, 4, 7, 2); edge(x, [l - u * 0.01, t], [cx, t - u * 0.09], RIM, 2.5); for (let i = 0; i < 6; i++) { const px = l + w * (0.07 + i * 0.175); if (Math.abs(px - cx) > u * 0.1) dabs(x, rect(px, g - u * 0.34, px + u * 0.03, g), mix(wall, K.ink, 0.35), mix(K.paper, RIM, 0.3), (qx) => 1 - (qx - px) / (u * 0.03)); } }
  if (k === 'exchange') { const tw = w * 0.32; dabs(x, rect(cx - tw / 2, t - u * 0.15, cx + tw / 2, t), mix(wall, K.ink, 0.55), mix(wall, RIM, 0.2), (_, py) => 1 - (py - t + u * 0.15) / (u * 0.15)); edge(x, [cx - tw / 2, t - u * 0.15], [cx + tw / 2, t - u * 0.15], RIM, 2.5); x.fillStyle = css(mix(K.brass, K.ink, 0.3)); x.beginPath(); x.arc(cx, t - u * 0.075, u * 0.045, 0, 7); x.fill(); x.fillStyle = css(mix(K.paper, K.teal, 0.2)); x.beginPath(); x.arc(cx, t - u * 0.075, u * 0.036, 0, 7); x.fill(); edge(x, [cx, t - u * 0.075], [cx + u * 0.02, t - u * 0.085], K.ink, 2); edge(x, [cx, t - u * 0.075], [cx, t - u * 0.1], K.ink, 1.5); }
  if (k === 'shop') for (let i = 0; i < 9; i++) { const ax = l + (w * i) / 9; dabs(x, [[ax, g - u * 0.2], [ax + w / 9, g - u * 0.2], [ax + w / 9 + u * 0.01, g - u * 0.15], [ax + u * 0.01, g - u * 0.15]], i % 2 ? mix(K.ox, K.ink, 0.3) : mix(K.paper, K.ink, 0.2), i % 2 ? K.ox : K.paper, () => 0.5, 0, 3, 5, 2); }
  if (k) { const dw = Math.max(u * 0.1, 34), dh = u * 0.22; dabs(x, rect(cx - dw / 2 - 5, g - dh - 6, cx + dw / 2 + 5, g), mix(K.ink, wall, 0.2), mix(wall, K.ink, 0.4), () => 0.4); dabs(x, rect(cx - dw / 2, g - dh, cx + dw / 2, g), mix(LIT, K.ox, 0.25), mix(LIT, K.paper, 0.4), (_, py) => (py - g + dh) / dh, Math.PI / 2, 3, 6, 2); edge(x, [cx, g - dh], [cx, g], mix(K.ink, K.brass, 0.3), 2); edge(x, [cx - dw * 0.8, g - 2], [cx + dw * 0.8, g - 2], RIM, 3); }
  yield; return cx;
}

const ease = (t: number) => 1 - (1 - t) ** 2.2; // the tram slows into the stop
/** How far the destination still is to the right (CSS px): the signboard rides the same offset. */
export const slideOf = (ride: number, W: number) => (1 - ease(ride)) * W * 1.6;

export type Painted = { W: number; H: number; s: number; X0: number; F0: number; bg: HTMLCanvasElement; farC: HTMLCanvasElement; near: HTMLCanvasElement; tram: HTMLCanvasElement; door: number[]; ready: boolean; readyAt: number; U: number; g: number; row: Bld[]; dest: Bld; far: number[][]; win?: number[] };
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
const ric = (f: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(() => f(), { timeout: 120 }) : setTimeout(f, 16));

/** Start painting one stop's panoramas in idle slices (never a long task); `ready` turns true when done. */
export function prepare(W: number, H: number, kind: Kind, busy: boolean, stop: number, board: Box): Painted {
  const U = Math.min(H, W * 0.9), X0 = -W * 1.75, F0 = -W * 0.8, s = Math.min(devicePixelRatio || 1, 2, 4096 / (W * 2.85)), g = H * 0.84, vp = [W / 2, H * 0.5];
  // the layout is decided at once (cheap), so the quick sketch and the painting agree and the crossfade does not jump
  const far: number[][] = [];
  for (let i = 0, bx = F0; bx < W * 1.05; i++) { const r = rnd(7 + stop * 13 + i * 173), bw = U * (0.16 + r() * 0.16), bh = H * (0.3 + r() * 0.24); far.push([bx, bw, bh, 7 + stop * 13 + i * 173]); bx += bw; }
  const pad = Math.max(U * 0.06, 16), fl = board.l - pad, fr = board.r + pad, lit = busy ? 0.34 : 0.1, row: Bld[] = [];
  for (let i = 0, bx = fl; bx > X0 && i < 60; i++) { const sd = 31 + stop * 997 + i * 131, r = rnd(sd), bw = U * (0.3 + r() * 0.25); row.push({ l: bx - bw, r: bx, t: g - H * (0.42 + r() * 0.3), g, u: U, seed: sd, lit, vp }); bx -= bw; }
  for (let i = 0, bx = fr; bx < W * 1.1 && i < 40; i++) { const sd = 77 + stop * 991 + i * 137, r = rnd(sd), bw = U * (0.3 + r() * 0.25); row.push({ l: bx, r: bx + bw, t: g - H * (0.42 + r() * 0.3), g, u: U, seed: sd, lit, vp }); bx += bw; }
  const dest: Bld = { l: fl, r: fr, t: Math.max(H * 0.06, board.t - H * 0.09), g, u: U, seed: 5 + stop, lit: busy ? 0.4 : 0.15, kind, vp, wall: kind === 'bank' || kind === 'exchange' ? K.paper : undefined };
  const P: Painted = { W, H, s, X0, F0, U, g, row, dest, far, bg: cv(W * s, H * s), farC: cv(W * 1.85 * s, H * s), near: cv(W * 2.85 * s, H * s), tram: cv(Math.min(W * 0.34, U * 0.58) * s, U * 0.36 * s), door: [(fl + fr) / 2, g - U * 0.11], ready: false, readyAt: 0 };
  const gen = paint(P, busy, stop);
  const done = () => { P.ready = true; P.readyAt = performance.now(); };
  const step = () => { const end = performance.now() + 9; try { while (performance.now() < end) if (gen.next().done) return done(); } catch (e) { console.error('[street]', e); return done(); } ric(step); };
  ric(step); return P;
}

function* paint(P: Painted, busy: boolean, stop: number) {
  const { W, H, s, X0, F0, U, g } = P, vp = [W / 2, H * 0.5], dk = 1 - stop * 0.05;
  // sky: dusk, deepening a little at each stop; warm low near the vanishing point
  let x = P.bg.getContext('2d')!; x.setTransform(s, 0, 0, s, 0, 0); R = rnd(3 + stop);
  const top = mix(mix(K.teal, K.ink, 0.35), K.ink, 1 - dk), hor = mix(mix(K.sky, LIT, 0.4), K.teal, 1 - dk);
  for (let b = 0; b < 4; b++) { const y0 = (g * b) / 4, y1 = (g * (b + 1)) / 4; dabs(x, rect(0, y0, W, y1 + 2), top, hor, (px, py) => Math.pow(Math.max(0, py) / g, 1.6) * (1 - (Math.abs(px - vp[0]) / W) * 0.5), 0.08, 6, 9, 4); yield; }
  // long dusk clouds: dark above, their undersides warm from the low sun (as in the intro)
  for (let i = 0; i < 3; i++) { const cy = H * (0.1 + i * 0.09 + R() * 0.04), cx = W * (0.15 + R() * 0.7), cw = W * (0.22 + R() * 0.2), ch = H * 0.028;
    dabs(x, [[cx - cw / 2, cy], [cx - cw * 0.3, cy - ch], [cx + cw * 0.25, cy - ch * 1.2], [cx + cw / 2, cy], [cx + cw * 0.3, cy + ch * 0.7], [cx - cw * 0.3, cy + ch * 0.6]], mix(top, K.ink, 0.2), mix(RIM, K.ox, 0.15), (_, py) => (py - cy + ch) / (ch * 1.9), 0.05, 4, 10, 3); } yield;
  // pavement in the last light, the road in shade with the tram lines
  dabs(x, rect(0, g, W, g + U * 0.05), mix(SHADE, K.paper, 0.2), mix(LIT, K.paper, 0.3), (px) => 1 - Math.abs(px - vp[0]) / W, 0, 5, 10, 3); edge(x, [0, g + U * 0.05], [W, g + U * 0.05], RIM, 2);
  dabs(x, rect(0, g + U * 0.05, W, H), mix(K.ink, K.teal, 0.3), mix(K.teal, K.sky, 0.25), (_, py) => 0.6 - ((py - g) / (H - g)) * 0.5, 0, 6, 14, 4);
  for (const ry of [0.1, 0.15]) { edge(x, [0, g + U * ry], [W, g + U * ry], mix(K.brass, K.ink, 0.35), 3); edge(x, [0, g + U * ry - 1.5], [W, g + U * ry - 1.5], RIM, 1); }
  grain(x); yield;
  // far row: buildings in the dusk haze, a few windows lit
  x = P.farC.getContext('2d')!; x.setTransform(s, 0, 0, s, -F0 * s, 0);
  for (let i = 0; i < P.far.length; i++) {
    const [bx, bw, bh, sd] = P.far[i]; R = rnd(sd); R(); R(); const t = g - bh;
    dabs(x, rect(bx, t, bx + bw - 2, g), mix(K.teal, K.sky, 0.15), mix(K.sky, RIM, 0.3), (_, py) => 0.55 - ((py - t) / bh) * 0.45, Math.PI / 2, 5, 8, 3);
    edge(x, [bx, t], [bx + bw - 2, t], mix(RIM, K.sky, 0.3), 1.6);
    for (let wy = t + U * 0.04; wy < g - U * 0.08; wy += U * 0.06) for (let wx = bx + U * 0.025; wx < bx + bw - U * 0.04; wx += U * 0.05) if (R() < (busy ? 0.22 : 0.08)) { x.fillStyle = css(mix(LIT, K.sky, 0.25)); x.fillRect(wx, wy, U * 0.016, U * 0.024); }
    if (i % 3 === 2) yield;
  }
  grain(x); yield;
  // near row: fillers either side of the case's building, which stands centred at arrival under its signboard
  x = P.near.getContext('2d')!; x.setTransform(s, 0, 0, s, -X0 * s, 0);
  const { row, dest } = P;
  for (const b of [...row, dest]) yield* side(x, b);
  for (const b of row) yield* front(x, b);
  P.door = [yield* front(x, dest), g - U * 0.11];
  grain(x); yield;
  // the tram, three-quarter view: its long side toward us, its front turned toward the street ahead
  x = P.tram.getContext('2d')!; x.setTransform(s, 0, 0, s, 0, 0); R = rnd(11);
  const tw = P.tram.width / s, th = P.tram.height / s, fw = tw * 0.14, sw = tw - fw, b0 = th * 0.92;
  dabs(x, rect(0, th * 0.16, sw, th * 0.5), mix(K.paper, K.ink, 0.3), mix(K.paper, RIM, 0.3), (_, py) => 1 - (py - th * 0.16) / (th * 0.34), 0, 4, 8, 3);
  dabs(x, rect(0, th * 0.5, sw, b0), mix(K.ox, K.ink, 0.45), mix(K.ox, K.brass, 0.3), (_, py) => 1 - (py - th * 0.5) / (b0 - th * 0.5), 0, 4, 8, 3);
  dabs(x, [[sw, th * 0.16], [tw, th * 0.24], [tw, b0 - th * 0.05], [sw, b0]], mix(K.ox, K.ink, 0.6), mix(K.ox, K.ink, 0.25), () => 0.5, Math.PI / 2, 4, 6, 3);
  for (let i = 0; i < 6; i++) { const wx = sw * (0.05 + i * 0.158); dabs(x, rect(wx, th * 0.21, wx + sw * 0.11, th * 0.44), mix(LIT, K.brass, 0.4), LIT, (_, py) => (py - th * 0.21) / (th * 0.23), Math.PI / 2, 3, 4, 2); }
  edge(x, [0, th * 0.16], [sw, th * 0.16], RIM, 2.5); edge(x, [sw, th * 0.16], [tw, th * 0.24], RIM, 2); edge(x, [0, th * 0.5], [sw, th * 0.5], mix(K.brass, K.ink, 0.2), 3);
  dabs(x, rect(sw * 0.05, th * 0.08, sw * 0.95, th * 0.16), mix(K.ink, K.teal, 0.3), mix(K.teal, K.sky, 0.3), () => 0.4, 0, 3, 6, 2);
  grain(x);
}

const KINDS: Who['kind'][] = ['kurta', 'shirt', 'sari', 'jacket', 'boy', 'shirt', 'kurta'];
const CLOTH = ['#D5DFCE', '#1F4B55', '#7B1F24', '#C9B78A', '#175C39'];
/** One frame of the ride: ride 0 = far up the street, 1 = arrived; t in seconds walks the figures; a = the arrival (0..1, by scroll).
 *  Returns the doorway's centre. */
export function drawStreet(x: CanvasRenderingContext2D, P: Painted, ride: number, t: number, busy: boolean, fade = true, a = 0): number[] {
  const { W, H, s, X0, F0, U, g } = P, slide = slideOf(ride, W), rock = a > 0 && a < 0.16 ? U * 0.006 * Math.sin((a / 0.16) * Math.PI * 2) * (1 - a / 0.16) : 0;
  // never a blank frame: until the painting is ready (a fast scroll can outrun the idle slices) a quick flat sketch of the same
  // street stands in, and the painting crossfades over it (a cut when motion is reduced or on the Still tier)
  const k = !P.ready ? 0 : fade ? Math.min(1, (performance.now() - P.readyAt) / 400) : 1;
  if (k < 1) sketch(x, P, slide, ride);
  if (k > 0) {
    x.globalAlpha = k;
    x.drawImage(P.bg, 0, 0, W, H);
    x.drawImage(P.farC, F0 + slide * 0.45, 0, P.farC.width / s, H);
    x.drawImage(P.near, X0 + slide, 0, P.near.width / s, H);
    // people on the pavement, walking a little faster than the street slides (busy streets only)
    if (busy) for (let i = 0; i < 7; i++) {
      const dir = i % 3 ? 1 : -1, wx = (((((i * 0.37 + 0.11) * W * 2.2 + slide + dir * t * U * 0.05) % (W * 1.4)) + W * 1.4) % (W * 1.4)) - W * 0.2;
      person(x, wx, g + U * 0.035, U * (0.15 + (i % 3) * 0.01), { kind: KINDS[i], pose: 'walk', face: dir, phase: (t * 0.9 + i * 0.3) % 1, cloth: CLOTH[i % 5], cloth2: CLOTH[(i + 2) % 5], skin: SKIN[i % 4], seed: i, t });
    }
    // the tram holds at the left (the camera rides it); its wheels turn with the distance run
    const tw = P.tram.width / s, th = P.tram.height / s, tl = W * 0.03 + rock, tt = g + U * 0.14 - th;
    edge(x, [tl + tw * 0.55, tt + th * 0.08], [tl + tw * 0.3, H * 0.09], K.ink, 2); edge(x, [0, H * 0.09], [W, H * 0.09], mix(K.ink, K.teal, 0.3), 1.5);
    x.drawImage(P.tram, tl, tt, tw, th);
    const r = th * 0.1, a = ((1 - ride) * W * 1.6) / r;
    for (const wx of [tl + tw * 0.16, tl + tw * 0.7]) { x.fillStyle = css(K.ink); x.beginPath(); x.arc(wx, tt + th * 0.93, r, 0, 7); x.fill(); x.strokeStyle = css(mix(K.brass, K.ink, 0.2)); x.lineWidth = 1.5; x.beginPath(); for (let i = 0; i < 3; i++) { const b = a + (i * Math.PI) / 3; x.moveTo(wx - Math.cos(b) * r * 0.8, tt + th * 0.93 - Math.sin(b) * r * 0.8); x.lineTo(wx + Math.cos(b) * r * 0.8, tt + th * 0.93 + Math.sin(b) * r * 0.8); } x.stroke(); }
    x.globalAlpha = 1;
  }
  arrive(x, P, a, slide, rock, busy);
  return [P.door[0] + slide, P.door[1]];
}

// ---------- the arrival (Part C): scrubbed by scroll, never by the clock, so it runs backwards on the way up ----------
// a 0-0.16 the tram settles · 0.07-0.28 its door folds open · 0.28-0.45 the Investigator steps down · 0.45-0.82 crosses to the door
// (on busy streets a passer-by steps aside) · 0.8-0.95 pushes it open, warm light across the pavement · then the iris (engine).
// One small touch per case. Reduced motion and Still: a = 1, one frame at the open door.
const cl = (v: number) => Math.min(1, Math.max(0, v)), sm = (v: number) => v * v * (3 - 2 * v);
const MANILA = '#C9B78A', WOOD = mix(K.ox, K.ink, 0.45), INV: Who = { kind: 'jacket', cloth: '#D5DFCE', cloth2: '#A9853F', skin: SKIN[1], seed: 3, file: MANILA };
type Fig = [number, number, number, Who, number?]; // feet x, y, height, look, the slip's lift (newsboy)
function arrive(x: CanvasRenderingContext2D, P: Painted, a: number, slide: number, rock: number, busy: boolean) {
  const { W, U, g, s } = P, k = P.dest.kind, B = (a0: number, a1: number) => cl((a - a0) / (a1 - a0));
  const dX = P.door[0] + slide, dw = Math.max(U * 0.1, 34), dh = U * 0.22;
  const tw = P.tram.width / s, th = P.tram.height / s, tl = W * 0.03 + rock, tt = g + U * 0.14 - th, sw = tw * 0.86;
  const x0 = tl + sw * 0.83, x1 = tl + sw * 0.955, y0 = tt + th * 0.19, y1 = tt + th * 0.92, dc = (x0 + x1) / 2, f = sm(B(0.07, 0.28));
  const rect = (l: number, t: number, r: number, b: number, c: RGB) => { x.fillStyle = css(c); x.fillRect(l, t, r - l, b - t); };
  // the tram's door: two leaves folding back to the lit inside; the Investigator waits in the doorway
  rect(x0, y0, x1, y1, mix(mix(LIT, K.brass, 0.5), K.ink, 0.3));
  // the Investigator is drawn a little larger than the crowd (more so on phones) so he never gets lost in it
  const big = W < 600 ? 1.3 : 1.15, hR = U * 0.17 * big, hP = U * 0.145 * big, yR = g + U * 0.165, inv = { ...INV };
  if (a < 0.28 && f > 0.25) { x.save(); x.beginPath(); x.rect(x0, y0, x1 - x0, y1 - y0); x.clip(); person(x, dc, y1, hR, inv); x.restore(); }
  const lw = ((x1 - x0) / 2) * (1 - 0.82 * f);
  for (const [l, r] of [[x0, x0 + lw], [x1 - lw, x1]]) { rect(l, y0, r, y1, mix(K.ox, K.ink, 0.3)); if (r - l > 4) rect(l + 2, y0 + th * 0.04, r - 2, y0 + th * 0.24, mix(LIT, K.brass, 0.35)); edge(x, [(l + r) / 2, y0], [(l + r) / 2, y1], mix(RIM, K.ink, 0.4), 1); }
  if (f > 0) rect(x0 - 2, y1, x1 + 2, y1 + th * 0.07 * f, K.ink);
  // the building's door: shut until pushed (the errand boy opens it at the shop, the runner at the exchange), then the light spills out
  const o = sm(k === 'shop' ? B(0.62, 0.74) : k === 'exchange' ? B(0.7, 0.8) : B(0.8, 0.95));
  if (o > 0) { x.globalAlpha = o; rect(dX - dw / 2, g - dh, dX + dw / 2, g, mix(LIT, K.paper, 0.35)); x.fillStyle = css(mix(LIT, K.brass, 0.35)); x.globalAlpha = 0.7 * o; x.beginPath(); x.moveTo(dX - dw / 2, g); x.lineTo(dX + dw / 2, g); x.lineTo(dX + dw * 1.05, g + U * 0.05); x.lineTo(dX - dw * 1.05, g + U * 0.05); x.closePath(); x.fill(); x.globalAlpha = 1; }
  const dl = (dw / 2) * (1 - 0.85 * o);
  for (const [l, r] of [[dX - dw / 2, dX - dw / 2 + dl], [dX + dw / 2 - dl, dX + dw / 2]]) { rect(l, g - dh, r, g, WOOD); if (r - l > 6) { edge(x, [l + 3, g - dh * 0.92], [r - 3, g - dh * 0.92], mix(RIM, K.ink, 0.45), 1.5); edge(x, [l + 3, g - dh * 0.5], [r - 3, g - dh * 0.5], mix(RIM, K.ink, 0.45), 1.5); } }
  if (o < 0.5) { x.fillStyle = css(K.brass); for (const q of [-1, 1]) { x.beginPath(); x.arc(dX + q * dw * 0.08, g - dh * 0.45, Math.max(1.5, U * 0.004), 0, 7); x.fill(); } }
  if (k === 'bank') { // the brass grille slides aside before the door is pushed
    const q = sm(B(0.62, 0.76)); x.save(); x.beginPath(); x.rect(dX - dw / 2, g - dh, dw, dh); x.clip(); x.strokeStyle = css(mix(K.brass, K.paper, 0.15)); x.lineWidth = 2; x.beginPath();
    for (let i = 0; i <= 6; i++) { const gx = dX - dw / 2 + (dw * i) / 6 + q * dw; x.moveTo(gx, g - dh); x.lineTo(gx, g); x.moveTo(gx, g - dh); x.lineTo(gx + dw / 6, g - dh / 2); x.lineTo(gx, g); }
    x.stroke(); x.restore();
  }
  if (k === 'hotel') { // one more room taken: a window lights as the Investigator crosses
    if (!P.win) P.win = darkWindow(P.dest);
    const [wx, wy] = P.win, al = B(0.58, 0.64), l = wx + slide, r = l + U * 0.04; // dark until then, whatever the painting chose
    rect(l, wy, r, wy + U * 0.058, DARK); if (al > 0) { x.globalAlpha = al; rect(l, wy, r, wy + U * 0.058, LIT); rect(l, wy + U * 0.04, r, wy + U * 0.058, mix(LIT, K.brass, 0.4)); x.globalAlpha = 1; }
  }
  // who is on the pavement, nearest the camera last
  const figs: Fig[] = [], gp = g + U * 0.012; let me: Fig | undefined;
  if (a >= 0.28) {
    const pk = (pts: number[][], u: number, h: number) => { const L = pts.slice(1).reduce((d, q, i) => d + Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]), 0), [px, py] = along(pts, u); return [px, py, (u * L) / (h * 0.85)]; };
    const step = [[dc, y1], [dc + U * 0.03, y1 + th * 0.06], [dc + U * 0.07, yR]], walk = [[dc + U * 0.07, yR], [(dc + dX) / 2, g + U * 0.06], [dX - dw * 0.6, g + U * 0.02]];
    let fx: number, fy: number, ph: number, h: number;
    if (a < 0.45) { [fx, fy, ph] = pk(step, B(0.28, 0.45), hR); h = hR; }
    else if (a < 0.82) { const u = B(0.45, 0.82); [fx, fy, ph] = pk(walk, u, hR); h = hR + (hP - hR) * u; }
    else { const u = sm(B(0.84, 1)); fx = dX - dw * 0.6 + dw * 0.6 * u; fy = g + U * 0.02 - U * 0.016 * u; ph = u * 1.2; h = hP * (1 - 0.05 * u); }
    const pushing = k !== 'shop' && k !== 'exchange' && a > 0.79 && a < 0.9;
    me = [fx, fy, h, { ...inv, pose: pushing ? 'talk' : a > 0.98 || (a > 0.79 && a < 0.84) ? 'stand' : 'walk', phase: ph, chit: k === 'telegraph' && a > 0.84 ? '#D5DFCE' : undefined }];
  }
  if (busy && a > 0) { // the passer-by: walks in, steps back toward the shopfront to let the Investigator by, turns to watch
    const xs = dc + (dX - dc) * 0.7, w = sm(B(0, 0.5)), q = sm(B(0.5, 0.62)), px = xs + W * 0.6 * (1 - w), py = g + U * 0.03 - U * 0.026 * q;
    figs.push([px, py, U * 0.15 - U * 0.01 * q, { kind: 'kurta', cloth: '#D5DFCE', cloth2: '#1F4B55', skin: SKIN[0], seed: 21, face: a > 0.72 ? 1 : -1, pose: a < 0.62 ? 'walk' : 'stand', phase: (W * 0.6 * w + U * 0.03 * q) / (U * 0.13) }]);
  }
  if (k === 'telegraph') figs.push([dX + dw * 0.9, gp, U * 0.145, { kind: 'shirt', cloth: MANILA, cloth2: '#1F4B55', skin: SKIN[2], seed: 31, face: -1, pose: a > 0.68 && a < 0.84 ? 'talk' : 'stand', chit: a < 0.84 ? '#D5DFCE' : undefined }]);
  if (k === 'newspaper') figs.push([dX + dw * 1.0, gp, U * 0.12, { kind: 'boy', cloth: '#D5DFCE', cloth2: '#7B1F24', skin: SKIN[3], seed: 41, face: -1, pose: 'talk' }, sm(B(0.5, 0.7))]);
  if (k === 'exchange' && a > 0.74) { const u = sm(B(0.74, 1)); figs.push([dX + U * 0.5 * u, g + U * 0.03 * u + U * 0.004, U * 0.145, { kind: 'shirt', cloth: '#D5DFCE', cloth2: '#13231C', skin: SKIN[0], seed: 51, face: 1, pose: 'walk', phase: u * 4, chit: '#D5DFCE' }]); }
  if (k === 'shop' && a > 0.6) { const u = sm(B(0.6, 0.74)); figs.push([dX + dw * 0.5 * u, g + U * 0.004 + U * 0.008 * u, U * 0.12, { kind: 'boy', cloth: '#D5DFCE', cloth2: '#175C39', skin: SKIN[1], seed: 61, face: -1, pose: u < 1 ? 'walk' : 'talk', phase: u * 1.5 }]); }
  // everyone else by depth, then the Investigator over them all: passers-by go behind him or step aside, never across him
  figs.sort((p, q) => p[1] - q[1]); if (me) figs.push(me);
  for (const [fx, fy, h, w, lift] of figs) {
    person(x, fx, fy, h, w);
    if (lift !== undefined) flutter(x, fx - h * 0.2, fy - h * (0.66 + 0.3 * lift), h * 0.36, h * 0.3, a * 9, 2, '#D5DFCE', '#13231C');
  }
}
/** A window of the case's building, right of the door (on front()'s grid). */
function darkWindow(b: Bld): number[] {
  const { l, r, t, g, u } = b, n = Math.max(1, Math.floor((r - l - u * 0.1) / (u * 0.085))), i = Math.max(0, Math.floor((g - u * 0.42 - t - u * 0.05) / (u * 0.1)));
  return [l + u * 0.04 + Math.floor(n * 0.75) * u * 0.085, t + u * 0.05 + i * u * 0.1]; // the row just above the ground floor, clear of the signboard
}

/** Is the painting still crossfading over the sketch (redraw every frame until it is not)? */
export const fading = (P: Painted) => !P.ready || performance.now() - P.readyAt < 420;

/** The quick stand-in: the same street in flat inks (the Still tier's language), cheap enough for any frame. */
function sketch(x: CanvasRenderingContext2D, P: Painted, slide: number, ride: number) {
  const { W, H, U, g } = P;
  x.fillStyle = css(mix(K.teal, K.ink, 0.3)); x.fillRect(0, 0, W, g * 0.5); x.fillStyle = css(mix(K.teal, K.sky, 0.45)); x.fillRect(0, g * 0.5, W, g * 0.5 + 1);
  x.fillStyle = css(mix(K.teal, K.sky, 0.2));
  for (const [bx, bw, bh] of P.far) { const l = bx + slide * 0.45; if (l < W && l + bw > 0) x.fillRect(l, g - bh, bw - 2, bh); }
  const win = new Path2D(), lit = new Path2D();
  for (const b of [...P.row, P.dest]) {
    const l = b.l + slide, r = b.r + slide; if (r < 0 || l > W) continue;
    const wall = b.wall ?? WALLS[Math.abs(b.seed) % WALLS.length]; x.fillStyle = css(mix(wall, SHADE, 0.45)); x.fillRect(l, b.t, r - l, g - b.t);
    x.fillStyle = css(RIM); x.fillRect(l - U * 0.008, b.t, r - l + U * 0.016, 2.5);
    const rr = rnd(b.seed);
    for (let y = b.t + U * 0.05; y < g - U * 0.2; y += U * 0.1) for (let wx = l + U * 0.04; wx < r - U * 0.06; wx += U * 0.085) (rr() < b.lit ? lit : win).rect(wx, y, U * 0.04, U * 0.058);
  }
  x.fillStyle = css(DARK); x.fill(win); x.fillStyle = css(LIT); x.fill(lit);
  const d = P.door[0] + slide, dw = Math.max(U * 0.1, 34), dh = U * 0.22; x.fillStyle = css(mix(LIT, K.ox, 0.25)); x.fillRect(d - dw / 2, g - dh, dw, dh);
  x.fillStyle = css(mix(SHADE, K.paper, 0.3)); x.fillRect(0, g, W, U * 0.05); x.fillStyle = css(mix(K.ink, K.teal, 0.4)); x.fillRect(0, g + U * 0.05, W, H - g);
  const tw = Math.min(W * 0.34, U * 0.58), th = U * 0.36, tl = W * 0.03, tt = g + U * 0.14 - th;
  x.fillStyle = css(mix(K.paper, K.ink, 0.15)); x.fillRect(tl, tt + th * 0.16, tw * 0.86, th * 0.34); x.fillStyle = css(K.ox); x.fillRect(tl, tt + th * 0.5, tw * 0.86, th * 0.42);
  x.fillStyle = css(K.ink); for (const wx of [tl + tw * 0.16, tl + tw * 0.7]) { x.beginPath(); x.arc(wx, tt + th * 0.93, th * 0.1, 0, 7); x.fill(); }
  void ride;
}

/** Paint a whole generator at once (the poster draws on request, not during scrolling). */
export function run<T>(gen: Generator<void, T>): T { let r = gen.next(); while (!r.done) r = gen.next(); return r.value; }
