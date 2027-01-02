// The tram down Dalal Street: between cases the camera rides the intro's tram past painted building fronts (two depths) to the next
// case's building. Its signboard (DOM, .titlecard .tc-board) carries the case's title card; the iris then opens on its doorway.
// Painted in the code painter's language: form-following dabs over paper, the intro's dusk palette, a low sun from behind-left with
// warm rims, a slight perspective (side faces toward the vanishing point), period figures from lib/sprites. Panoramas are painted
// once per stop in idle slices as the stop approaches; each frame only places them and walks the figures.
import { person, flutter, along, feetAt, SKIN, STRIDE, type Who, type Drawn } from './sprites';

import { css, dabs, DARK, edge, grain, hex, IRON, IRON_HI, IRON_LO, K, LIT, mix, R, rect, RIM, rnd, seed, SHADE, WALLS, type Box, type Poly, type RGB } from './brush';
import { ADS } from './ads';
import { go, WALK, WALK_MAX, type Go } from './pace';
import { people } from './person';
import { decked } from './festivals';
import { awning, cover, gust, shower, umbrella, wet } from './rain';
import { basket, event, facade, fore, LOOKS, stopOf, type Look, type Stop } from './arrivals';
export { grain };

export type Kind = 'telegraph' | 'newspaper' | 'hotel' | 'bank' | 'exchange' | 'shop';
export const STOPS: Record<string, Kind> = { artc: 'telegraph', inferscale: 'newspaper', fleetright: 'hotel', kavachpay: 'bank', bharatterminal: 'exchange', neurofin: 'shop' };
// rhythm: the street after InferScale is quiet (dusk, only the porter), so the peaks either side never run back to back
export const BUSY: Record<string, boolean> = { artc: true, inferscale: true, fleetright: false, kavachpay: true, bharatterminal: true, neurofin: true };

/** A building front in slight perspective: side faces toward the vanishing point (sides first, fronts over them), shade with a warm rim. */
export type Bld = { l: number; r: number; t: number; g: number; u: number; seed: number; lit: number; kind?: Kind; vp: number[]; wall?: RGB; door?: number; awn?: number[][]; shade?: number };
export function* side(x: CanvasRenderingContext2D, b: Bld) {
  const { l, r, t, g, vp } = b, k = 0.07, P = (px: number, py: number) => [px + (vp[0] - px) * k, py + (vp[1] - py) * k];
  if (r < vp[0]) dabs(x, [[r, t], P(r, t), P(r, g), [r, g]], mix(SHADE, K.ink, 0.35), SHADE, () => 0.5, Math.atan2(vp[1] - t, vp[0] - r), 5, 7, 3); // in shade
  else if (l > vp[0]) { const q = P(l, t); dabs(x, [[l, t], q, P(l, g), [l, g]], mix(SHADE, K.brass, 0.5), mix(LIT, K.paper, 0.2), (_, py) => 1 - ((py - t) / (g - t)) * 0.7, Math.atan2(vp[1] - t, vp[0] - l), 5, 7, 3); edge(x, [l, t], q, RIM, 2.5); } // the sun's side
  yield;
}
export function* front(x: CanvasRenderingContext2D, b: Bld): Generator<void, number> {
  seed(b.seed); const { l, r, t, g, u } = b, w = r - l, wall = b.wall ?? WALLS[Math.floor(R() * WALLS.length)], cell = Math.max(4, u * 0.007);
  const sh = b.shade ?? 0.62, lo = mix(wall, SHADE, sh), hi = mix(wall, mix(K.paper, RIM, sh / 0.62), 0.25); // the front in shade keeps its colour; the sky lights its top
  dabs(x, rect(l, t, r, g), lo, hi, (_, py) => 0.1 + 0.55 * Math.pow(1 - (py - t) / (g - t), 3), Math.PI / 2, cell, cell * 1.8, cell * 0.6); yield;
  // cornice in shadow, its top caught by the low sun; the left edge rimmed
  dabs(x, rect(l - u * 0.008, t, r + u * 0.008, t + u * 0.022), mix(K.ink, wall, 0.2), mix(wall, K.ink, 0.45), () => 0.5, 0, 3, 6, 2);
  edge(x, [l - u * 0.008, t], [r + u * 0.008, t], RIM, 2.6); edge(x, [l, t], [l, g], mix(RIM, K.ink, 0.35), 1.6);
  // windows: lit warm or dark, shutters, a sill
  const shut = R() < 0.5 ? K.green : K.ox, ww = u * 0.04, wh = u * 0.058, k = b.kind;
  const dx = b.door ?? (l + r) / 2; // the doorway: centred, or moved right of where the tram stops (tramGeo)
  for (let y = t + u * 0.05; y < g - u * 0.2; y += u * 0.1) for (let wx = l + u * 0.04; wx < r - u * 0.06; wx += u * 0.085) {
    if (k && Math.abs(wx + ww / 2 - dx) < u * 0.09 && y > g - u * 0.36) continue;
    const on = R() < b.lit; dabs(x, rect(wx, y, wx + ww, y + wh), on ? mix(LIT, K.brass, 0.4) : DARK, on ? LIT : mix(DARK, K.teal, 0.6), (_, py) => (py - y) / wh, Math.PI / 2, 3, 4, 2);
    x.fillStyle = css(mix(shut, K.ink, 0.25)); x.fillRect(wx - ww * 0.28, y, ww * 0.22, wh); x.fillRect(wx + ww * 1.06, y, ww * 0.22, wh);
    edge(x, [wx - 2, y + wh + 1], [wx + ww + 2, y + wh + 1], mix(RIM, K.ink, 0.45), 1.5);
  }
  yield;
  // ground floor: an arcade of shopfronts, warm inside where people still work
  for (let ax = l + u * 0.03; ax < r - u * 0.08; ax += u * 0.13) { if (k && Math.abs(ax + u * 0.05 - dx) < u * 0.1) continue; const on = R() < b.lit; dabs(x, rect(ax, g - u * 0.12, ax + u * 0.1, g), DARK, on ? LIT : mix(DARK, K.brass, 0.3), (_, py) => (py - (g - u * 0.12)) / (u * 0.12), Math.PI / 2, 3, 5, 2); if (!on) { x.fillStyle = css(mix(K.paper, K.ink, 0.55)); x.fillRect(ax, g - u * 0.12, u * 0.1, u * 0.07); } }
  // what tells the case buildings apart, then the doorway (the iris opens here)
  const cx = (l + r) / 2, I = mix(K.ink, wall, 0.15);
  if (k === 'telegraph') { edge(x, [cx, t], [cx, t - u * 0.09], I, 3); edge(x, [cx - u * 0.05, t - u * 0.07], [cx + u * 0.05, t - u * 0.07], I, 2); edge(x, [cx + u * 0.05, t - u * 0.07], [r + u * 0.3, t - u * 0.02], I, 1); }
  if (k === 'newspaper') [0.72, 0.84].forEach((f, i) => dabs(x, rect(l + w * f, t - u * (0.1 - i * 0.03), l + w * f + u * 0.035, t), mix(wall, K.ink, 0.55), mix(wall, RIM, 0.1), () => 0.4));
  if (k === 'hotel') for (let y = t + u * 0.11; y < g - u * 0.2; y += u * 0.1) edge(x, [l + u * 0.02, y], [r - u * 0.02, y], mix(K.ink, K.brass, 0.25), 3);
  if (k === 'bank') { dabs(x, [[l - u * 0.01, t], [cx, t - u * 0.09], [r + u * 0.01, t]], mix(wall, K.ink, 0.5), mix(wall, RIM, 0.2), (px) => (px - l) / w, 0, 4, 7, 2); edge(x, [l - u * 0.01, t], [cx, t - u * 0.09], RIM, 2.5); for (let i = 0; i < 6; i++) { const px = l + w * (0.07 + i * 0.175); if (Math.abs(px - dx) > u * 0.1) dabs(x, rect(px, g - u * 0.34, px + u * 0.03, g), mix(wall, K.ink, 0.35), mix(K.paper, RIM, 0.3), (qx) => 1 - (qx - px) / (u * 0.03)); } }
  if (k === 'exchange') { const tw = w * 0.32; dabs(x, rect(cx - tw / 2, t - u * 0.15, cx + tw / 2, t), mix(wall, K.ink, 0.55), mix(wall, RIM, 0.2), (_, py) => 1 - (py - t + u * 0.15) / (u * 0.15)); edge(x, [cx - tw / 2, t - u * 0.15], [cx + tw / 2, t - u * 0.15], RIM, 2.5); x.fillStyle = css(mix(K.brass, K.ink, 0.3)); x.beginPath(); x.arc(cx, t - u * 0.075, u * 0.045, 0, 7); x.fill(); x.fillStyle = css(mix(K.paper, K.teal, 0.2)); x.beginPath(); x.arc(cx, t - u * 0.075, u * 0.036, 0, 7); x.fill(); edge(x, [cx, t - u * 0.075], [cx + u * 0.02, t - u * 0.085], K.ink, 2); edge(x, [cx, t - u * 0.075], [cx, t - u * 0.1], K.ink, 1.5); }
  // the shop's striped awning over its ground floor: it stops short of the doorway either side (no stripe crosses the door or its frame)
  if (k === 'shop') { b.awn = []; const dw0 = Math.max(u * 0.1, 34), d0 = dx - dw0 / 2 - 5 - u * 0.012, d1 = dx + dw0 / 2 + 5 + u * 0.012; for (let i = 0; i < 9; i++) { const ax = l + (w * i) / 9; if (ax + w / 9 + u * 0.01 > d0 && ax < d1) continue; b.awn.push([ax, g - u * 0.2, ax + w / 9 + u * 0.01, g - u * 0.15]); dabs(x, [[ax, g - u * 0.2], [ax + w / 9, g - u * 0.2], [ax + w / 9 + u * 0.01, g - u * 0.15], [ax + u * 0.01, g - u * 0.15]], i % 2 ? mix(K.ox, K.ink, 0.3) : mix(K.paper, K.ink, 0.2), i % 2 ? K.ox : K.paper, () => 0.5, 0, 3, 5, 2); } }
  if (k) { const dw = Math.max(u * 0.1, 34), dh = u * 0.22; dabs(x, rect(dx - dw / 2 - 5, g - dh - 6, dx + dw / 2 + 5, g), mix(K.ink, wall, 0.2), mix(wall, K.ink, 0.4), () => 0.4); dabs(x, rect(dx - dw / 2, g - dh, dx + dw / 2, g), mix(LIT, K.ox, 0.25), mix(LIT, K.paper, 0.4), (_, py) => (py - g + dh) / dh, Math.PI / 2, 3, 6, 2); edge(x, [dx - dw * 0.8, g - 2], [dx + dw * 0.8, g - 2], RIM, 3); }
  yield; return dx;
}

/** How far the tram still has to run when its stop comes on screen (screen widths): a house or two, slow enough to know them by, and short
 *  enough that at a normal scroll (a screen a second) it stands, and its sign has been read, before the room opens (tests/motion.spec). */
const runIn = (W: number) => (W < 700 ? 0.24 : 0.17);
/** How far the destination still is to the right (CSS px), and back: the signboard rides the same offset. */
export const slideOf = (ride: number, W: number) => (1 - ride) ** 2.2 * W * runIn(W);
export const rideOf = (slide: number, W: number) => 1 - cl(slide / (W * runIn(W))) ** (1 / 2.2);
/** The tram: 0.62 U a second at most (about 25 km/h against the people on the pavement), a heavy start, a longer braking. */
export const TRAM = { top: 0.62, up: 0.7, down: 0.5 };

export type Painted = { look: Look; stop: Stop; W: number; H: number; s: number; X0: number; F0: number; bg: HTMLCanvasElement; farC: HTMLCanvasElement; near: HTMLCanvasElement; tram: HTMLCanvasElement; door: number[]; ready: boolean; readyAt: number; U: number; g: number; row: Bld[]; dest: Bld; far: number[][];
  /** the tram's body frame (CSS px; its canvas runs a little lower, to the rail, for the end face's base) */
  th: number;
  /** where the tram's body canvas sits on screen (CSS px, before the springs rock it); its running gear, painted once */
  tx: number; ty: number; /** its trolley pole, from the wire to the roof: x, y, x, y */ pole?: number[]; wheel?: HTMLCanvasElement; truck?: HTMLCanvasElement;
  /** painted once with the street: the tram door's leaf (and its folded, shaded state), the building door's leaf (and shaded),
   *  the doorway's light and its spill on the pavement */
  dleaf?: HTMLCanvasElement; dleafD?: HTMLCanvasElement; dlight?: HTMLCanvasElement; spill?: HTMLCanvasElement;
  /** what the last frame drew, in order (only while window.__streetLog is set; read by tests/doors.spec.ts) */
  log?: { k: string; b: number[] }[];
  /** the ad panel's smallest lettering (CSS px) and its box (read by tests/doors.spec.ts) */
  adPx?: number; adBox?: number[]; adLines?: number;
  /** the ad's lettering box (CSS px) and its board and lettering colours (RGB, RGB), for the tests */
  adText?: number[]; adCol?: number[];
  /** how each moving figure last stood (gaitOf), so it turns the way it moves and its stride runs by distance */
  mo?: Map<string, Track>;
  /** the passengers riding this stop's tram (seeded per stop: the same every visit) */
  pax?: Pax[];
  /** someone drawn this frame is still settling from a walk into standing: draw the next frame too */
  settling?: boolean;
  /** moments and walks with a pace of their own (paced, way): where each is; the leg of the arrival the Investigator is on (advance) */
  pace?: Map<string, number>; ways?: Map<string, Go>; legs?: Leg[]; leg?: { i: number; o: Go };
  /** the engine's word on this frame: the time it stands for (s), the time all told, everything at its place at once (reduced motion,
   *  Still, tests), the arrival long over (the visitor comes back out of the room) */
  dt: number; clock: number; snap: boolean; done: boolean };
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
const ric = (f: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(() => f(), { timeout: 120 }) : setTimeout(f, 16));

/** Start painting one stop's panoramas in idle slices (never a long task); `ready` turns true when done. */
export function prepare(W: number, H: number, kind: Kind, busy: boolean, stop: number, board: Box): Painted {
  const U = Math.min(H, W * 0.9), X0 = -W * (runIn(W) + 0.15), F0 = -W * (runIn(W) * 0.45 + 0.08), s = Math.min(devicePixelRatio || 1, 2, 4096 / (W * 1.1 - X0)), g = W < 700 ? (H - 88) * 0.885 : (H - 56) * 0.84 /* (the road ends above the menu's sill) */, vp = [W / 2, H * 0.5], look = LOOKS[kind];
  // the layout is decided at once (cheap), so the quick sketch and the painting agree and the crossfade does not jump
  const far: number[][] = [];
  for (let i = 0, bx = F0; bx < W * 1.05; i++) { const r = rnd(7 + stop * 13 + i * 173), bw = U * (0.16 + r() * 0.16), bh = H * (0.3 + r() * 0.24); far.push([bx, bw, bh, 7 + stop * 13 + i * 173]); bx += bw; }
  const pad = Math.max(U * 0.06, 16), wide = W >= 700, fl = wide ? board.l - pad - U * look.wide[0] : Math.min(board.l - pad, W * 0.02), fr = wide ? Math.min(W * 0.97, board.r + pad + U * look.wide[1]) : Math.max(board.r + pad, W * 0.975), lit = look.lit, shade = look.shade, row: Bld[] = [];
  for (let i = 0, bx = fl; bx > X0 && i < 60; i++) { const sd = 31 + stop * 997 + i * 131, r = rnd(sd), bw = U * (0.3 + r() * 0.25); row.push({ l: bx - bw, r: bx, t: g - H * (0.42 + r() * 0.3) * look.tall, g, u: U, seed: sd, lit, vp, shade }); bx -= bw; }
  for (let i = 0, bx = fr; bx < W * 1.1 && i < 40; i++) { const sd = 77 + stop * 991 + i * 137, r = rnd(sd), bw = U * (0.3 + r() * 0.25); row.push({ l: bx, r: bx + bw, t: g - H * (0.42 + r() * 0.3) * look.tall, g, u: U, seed: sd, lit, vp, shade }); bx += bw; }
  const dest: Bld = { l: fl, r: fr, t: kind === 'bank' || kind === 'shop' || kind === 'newspaper' ? board.b + U * 0.05 : Math.max(H * 0.06, board.t - H * 0.05), g, u: U, seed: 5 + stop, lit, kind, vp, shade, wall: look.wall };
  const P: Painted = { look, stop: undefined as unknown as Stop, W, H, s, X0, F0, U, g, row, dest, far, bg: cv(W * s, H * s), farC: cv((W * 1.05 - F0) * s, H * s), near: cv((W * 1.1 - X0) * s, H * s), tram: cv(1, 1), th: U * 0.36, tx: 0, ty: 0, door: [(fl + fr) / 2, g - U * 0.11], ready: false, readyAt: 0, dt: 0, clock: 0, snap: true, done: false };
  { const G = tramGeo(P), pad = G.h * 0.08; P.th = G.h; dest.door = G.bdoor; P.stop = stopOf(kind, fl, fr, g, U, W, G.bdoor, board, G.rt - G.dy - G.deck[4]); P.door = [G.bdoor, g - U * 0.11]; P.pole = [G.poleTop[0] - G.h * 1.1, H * 0.09, G.poleTop[0], G.poleTop[1]]; P.tx = G.edgeL - pad; P.ty = G.top - G.h * 0.4; P.tram = cv((Math.max(G.front + G.lg, G.F(1.04, G.top)[0]) + pad - P.tx) * s, (G.rail + 2 - P.ty) * s); }
  document.fonts?.load(`400 ${Math.round(U * 0.02)}px Rozha`).catch(() => {}); // the destination box is lettered in the display face
  const gen = paint(P, busy, stop);
  const done = () => { P.ready = true; P.readyAt = performance.now(); };
  const step = () => { const end = performance.now() + 9; try { while (performance.now() < end) if (gen.next().done) return done(); } catch (e) { console.error('[street]', e); return done(); } ric(step); };
  ric(step); return P;
}

function* paint(P: Painted, busy: boolean, stop: number) {
  const { W, H, s, X0, F0, U, g } = P, vp = [W / 2, H * 0.5], L = P.look;
  // sky: dusk, deepening a little at each stop; warm low near the vanishing point
  let x = P.bg.getContext('2d')!; x.setTransform(s, 0, 0, s, 0, 0); seed(3 + stop);
  const top = L.top, hor = L.hor;
  for (let b = 0; b < 4; b++) { const y0 = (g * b) / 4, y1 = (g * (b + 1)) / 4; dabs(x, rect(0, y0, W, y1 + 2), top, hor, (px, py) => Math.pow(Math.max(0, py) / g, 1.6) * (1 - (Math.abs(px - vp[0]) / W) * 0.5), 0.08, 6, 9, 4); yield; }
  // long dusk clouds: dark above, their undersides warm from the low sun (as in the intro)
  for (let i = 0; i < L.clouds; i++) { const cy = H * (0.05 + (i * 0.28) / L.clouds + R() * 0.04), cx = W * (0.15 + R() * 0.7), cw = Math.max(W * (0.22 + R() * 0.2), U * (0.5 + R() * 0.3)), ch = Math.min(H * 0.028, cw * 0.09);
    dabs(x, [[cx - cw / 2, cy], [cx - cw * 0.3, cy - ch], [cx + cw * 0.25, cy - ch * 1.2], [cx + cw / 2, cy], [cx + cw * 0.3, cy + ch * 0.7], [cx - cw * 0.3, cy + ch * 0.6]], L.cloud[0], L.cloud[1], (_, py) => (py - cy + ch) / (ch * 1.9), 0.05, 4, 10, 3); } yield;
  // pavement in the last light, the road in shade with the tram lines
  dabs(x, rect(0, g, W, g + U * 0.05), L.pave[0], L.pave[1], (px) => 1 - Math.abs(px - vp[0]) / W, 0, 5, 10, 3); edge(x, [0, g + U * 0.05], [W, g + U * 0.05], RIM, 2);
  dabs(x, rect(0, g + U * 0.05, W, H), L.road[0], L.road[1], (_, py) => 0.6 - ((py - g) / (H - g)) * 0.5, 0, 6, 14, 4);
  for (const ry of [0.1, 0.15]) { edge(x, [0, g + U * ry], [W, g + U * ry], mix(K.brass, K.ink, 0.35), 3); edge(x, [0, g + U * ry - 1.5], [W, g + U * ry - 1.5], RIM, 1); }
  grain(x); yield;
  // far row: buildings in the dusk haze, a few windows lit
  x = P.farC.getContext('2d')!; x.setTransform(s, 0, 0, s, -F0 * s, 0);
  for (let i = 0; i < P.far.length; i++) {
    const [bx, bw, bh, sd] = P.far[i]; seed(sd); R(); R(); const t = g - bh;
    dabs(x, rect(bx, t, bx + bw - 2, g), L.far[0], L.far[1], (_, py) => 0.55 - ((py - t) / bh) * 0.45, Math.PI / 2, 5, 8, 3);
    edge(x, [bx, t], [bx + bw - 2, t], mix(L.far[1], RIM, 0.45), 1.6);
    for (let wy = t + U * 0.04; wy < g - U * 0.08; wy += U * 0.06) for (let wx = bx + U * 0.025; wx < bx + bw - U * 0.04; wx += U * 0.05) if (R() < L.lit * 0.65) { x.fillStyle = css(mix(LIT, K.sky, 0.25)); x.fillRect(wx, wy, U * 0.016, U * 0.024); }
    if (i % 3 === 2) yield;
  }
  grain(x); yield;
  // near row: fillers either side of the case's building, which stands centred at arrival under its signboard
  x = P.near.getContext('2d')!; x.setTransform(s, 0, 0, s, -X0 * s, 0);
  const { row, dest } = P;
  for (const b of [...row, dest]) yield* side(x, b);
  for (const b of row) yield* front(x, b);
  yield* facade(x, P.stop, L, H); void dest;
  grain(x); yield;
  // the building door's leaves and its light, painted once like the fronts
  const dw = Math.max(U * 0.1, 34), dh = U * 0.22;
  P.dleaf = sprite(s, dw / 2, dh, (x) => woodLeaf(x, dw / 2, dh, false)); P.dleafD = sprite(s, dw / 2, dh, (x) => woodLeaf(x, dw / 2, dh, true));
  P.dlight = sprite(s, dw, dh, (x) => dabs(x, rect(0, 0, dw, dh), mix(LIT, K.brass, 0.3), mix(LIT, K.paper, 0.55), (_, py) => 0.35 + 0.65 * (py / dh), Math.PI / 2, 3, 6, 2));
  P.spill = sprite(s, dw * 2.1, U * 0.05, (x) => dabs(x, [[dw * 0.55, 0], [dw * 1.55, 0], [dw * 2.1, U * 0.05], [0, U * 0.05]], mix(LIT, K.brass, 0.5), mix(LIT, K.brass, 0.15), (_, py) => 1 - (py / (U * 0.05)) * 0.7, 0, 3, 7, 2));
  yield;
  // the tram, three-quarter view: its long side toward us (running off the screen's left edge, as a real car's would), its front end
  // turned toward the street ahead, every edge of it toward the street's vanishing point. Painted in screen coordinates.
  x = P.tram.getContext('2d')!; x.setTransform(s, 0, 0, s, -P.tx * s, -P.ty * s); seed(11);
  const G = tramGeo(P), { h, left, front: fx, Y, F, bottom, plat, pd, dashTop } = G, ov = h * 0.05, b0 = bottom, p0 = plat[0], pT = plat[1];
  // the front face's bands overlap the side by a pixel at the corner (u0 = 0), so no seam of the street shows between them
  const z = -1.2 / G.fw, face = (u0: number, u1: number, y0: number, y1: number): Poly => [F(u0 || z, y0), F(u1, y0), F(u1, y1), F(u0 || z, y1)];
  // first a solid base over the whole silhouette (side, roof plane, front face): the bands painted over it share fractional edges, and
  // where their anti-aliased edges meet, this shows instead of the street behind
  { const base = css(mix(K.ox, K.ink, 0.6)), fill = (pts: number[][]) => { x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); x.fill(); };
    x.fillStyle = base; fill([[left - ov, G.rt], [fx, G.rt], [fx, b0], [left, b0], [left, G.Y(G.e)], [left - ov, G.Y(G.e)]]);
    fill([[left - ov, G.rt], G.Rf(left, 1), G.Rf(fx + ov * 0.3, 1), F(1.04, G.rt), [fx, G.rt]]); fill([F(-1.2 / G.fw, G.rt), F(1.04, G.rt), F(1.04, G.Y(0.16)), F(1, G.Y(0.16)), F(1, b0), F(-1.2 / G.fw, b0)]); }
  // the long side, in the low sun: the letterboard under the roof edge, cream window band, a thin waist rail, oxblood panels, the valance
  const { rt, e: ef, Rf, dy } = G, E = Y(ef);
  dabs(x, rect(left, E, p0, Y(0.425)), mix(K.paper, K.ink, 0.3), mix(K.paper, RIM, 0.3), (_, py) => 1 - (py - E) / (Y(0.425) - E), 0, 4, 8, 3); yield;
  dabs(x, rect(left, Y(0.44), p0, Y(0.895)), mix(K.ox, K.ink, 0.45), mix(K.ox, K.brass, 0.3), (_, py) => 1 - (py - Y(0.44)) / (h * 0.455), 0, 4, 8, 3); yield;
  dabs(x, rect(left, Y(0.425), p0, Y(0.44)), mix(K.paper, K.brass, 0.35), mix(K.paper, RIM, 0.5), () => 0.6, 0, 2, 5, 1.5); edge(x, [left, Y(0.425)], [p0, Y(0.425)], RIM, 1.2);
  // the letterboard (the eave): dark, its lower edge rimmed
  dabs(x, [[left - ov, rt], [fx, rt], [fx, E], [left - ov, E]], mix(K.ink, K.teal, 0.3), mix(K.teal, K.ink, 0.2), (_, py) => 0.5 - (py - rt) / (E - rt) * 0.3, 0, 3, 6, 2);
  edge(x, [left - ov, E], [p0, E], RIM, 2); edge(x, [left, E], [left, b0], mix(K.ink, K.ox, 0.3), 1.5); // and the far end's corner
  for (const [wx, wr] of G.windows) { const w0 = Y(ef + 0.04), w1 = Y(0.42); dabs(x, rect(wx, w0, wr, w1), mix(LIT, K.brass, 0.4), LIT, (_, py) => (py - w0) / (w1 - w0), Math.PI / 2, 3, 4, 2); edge(x, [wx, (w0 + w1) / 2], [wr, (w0 + w1) / 2], mix(K.paper, K.ink, 0.45), 1.2); }
  // the open end platform, seen through its open side: the saloon's bulkhead facing the front (in shade, at the front end's angle: a
  // cream upper half with two narrow windows, red below), the floor before it; the dash's return on our side, waist-high, wrapping
  // round the front corner; two brass grab poles from the floor to the canopy, at the open side's edge (pd) and by the bulkhead
  { x.save(); x.beginPath(); x.rect(p0, pT, fx - p0, b0 - pT); x.clip();
    const B = (u: number, y: number) => { const q = F(u, y); return [q[0] - fx + p0, q[1]]; }, bq = (u0: number, u1: number, y0: number, y1: number): Poly => [B(u0, y0), B(u1, y0), B(u1, y1), B(u0, y1)];
    dabs(x, rect(p0, pT, fx, b0), mix(K.ink, K.teal, 0.3), mix(K.ink, K.teal, 0.5), () => 0.5, Math.PI / 2, 3, 5, 2); // the ceiling's shadow
    dabs(x, bq(0, 1, Y(0.14), Y(0.425)), mix(mix(K.paper, K.ink, 0.45), SHADE, 0.3), mix(mix(K.paper, RIM, 0.1), SHADE, 0.3), (_, py) => 1 - (py - Y(0.14)) / (h * 0.3), Math.PI / 2, 2, 5, 2);
    dabs(x, bq(0, 1, Y(0.425), Y(0.44)), mix(mix(K.paper, K.brass, 0.35), SHADE, 0.35), mix(K.paper, SHADE, 0.3), () => 0.5, 0, 2, 4, 1.5);
    dabs(x, bq(0, 1, Y(0.44), b0), mix(WOOD, K.ink, 0.45), mix(WOOD, K.brass, 0.15), (_, py) => 1 - (py - Y(0.44)) / (h * 0.46), Math.PI / 2, 2, 5, 2); // varnished teak
    for (const u of [0.15, 0.35, 0.55]) edge(x, B(u, Y(0.47)), B(u, b0), mix(WOOD, K.ink, 0.6), 1);
    for (const [u0, u1] of [[0.3, 0.42]]) { dabs(x, bq(u0, u1, Y(0.2), Y(0.4)), mix(mix(LIT, K.brass, 0.45), K.ink, 0.25), mix(LIT, K.ink, 0.1), (_, py) => (py - Y(0.2)) / (h * 0.2), Math.PI / 2, 2, 4, 1.5); edge(x, B(u0, Y(0.2)), B(u1, Y(0.2)), mix(K.ink, K.teal, 0.3), 1); }
    dabs(x, [[p0, b0 + 1], B(0, b0), B(1, b0), [fx + h, b0 + 1]], mix(WOOD, K.ink, 0.35), mix(WOOD, K.brass, 0.2), () => 0.5, 0, 2, 4, 1.5); // the floor
    edge(x, [p0, pT], [p0, b0], mix(K.ink, K.ox, 0.3), 2); // the saloon's end, its corner
    // the dash's return on our side: oxblood like the body, its top edge rounded into the light, a lit band where it turns the corner
    dabs(x, rect(pd, dashTop, fx + 1, b0), mix(K.ox, K.ink, 0.45), mix(K.ox, K.brass, 0.3), (_, py) => 1 - (py - dashTop) / (b0 - dashTop), 0, 3, 6, 2);
    dabs(x, rect(fx - h * 0.03, dashTop, fx + 1, b0), mix(K.ox, K.paper, 0.12), mix(K.ox, K.paper, 0.3), () => 0.5, Math.PI / 2, 1.5, 3, 1);
    edge(x, [pd, dashTop + 0.5], [fx, dashTop + 0.5], mix(K.ox, K.paper, 0.45), 2); edge(x, [pd, dashTop], [pd, b0], mix(K.ox, K.paper, 0.25), 1.4);
    x.restore(); }
  edge(x, [p0, pT], [fx, pT], RIM, 2); // the canopy's fascia, its lower edge
  grab(x, G.poleX, pT, b0, G.gw); grab(x, p0 + h * 0.03, pT, b0, G.gw);
  // the solebar along the body's whole foot: dark iron, a little below the body, so it sits on the truck
  dabs(x, rect(left, Y(0.895), fx, b0 + h * 0.012), mix(IRON, K.ink, 0.2), IRON_HI, () => 0.4, 0, 2, 5, 1.5); edge(x, [left, Y(0.895)], [fx, Y(0.895)], mix(IRON_HI, K.ink, 0.2), 1);
  // the step under the platform's open side: an iron step plate with IN painted on it, hung on two hangers
  { const s0 = p0 + h * 0.03, s1 = pd - h * 0.02, t0 = G.stepY, t1 = t0 + h * 0.05;
    for (const sx of [s0 + h * 0.03, s1 - h * 0.03]) edge(x, [sx, b0], [sx, t0], IRON_LO, Math.max(1.4, h * 0.012));
    dabs(x, rect(s0, t0, s1, t1), mix(IRON, K.ink, 0.1), IRON_HI, (_, py) => 1 - (py - t0) / (t1 - t0), 0, 1.5, 3, 1); edge(x, [s0, t0], [s1, t0], IRON_HI, 1.4);
    x.save(); const fs = (t1 - t0) * 0.78; x.font = `700 ${fs}px Mukta, sans-serif`; x.textBaseline = 'middle'; x.fillStyle = css(mix(K.paper, IRON_HI, 0.15));
    x.fillText('IN', (s0 + s1) / 2 - x.measureText('IN').width / 2, (t0 + t1) / 2 + fs * 0.06); x.restore(); }
  // the advertising board fixed to the red lower panel of the saloon, centred on it (red showing all round): its own colour per stop
  const sid = Object.keys(STOPS).find((k) => STOPS[k] === P.dest.kind) ?? '', ad = ADS[sid];
  // (phones: the board nearly fills the panel, 94% of the saloon's length and all but ~1 px of the panel's height, so two lines at
  // 10 px or more keep a cap height of padding; wide screens: 78% x 66%)
  if (ad) { const [s0, s1] = G.saloon, p0 = Y(0.44), p1 = Y(0.895), ph = p1 - p0, phone = P.W < 600;
    const bw = (s1 - s0) * (phone ? 0.94 : 0.78), bh = phone ? ph - 2.4 : ph * 0.66, bx = (s0 + s1 - bw) / 2, by = p0 + (ph - bh) / 2;
    adBoard(x, P, ad, BOARDS[sid] ?? BOARDS.artc, bx, by, bw, bh, phone); }
  yield;
  // the roof, seen from above (the eye is above the tram): a slightly curved plane receding from the near edge to the far side at the
  // tram's own gentle angle; darker than the sides, a soft highlight along the crown, a thin rim on the near edge; a rounded hood
  // over the far end. It covers everything behind the tram within its outline.
  const roof: Poly = [[left - ov, rt], Rf(left - ov * 0.4, 0.04), Rf(left - ov * 0.2, 0.5), Rf(left - ov * 0.4, 0.96), Rf(left, 1), Rf(fx + ov * 0.3, 1), F(1.04, rt), [fx, rt]];
  dabs(x, roof, mix(K.ink, K.teal, 0.28), mix(mix(K.teal, K.sky, 0.3), RIM, 0.15), (px, py) => { const d = (rt - py) / dy; return 0.2 + 0.55 * Math.max(0, 1 - Math.abs(d - 0.45) * 2.4); }, 0, 3, 6, 2);
  edge(x, Rf(left, 1), Rf(fx + ov * 0.3, 1), mix(K.ink, K.teal, 0.2), 1.2);
  x.strokeStyle = css(RIM); x.lineWidth = 2; x.beginPath(); x.moveTo(left - ov, rt + 1); x.lineTo(fx, rt); x.stroke(); // the near edge, one line
  // the roof rail: a thin brass rail on low posts just inside the near edge
  const rr = (xx: number) => Rf(xx, 0.12), rh = h * 0.025;
  for (let px = left + h * 0.05; px < fx - h * 0.02; px += h * 0.3) edge(x, rr(px), [rr(px)[0], rr(px)[1] - rh], mix(K.brass, K.ink, 0.45), 1.2);
  edge(x, [rr(left)[0], rr(left)[1] - rh], [rr(fx)[0], rr(fx)[1] - rh], mix(K.brass, RIM, 0.2), 1.3);
  // the clerestory (raised centre deck) most of the length: its near side with a row of small vent windows, its top, its front end
  const [c0, c1, d0, d1, ch] = G.deck, cb = (xx: number, d: number) => Rf(xx, d), up = (p: number[], v: number) => [p[0], p[1] - v];
  dabs(x, [up(cb(c0, d0), ch), up(cb(c1, d0), ch), cb(c1, d0), cb(c0, d0)], mix(K.ink, K.teal, 0.35), mix(K.teal, K.sky, 0.25), (_, py) => 1 - (cb(c0, d0)[1] - py) / ch, 0, 2, 5, 1.5);
  dabs(x, [up(cb(c0, d0), ch), up(cb(c1, d0), ch), up(cb(c1, d1), ch), up(cb(c0, d1), ch)], mix(K.ink, K.teal, 0.25), mix(mix(K.teal, K.sky, 0.35), RIM, 0.2), () => 0.55, 0, 2, 4, 1.2);
  dabs(x, [up(cb(c1, d0), ch), up(cb(c1, d1), ch), cb(c1, d1), cb(c1, d0)], mix(K.ink, K.teal, 0.15), mix(K.ink, K.teal, 0.35), () => 0.5, Math.PI / 2, 1.5, 3, 1);
  edge(x, up(cb(c0, d0), ch), up(cb(c1, d0), ch), RIM, 1.4);
  const vn = Math.max(4, Math.floor((c1 - c0) / (h * 0.16))), vw = (c1 - c0) / vn;
  for (let i = 0; i < vn; i++) { const [vx, vb] = cb(c0 + vw * (i + 0.25), d0), vt = vb - ch * 0.78, vh2 = ch * 0.42; x.fillStyle = css(mix(LIT, K.brass, 0.45)); x.fillRect(vx, vt, vw * 0.5, vh2); x.strokeStyle = css(mix(K.ink, K.teal, 0.1)); x.lineWidth = 1; x.strokeRect(vx, vt, vw * 0.5, vh2); }
  // the trolley pole's base on the deck: a plinth and its spring housing (the pole itself is drawn live, from poleTop)
  const pb = up(cb(G.pole, 0.55), ch), bw2 = h * 0.07;
  dabs(x, rect(pb[0] - bw2, pb[1] - h * 0.025, pb[0] + bw2, pb[1]), mix(K.ink, K.brass, 0.2), mix(K.brass, K.ink, 0.3), () => 0.5, 0, 1.5, 3, 1);
  dabs(x, rect(pb[0] - bw2 * 0.45, G.poleTop[1], pb[0] + bw2 * 0.45, pb[1] - h * 0.025), mix(K.ink, K.brass, 0.3), mix(K.brass, K.paper, 0.2), (px) => 1 - Math.abs(px - pb[0]) / bw2, Math.PI / 2, 1.2, 2.5, 1);
  for (let i = 1; i < 4; i++) { const yy = G.poleTop[1] + ((pb[1] - h * 0.025 - G.poleTop[1]) * i) / 4; edge(x, [pb[0] - bw2 * 0.45, yy], [pb[0] + bw2 * 0.45, yy], mix(K.ink, K.brass, 0.2), 1); }
  yield;
  // the fx end, turned from the sun (in shade, like the buildings' far sides): its letterboard, destination box, windscreen, dash, valance
  const sh = (c: RGB, t = 0.3) => mix(c, SHADE, t);
  // the canopy's front fascia; under it, open above the dash: the platform's inside in shade, the destination box hung at the canopy's
  // front, a grab pole at each corner; the dash below in oxblood, its top edge rounded into the light, the route plate and the headlamp
  dabs(x, face(0, 1.04, rt, Y(0.13)), mix(K.ink, K.teal, 0.35), mix(K.teal, K.ink, 0.2), () => 0.5, Math.PI / 2, 2, 5, 2);
  edge(x, F(0, Y(0.13)), F(1.04, Y(0.13)), mix(RIM, K.ink, 0.2), 1.4); edge(x, F(0, rt), F(1.04, rt), mix(RIM, K.ink, 0.2), 2); edge(x, F(1.04, rt), F(1.04, Y(0.13)), mix(K.ink, K.teal, 0.3), 1.2);
  // open: the platform is open on both sides, so the street shows through it between the corner poles (cut out of the base fill)
  { x.save(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); face(1e-4, 1, Y(0.13), dashTop).forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); x.fill(); x.restore(); }
  dabs(x, face(0.12, 0.88, Y(0.13), Y(0.2)), mix(K.ink, K.teal, 0.1), mix(K.ink, K.teal, 0.3), () => 0.5, 0, 2, 4, 1.5);
  edge(x, F(0.12, Y(0.2)), F(0.88, Y(0.2)), mix(RIM, K.ink, 0.3), 1.2);
  letterOn(x, G, 0.16, 0.84, Y(0.138), Y(0.193), 'DALAL STREET', css(mix(K.paper, LIT, 0.35)));
  for (const u of [0.05, 0.95]) { const [ga, gb] = [F(u, Y(0.13)), F(u, dashTop)]; edge(x, ga, gb, mix(K.brass, K.ink, u > 0.5 ? 0.5 : 0.25), Math.max(1.6, h * 0.014)); }
  dabs(x, face(0, 1, dashTop, Y(0.895)), sh(mix(K.ox, K.ink, 0.5)), sh(mix(K.ox, K.brass, 0.15)), (_, py) => 1 - (py - dashTop) / (Y(0.895) - dashTop), Math.PI / 2, 2, 5, 2);
  dabs(x, face(0, 0.1, dashTop, Y(0.895)), mix(K.ox, K.paper, 0.1), mix(K.ox, K.paper, 0.25), () => 0.5, Math.PI / 2, 1.5, 3, 1); // the curve round the corner
  edge(x, F(0, dashTop + 0.5), F(1, dashTop + 0.5), mix(K.ox, K.paper, 0.4), 2);
  dabs(x, face(0, 1, Y(0.895), b0 + h * 0.012), mix(IRON, K.ink, 0.35), mix(IRON, K.ink, 0.1), () => 0.5, Math.PI / 2, 2, 4, 1.5);
  // the route plate on the dash, and the one round headlamp: a brass ring, a lit lens, a glint
  dabs(x, face(0.62, 0.9, Y(0.66), Y(0.72)), mix(K.paper, K.ink, 0.25), mix(K.paper, RIM, 0.2), () => 0.5, 0, 2, 3, 1.2); letterOn(x, G, 0.66, 0.86, Y(0.665), Y(0.715), '7', css(K.ink));
  const [hx, hy] = F(0.38, Y(0.77)), hr = h * 0.05, sq = Math.max(0.28, G.fw / (h * 0.7)), ell = (r: number): Poly => Array.from({ length: 18 }, (_, i) => [hx + Math.cos((i / 18) * Math.PI * 2) * r * sq, hy + Math.sin((i / 18) * Math.PI * 2) * r]);
  dabs(x, ell(hr), mix(K.brass, K.ink, 0.45), mix(K.brass, K.paper, 0.2), (_, py) => 1 - (py - hy + hr) / (2 * hr), Math.PI / 2, 1.5, 3, 1.2);
  dabs(x, ell(hr * 0.7), mix(LIT, K.brass, 0.25), mix(LIT, K.paper, 0.6), (_, py) => 1 - (py - hy + hr) / (2 * hr), Math.PI / 2, 1.2, 2.5, 1);
  edge(x, [hx - hr * sq * 0.25, hy - hr * 0.35], [hx - hr * sq * 0.05, hy - hr * 0.45], K.paper, 1.4);
  // its edges toward the vanishing point: the top of the dash at the corner, the foot of the end
  edge(x, F(0, b0), F(1, b0), mix(K.ink, K.ox, 0.3), 1.5);
  // a lifeguard tray under each end: short, slatted, dark iron, hung low just above the rail and nearly level, reaching G.lg past the
  // end (about a fifth of the car's width); two hangers up to the platform's underside
  for (const [e, d] of [[fx, 1], [left, -1]]) {
    const ty0 = G.rail - h * 0.11, ty1 = G.rail - h * 0.07, i0 = e - d * G.lg * 0.35, o = e + d * G.lg, rise = h * 0.006;
    for (const hx of [e - d * G.lg * 0.28, e - d * G.lg * 0.04]) { edge(x, [hx, b0], [hx, ty0], IRON_LO, Math.max(2, h * 0.012)); edge(x, [hx + d * 0.6, b0], [hx + d * 0.6, ty0], IRON_HI, 1); } // iron hangers, lit edge
    dabs(x, [[i0, ty0], [o, ty0 - rise], [o, ty1 - rise], [i0, ty1]], IRON_LO, IRON, (_, py) => 1 - (py - ty0) / (ty1 - ty0), 0, 1.2, 2.5, 1);
    for (let i = 0; i <= 6; i++) { const sx = i0 + ((o - i0) * i) / 6, sr = (rise * i) / 6; edge(x, [sx, ty0 - sr], [sx, ty1 - sr], IRON_HI, 1); } // the slats
    edge(x, [i0, ty0], [o, ty0 - rise], IRON_HI, 1.3);
  }
  yield;
  grain(x); yield;
  // the running gear, painted once: a dark iron wheel, the truck (its long frame, leaf springs, axle boxes, brake rigging)
  const r = G.r; P.wheel = sprite(s, 2 * r, 2 * r, (x) => wheelArt(x, r));
  P.truck = sprite(s, 2 * G.half, G.axleY - b0 + r * 0.8, (x) => truckArt(x, G));
}

/** A small canvas painted once at the street's scale, with the paper grain. */
function sprite(s: number, w: number, h: number, f: (x: CanvasRenderingContext2D) => void) { const c = cv(w * s, h * s), x = c.getContext('2d')!; x.setTransform(s, 0, 0, s, 0, 0); f(x); grain(x); return c; }
/** A building door's leaf: wood in dabs, two raised panels lit along their top and hinge side; `shade`: turned away, folded back. */
function woodLeaf(x: CanvasRenderingContext2D, w: number, h: number, shade: boolean) {
  const lo = mix(WOOD, K.ink, shade ? 0.45 : 0.12), hi = mix(WOOD, RIM, shade ? 0.06 : 0.3);
  dabs(x, rect(0, 0, w, h), lo, hi, (px) => 1 - (px / w) * 0.6, Math.PI / 2, 3, 6, 2);
  for (const [t, b] of [[h * 0.08, h * 0.44], [h * 0.54, h * 0.92]]) {
    dabs(x, rect(w * 0.18, t, w * 0.82, b), mix(lo, K.ink, 0.2), mix(hi, K.ink, 0.12), (_, py) => (py - t) / (b - t), Math.PI / 2, 3, 5, 2);
    edge(x, [w * 0.18, t], [w * 0.82, t], mix(RIM, K.ink, shade ? 0.6 : 0.3), 1.5); edge(x, [w * 0.18, t], [w * 0.18, b], mix(RIM, K.ink, shade ? 0.6 : 0.4), 1.2);
  }
  edge(x, [0.75, 0], [0.75, h], mix(RIM, K.ink, shade ? 0.55 : 0.25), 1.5);
}

if (typeof window !== 'undefined') void people('street').catch(() => {}); // (until they are here, the plain drawn ones walk)
const KINDS: Who['kind'][] = ['kurta', 'shirt', 'sari', 'jacket', 'boy', 'shirt', 'kurta'];
const CLOTH = ['#D5DFCE', '#1F4B55', '#7B1F24', '#C9B78A', '#175C39'];
/** One frame of the ride: ride 0 = far up the street, 1 = arrived; t in seconds walks the figures; a = the arrival (0..1, by scroll).
 *  Returns the doorway's centre.
 *  Back to front: the street and its buildings (with the doorway) · the building door's leaves · its light · the Investigator while he
 *  steps in (in the doorway, the wall hiding what is past its jambs) · everyone on the pavement · the tram (wheels behind its truck
 *  frame, under its body) · the Investigator on its platform (behind the dash), then on the step, the road and the pavement. */
export function drawStreet(x: CanvasRenderingContext2D, P: Painted, ride: number, t: number, busy: boolean, fade = true, a = 0): number[] {
  const { W, H, s, X0, F0, U, g } = P, slide = slideOf(ride, W), rock = a > 0 && a < 0.16 ? U * 0.006 * Math.sin((a / 0.16) * Math.PI * 2) * (1 - a / 0.16) : 0;
  P.log = typeof window !== 'undefined' && (window as unknown as { __streetLog?: boolean }).__streetLog ? [] : undefined;
  P.settling = false;
  // never a blank frame: until the painting is ready (a fast scroll can outrun the idle slices) a quick flat sketch of the same
  // street stands in, and the painting crossfades over it (a cut when motion is reduced or on the Still tier)
  const k = !P.ready ? 0 : fade ? Math.min(1, (performance.now() - P.readyAt) / 400) : 1;
  if (k < 1) sketch(x, P, slide, ride);
  if (k > 0) {
    x.globalAlpha = k;
    x.drawImage(P.bg, 0, 0, W, H);
    x.drawImage(P.farC, F0 + slide * 0.45, 0, P.farC.width / s, H);
    decked.on?.sky(x, P, slide, t); // (a festival's own day: lib/festive)
    x.drawImage(P.near, X0 + slide, 0, P.near.width / s, H);
    x.globalAlpha = 1;
  }
  const c = cast(P, ride, a, slide, rock, busy), bob = a > 0 && a < 0.16 ? U * 0.004 * Math.sin((a / 0.16) * Math.PI * 3) * (1 - a / 0.16) : 0, T = tramAt(P, rock, bob);
  // the platform's open front: the street shows through it, and whoever walks behind the tram shows there too, hidden only where the
  // dash, the poles, the conductor and the bulkhead are drawn in front (window.__streetNoPeople, tests only: nobody on the pavement)
  const noPeople = typeof window !== 'undefined' && !!(window as unknown as { __streetNoPeople?: boolean }).__streetNoPeople;
  const rain = P.ready && P.dest.kind === 'newspaper', sign = [P.stop.B.l + slide, P.stop.B.t, P.stop.B.r + slide, P.stop.B.b];
  if (rain) wet(x, P.stop, W, H - (W < 700 ? 88 : 56), slide, t, { l: 0, r: T.pd + U * 0.02, y: g + U * 0.1 }, sign);
  if (P.ready) event(x, P.stop, slide, a, t);
  /** anyone out in the rain: under an umbrella that leans with the gusts, the holder with it */
  const out = (px: number, py: number, h: number, w: Who, i: number) => { if (w.wet !== 'umbrella') return person(x, px, py, h, w); x.save(); x.translate(px, py); x.rotate(0.05 * gust(t ? t + i * 0.13 : 0)); x.translate(-px, -py); const d = person(x, px, py, h, w); umbrella(x, d.near, h, w.face ?? 1, t, i); x.restore(); return d; };
  buildingDoor(x, P, a, slide, c.entering ? c.me : undefined);
  P.log?.push({ k: 'fade', b: [k] });
  // people on the pavement, in front of the doors: the walkers (busy streets; a little faster than the street slides), then the cast.
  // Foreground layers (people, the tram) are code-drawn or painted whole, so they stay fully opaque while the street crossfades.
  if (!noPeople) decked.on?.pavement(x, P, slide, t);
  if (busy && !noPeople) {
    for (let j = 0; j < 8; j++) { const i = j % 7;
      // each walks at its own pace along the pavement (the street slides under them as the tram rides); the stride by ground distance
      // (spread over the whole length the tram runs, so nobody comes or goes on screen)
      const dir = j % 3 ? 1 : -1, all = W * (1.4 + runIn(W)), gx = (((((j * 0.37 + 0.11) % 1) * all + dir * t * U * PED * 0.55) % all) + all) % all - W * (0.2 + runIn(W)), wx = gx + slide, h = U * PED * (0.98 + (i % 3) * 0.02), wy = g + U * 0.042;
      const b = fig(wx, wy, h), gt = gaitOf(P, `walker${j}`, gx, wy, h, dir, true); if (wx < -h || wx > W + h) continue;
      P.log?.push({ k: 'walker', b: [...b, i, j] });
      const kd = P.dest.kind, white = kd === 'exchange' && i % 3 !== 2; // the brokers' white, the rain's umbrellas, loads carried on the head
      const load = (kd === 'shop' || kd === 'bank') && i % 3 === 2, soaked = kd === 'newspaper';
      out(wx, wy, h, { kind: white || (soaked && KINDS[i] === 'boy') ? 'kurta' : KINDS[i], pose: 'walk', ...gt.who, cloth: white ? '#E2E8DA' : CLOTH[i % 5], cloth2: CLOTH[(i + 2) % 5], skin: SKIN[i % 4], seed: i, t, load, ...(soaked ? { wet: i % 7 === 4 ? 'sack' : 'umbrella' } : {}) }, i); if (load) basket(x, wx, wy, h);
      P.log?.push({ k: 'person', b });
    }
  }
  for (const [fx, fy, h, w, lift] of noPeople ? [] : c.figs) {
    const b = fig(fx, fy, h); P.log?.push({ k: 'walker', b: [...b, -1] });
    // the newsboy's evening paper: held up by its foot in his hand (drawn first: his fingers over it)
    if (lift !== undefined) { const pose: Who = lift > 0.5 ? { ...w, grip: [fx - h * 0.2, fy - h * (0.66 + 0.3 * lift)] } : { ...w, pose: 'hold' }, G = person(x, fx, fy, h, pose).near, pw = h * 0.36; flutter(x, G[0], G[1], pw, h * 0.3, a * 9, 2, '#D5DFCE', '#13231C'); const d = person(x, fx, fy, h, pose); P.log?.push({ k: 'paper', b: [...d.near, G[0] - pw / 2, G[1], G[0] + pw / 2, G[1]] }); }
    else papers(P, out(fx, fy, h, w, 9));
    if (P.dest.kind === 'hotel' && w.seed === 81) { x.fillStyle = css(mix(K.brass, K.ox, 0.35)); x.fillRect(fx - h * 0.3, fy - h * 1.27, h * 0.6, h * 0.25); x.fillStyle = css(K.ink); for (const q of [-0.2, 0.14]) x.fillRect(fx + h * q, fy - h * 1.27, h * 0.05, h * 0.25); edge(x, [fx - h * 0.3, fy - h * 1.27], [fx + h * 0.3, fy - h * 1.27], RIM, 2); } // the trunk on his head
    P.log?.push({ k: 'person', b });
  }
  if (rain) cover(x, P.stop, slide, t);
  P.log?.push({ k: 'opening', b: [T.F(1e-4, T.Y(0.13)), T.F(1, T.Y(0.13)), T.F(1, T.Y(0.62)), T.F(1e-4, T.Y(0.62))].flatMap(([px, py]) => [px + rock, py + bob]) });
  // test only (tests/doors.spec.ts): everything behind the tram as one flat fill, to show that nothing of it shows inside the tram
  if (typeof window !== 'undefined' && (window as unknown as { __streetPlain?: boolean }).__streetPlain) { x.fillStyle = '#ff00ff'; x.fillRect(0, 0, W, H); }
  // the tram holds at the left (the camera rides it): its truck on the near rail, the wheels turning with the distance run (still once
  // it stops); the body over it on its springs, rocking as it settles. Fully opaque always: the painting once ready, until then the
  // sketch's flat inks (nothing behind it shows through during the crossfade)
  edge(x, [T.poleTop[0] + rock, T.poleTop[1] + bob], [T.poleTop[0] + rock - T.h * 1.1, H * 0.09], K.ink, 2); edge(x, [0, H * 0.09], [W, H * 0.09], mix(K.ink, K.teal, 0.3), 1.5);
  const axles = [T.truck - T.wb / 2, T.truck + T.wb / 2], turn = -slide / T.r;
  if (P.ready && P.wheel && P.truck) {
    for (const ax of axles) { x.save(); x.translate(ax, T.axleY); x.rotate(turn); x.drawImage(P.wheel, -T.r, -T.r, 2 * T.r, 2 * T.r); x.restore(); }
    x.strokeStyle = css(IRON_HI); x.lineWidth = 1.2; // the low sun along each wheel's lower rim (dull iron)
    for (const ax of axles) { x.beginPath(); x.arc(ax, T.axleY, T.r * 0.95, Math.PI * 0.3, Math.PI * 0.85); x.stroke(); }
    x.drawImage(P.truck, T.truck - T.half, T.bottom, 2 * T.half, P.truck.height / s);
    x.fillStyle = css(mix(K.ink, K.teal, 0.3)); x.fillRect(T.left - T.ov + 4 + rock, T.rt + bob - 0.6, T.front - T.left + T.ov - 4, 2.2); // (under the seam where the roof meets the side)
    x.drawImage(P.tram, P.tx + rock, P.ty + bob, P.tram.width / s, P.tram.height / s);
  } else sketchTram(x, P, T, rock, bob);
  const ends = [T.F(1.04, T.rt)], rt = T.rt + bob, mv = (p: number[]) => [p[0] + rock, p[1] + bob];
  P.log?.push({ k: 'tram', b: [T.left + rock, T.rt + bob, T.front + rock, T.bottom + bob] }, { k: 'rail', b: [0, T.rail, W, T.rail] },
    { k: 'roof', b: [T.left - T.ov + rock, rt, T.front + rock, rt] }, { k: 'roof-end', b: [T.front + rock, rt, ends[0][0] + rock, ends[0][1] + bob] },
    { k: 'tram-end', b: [T.front + rock, rt, Math.max(ends[0][0], T.front + T.lg) + rock, T.rail] },
    { k: 'tram-all', b: [T.left - Math.max(T.ov, T.lg) + rock, T.poleTop[1] + bob, Math.max(ends[0][0], T.front + T.lg) + rock, T.rail] },
    { k: 'ped', b: [U * PED] }, { k: 'saloon', b: [T.saloon[0] + rock, T.saloon[1] + rock] },
    { k: 'platform', b: [...T.plat] }, { k: 'dash', b: [T.pd, T.dashTop, T.plat[2], T.plat[3]] }, { k: 'grab', b: [T.pd - Math.max(1.8, T.h * 0.016), T.plat[1], T.pd - Math.max(1.8, T.h * 0.016), T.plat[3]] }, { k: 'grab', b: [T.plat[0] + T.h * 0.03, T.plat[1], T.plat[0] + T.h * 0.03, T.plat[3]] },
    { k: 'frame', b: [T.truck - T.half, T.bottom, T.truck + T.half, T.frameB] },
    { k: 'panel', b: [T.saloon[0] + rock, T.Y(0.44) + bob, T.saloon[1] + rock, T.Y(0.895) + bob] }, ...(P.adBox ? [{ k: 'ad', b: [P.adBox[0] + rock, P.adBox[1] + bob, P.adBox[2] + rock, P.adBox[3] + bob] }, { k: 'adtext', b: [P.adText![0] + rock, P.adText![1] + bob, P.adText![2] + rock, P.adText![3] + bob] }, { k: 'adcolours', b: [...P.adCol!] }] : []),
    // the tram's outline (opaque): the side, the roof plane, the front face
    { k: 'outline', b: [[T.left - T.ov, T.rt], [T.front, T.rt], [T.front, T.bottom], [T.left, T.bottom], [T.left, T.Y(T.e)], [T.left - T.ov, T.Y(T.e)]].flatMap(mv) },
    { k: 'outline', b: [[T.left - T.ov, T.rt], T.Rf(T.left, 1), T.Rf(T.front + T.ov * 0.3, 1), ends[0], [T.front, T.rt]].flatMap(mv) },
    // (the front end: its canopy fascia and its dash; open between them, the street showing through)
    { k: 'outline', b: [T.F(0, T.rt), T.F(1, T.rt), T.F(1, T.Y(0.13)), T.F(0, T.Y(0.13))].flatMap(mv) },
    { k: 'outline', b: [T.F(0, T.Y(0.62)), T.F(1, T.Y(0.62)), T.F(1, T.bottom), T.F(0, T.bottom)].flatMap(mv) },
    { k: 'front-open', b: [T.F(0.1, T.Y(0.3)), T.F(0.9, T.Y(0.3)), T.F(0.9, T.Y(0.55)), T.F(0.1, T.Y(0.55))].flatMap(mv) },
    { k: 'truck', b: [T.truck - T.half, T.bottom, T.truck + T.half, T.rail] });
  P.log?.push({ k: 'size', b: [T.h] });
  for (const w of T.windows) P.log?.push({ k: 'window', b: [w[0] + rock, T.Y(0.21) + bob, w[1] + rock, T.Y(0.43) + bob] });
  for (const ax of axles) P.log?.push({ k: 'wheel', b: [ax - T.r, T.axleY - T.r, ax + T.r, T.axleY + T.r] });
  // the bulkhead door: shut while the tram rides and arrives, open as he comes out (0.18-0.24), shut after him (0.38-0.44); the grab
  // pole by the bulkhead stands in front of it
  const Ba = (a0: number, a1: number) => cl((a - a0) / (a1 - a0)), dOpen = sm(Ba(0.18, 0.24)) * (1 - sm(Ba(0.38, 0.44))), dq = bulkheadDoor(x, T, dOpen);
  grab(x, T.plat[0] + T.h * 0.03, T.plat[1], T.plat[3], T.gw);
  P.log?.push({ k: 'bulkhead-door', b: [Math.min(dq[0][0], dq[3][0]), Math.min(dq[0][1], dq[1][1]), Math.max(dq[1][0], dq[2][0]), Math.max(dq[2][1], dq[3][1]), dOpen] });
  // (window.__streetNoRider, tests only: the conductor and the Investigator left out, so a test can see the platform's inside)
  const hide = !!(globalThis as { __streetNoRider?: boolean }).__streetNoRider;
  // the conductor: on the platform behind the dash at every stop and while the tram rides, facing the way it runs, his near hand on the
  // grab pole at the open side and his body leaning out from it, his weight on the pole; his feet stay planted on the floor. Riding,
  // he sways a little with the car (12.5 deg +-1.2); stopped, he straightens a little (10.5); as the Investigator comes out of the
  // bulkhead door and steps down past him he leans out further (up to 14) to make room
  const pass = sm(Ba(0.17, 0.24)) * (1 - sm(Ba(0.41, 0.46))), riding = a <= 0;
  const leanDeg = (riding ? 12.5 + 1.2 * Math.sin(t * 1.9 + slide / (U * 0.5)) : 10.5) * (1 - pass) + 14 * pass, lean = (leanDeg * Math.PI) / 180;
  const grip: [number, number] = [T.poleX, T.plat[3] - T.hC * 0.8];
  let ch: [number, number] = grip; if (!hide) onPlatform(x, T, () => { ch = person(x, T.cond, T.plat[3], T.hC, { ...CONDUCTOR, lean, grip }).near; });
  const reachR = T.cond + T.hC * (0.11 + Math.sin(lean) * 0.5);
  P.log?.push({ k: 'conductor', b: fig(T.cond, T.plat[3], T.hC) }, { k: 'conductor-hand', b: [...ch] },
    { k: 'conductor-pose', b: [CONDUCTOR.face!, leanDeg, ch[0], ch[1], T.poleX, T.cond, T.plat[3]] },
    { k: 'conductor-body', b: [Math.min(ch[0], T.cond - T.hC * 0.09) - T.hC * 0.02, T.plat[3] - T.hC, reachR, T.plat[3]] });
  // the passengers behind the saloon's glass, and the Investigator among them in the window by the bulkhead until he gets up (0.1)
  // and walks to the bulkhead door (0.2); only he gets off: the others ride on with the tram
  saloon(x, P, T, rock, bob, a, slide, busy ? t : 0, hide);
  // then out: in the doorway (only what is in the door shows), on the platform (through its open side), on the step, the road
  if (c.me && !c.entering && !hide) { const [fx, fy, h, w] = c.me;
    if (c.stage === 0) { x.save(); x.beginPath(); dq.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); x.clip(); onPlatform(x, T, () => person(x, fx, fy, h, w)); x.restore(); }
    else if (c.stage === 1) onPlatform(x, T, () => person(x, fx, fy, h, w)); else papers(P, person(x, fx, fy, h, w));
    P.log?.push({ k: 'investigator', b: fig(fx, fy, h) }, { k: 'inv-stage', b: [c.stage] }, { k: 'inv-pose', b: [w.face ?? 1, w.lean ?? 0, a] });
    const f = w.face ?? 1; P.log?.push({ k: 'inv-body', b: [f > 0 ? fx - h * 0.11 : fx - h * 0.16, fy - h, f > 0 ? fx + h * 0.16 : fx + h * 0.11, fy] }); }
  if (P.ready) fore(x, P.stop, W, H, c.cycle, t); if (rain) shower(x, P.stop, W, H - (W < 700 ? 88 : 56), t, sign);
  return [P.door[0] + slide, P.door[1]];
}
/** One leg of the arrival's script: from a to a, in so many seconds, or over so many body heights at a walk. */
type Leg = [from: number, to: number, secs: number, dist?: number];
/** The Investigator's way from his seat to the room, leg by leg (drawn in saloon() and cast()): what is walked takes as long as it is far. */
function legsOf(P: Painted): Leg[] {
  const T = tramGeo(P), { U, g } = P, h = T.hR, dw = Math.max(U * 0.1, 34), [wl, wr] = T.windows[T.windows.length - 1], dX = P.door[0], tel = P.dest.kind === 'telegraph', WE = tel ? 0.76 : 0.82;
  const way = [[T.oc + U * 0.04, g + U * 0.165], [(T.oc + dX) / 2, g + U * 0.06], [dX - dw * 0.6, g + U * 0.02]], far = Math.hypot(way[1][0] - way[0][0], way[1][1] - way[0][1]) + Math.hypot(way[2][0] - way[1][0], way[2][1] - way[1][1]);
  const walks: Leg[] = [[0, 0.03, 0.3], [0.03, 0.2, 0, ((wr - wl) / 2 + h * 0.35) / h], [0.2, 0.24, 0.2], [0.24, 0.3, 0.3], [0.3, 0.36, 0.4], [0.36, 0.41, 0.45], [0.41, 0.45, 0.65], [0.45, WE, 0, far / h]];
  return [...walks, ...(tel ? [[0.76, 0.78, 0.5], [0.78, 0.9, 1], [0.9, 1, 0.5]] as Leg[] : [[0.82, 0.84, 0.35], [0.84, 1, 0, (dw * 0.6) / h]] as Leg[])];
}
/** The arrival `dt` on from a. It only ever goes forward: the scroll starts it (lib/engine stop), and can't hurry it or wind it back. */
export function advance(P: Painted, a: number, dt: number) {
  if (a >= 1) return 1; const L = (P.legs ??= legsOf(P)), i = L.findIndex((q) => a < q[1] - 1e-9); if (i < 0) return 1; const [a0, a1, secs, dist] = L[i];
  if (!dist) return Math.min(a1, a + (dt * (a1 - a0)) / secs);
  if (P.leg?.i !== i) P.leg = { i, o: { x: ((a - a0) / (a1 - a0)) * dist, v: 0 } };
  const o = go(P.leg.o, dist, WALK, 2.4, 2.4, dt); return o.x >= dist ? a1 : a0 + ((a1 - a0) * o.x) / dist;
}
/** The stop from its beginning again (off screen), or as it is once the arrival is over. */
export function rewind(P: Painted, done: boolean) { P.done = done; P.leg = undefined; P.pace = P.ways = P.mo = undefined; }
/** Somebody's walk of `dist` body heights, begun when `on` first turns true and never unwalked: how much of it is behind them (0..1).
 *  `script`: the same by the arrival's place, for a frame that is set up at once. */
function way(P: Painted, id: string, on: boolean, script: number, dist: number, top = WALK, up = 2.4) {
  if (P.snap) return script; if (P.done || dist <= 0) return 1;
  const m = (P.ways ??= new Map()), o = m.get(id) ?? { x: 0, v: 0 }; m.set(id, o); if (on || o.x > 0) { go(o, dist, top, up, 2.4, P.dt); if (o.x < dist) P.settling = true; } return o.x / dist;
}
/** A moment that follows the arrival no faster than its whole range in `secs`; asks for the next frame while it is still moving. */
function paced(P: Painted, id: string, to: number, secs: number) {
  const m = (P.pace ??= new Map()), o = m.get(id) ?? 0, x = P.snap || P.done ? to : o + Math.max(0, Math.min(to - o, P.dt / secs));
  m.set(id, x); if (x !== to) P.settling = true; return x;
}
/** For tests: every paper a figure holds, with the hand holding it (lib/sprites Drawn). */
function papers(P: Painted, d: Drawn) { for (const q of d.papers) P.log?.push({ k: 'paper', b: [...q.hand, ...q.poly.flat()] }); }
/** How a figure last moved (per stop, per figure): its ground position, the way it faced, and when it last moved. */
type Track = { x: number; y: number; face: number; moved: number; ph: number };
/** A figure's walk from how it actually moved since its last frame (gx: its position on the ground, CSS px): it faces the way it
 *  moves, never walking backwards; the cycle runs by ground distance, one stride per STRIDE body heights, so each planted foot stays
 *  put; when it stops it settles into standing, feet together, within ~0.12 s. `rest`: the way it faces once settled (its script's).
 *  `stride` false: it moves but does not stride (stepping down off the tram, toward us). */
function gaitOf(P: Painted, id: string, gx: number, gy: number, h: number, rest: number, stride: boolean, turn = false) {
  const mo = (P.mo ??= new Map()), now = P.clock, o = mo.get(id), dx = o ? gx - o.x : 0;
  const tr: Track = o ?? { x: gx, y: gy, face: rest, moved: -1e9, ph: (rest * gx) / (STRIDE * h) };
  // a step of more than a fifth of the screen is a jump (a walker coming round again, a stop re-entered), not movement
  const jump = Math.abs(dx) > P.W * 0.2;
  // the cycle advances by the distance walked (always forward: it faces the way it goes), one cycle per STRIDE body heights
  // (under 9 px a second, the last creep of a walk, counts as standing)
  if (stride && !jump && Math.abs(dx) > Math.min(0.15, P.dt * 9)) { tr.face = Math.sign(dx); tr.moved = now; tr.ph += Math.abs(dx) / (STRIDE * h); }
  if (!stride) tr.moved = -1e9;
  tr.x = gx; tr.y = gy; mo.set(id, tr);
  const g = Math.max(0, 1 - (now - tr.moved) / 0.12); if (g > 0) P.settling = true;
  if (g <= 0 && turn) tr.face = rest; // settled: it turns only where its script turns it (to watch, to talk)
  const face = tr.face, phase = tr.ph, f = feetAt(phase, g);
  // for the tests: its feet on the ground (CSS px), which is planted, its facing, phase and gait, where it is and how far it moved
  P.log?.push({ k: `feet:${id}`, b: [gx + face * h * f.near.u, f.near.down ? 1 : 0, gx + face * h * f.far.u, f.far.down ? 1 : 0, face, phase, g, gx, jump ? 0 : dx, h] });
  return { who: { face, phase, gait: g } as Who, walking: g > 0, face, phase, gait: g };
}

/** One passenger: which window, where across it (0..1), height (as the Investigator's), seated, and what they are doing. */
type Pax = { win: number; u: number; h: number; sit: boolean; act: 'stand' | 'read' | 'strap'; who: Who; sway: number };
const PAX_KINDS: Who['kind'][] = ['shirt', 'kurta', 'jacket', 'sari', 'shirt', 'kurta', 'jacket', 'boy'];
/** The passengers for this stop (seeded by its building: each stop always the same): 5-8 across the saloon's windows but the
 *  Investigator's, one or two to a window; seated and standing, varied heights and headwear, one reading a newspaper, one on a strap. */
function paxOf(P: Painted, n: number): Pax[] {
  if (P.pax) return P.pax;
  const kinds = Object.keys(KIND_SEED), R = rnd(1 + KIND_SEED[P.dest.kind ?? 'shop'] * 977 + kinds.length), out: Pax[] = [];
  const wins = n - 1, total = Math.min(8, Math.max(5, wins + 1 + Math.floor(R() * 3)));
  const per = Array(wins).fill(1); for (let k = wins; k < total; k++) { let i = Math.floor(R() * wins); for (let j = 0; j < wins && per[i] >= 2; j++) i = (i + 1) % wins; per[i]++; }
  const reader = Math.floor(R() * total), strap = (reader + 1 + Math.floor(R() * (total - 1))) % total;
  let m = 0;
  per.forEach((c, win) => { for (let j = 0; j < c; j++, m++) {
    const act = m === reader ? 'read' : m === strap ? 'strap' : 'stand', sit = act === 'read' || (act === 'stand' && R() < 0.45);
    const kind = PAX_KINDS[Math.floor(R() * PAX_KINDS.length)], hat = kind === 'shirt' && R() < 0.5 ? 'pheta' as const : kind === 'boy' || kind === 'sari' ? undefined : R() < 0.3 ? 'topi' as const : undefined;
    out.push({ win, u: c === 1 ? 0.35 + R() * 0.3 : j === 0 ? 0.22 + R() * 0.1 : 0.66 + R() * 0.12, h: 0.86 + R() * 0.2, sit, act,
      who: { kind, face: R() < 0.5 ? 1 : -1, cloth: CLOTH[Math.floor(R() * 5)], cloth2: CLOTH[Math.floor(R() * 5)], skin: SKIN[Math.floor(R() * 4)], seed: 90 + m, hat }, sway: R() * 6 }); }
  });
  return (P.pax = out);
}
const KIND_SEED: Record<string, number> = { telegraph: 1, newspaper: 2, hotel: 3, bank: 4, exchange: 5, shop: 6 };
/** A colour seen through the tinted glass from the street: darker, lower in contrast. */
const dim = (c: string) => css(mix(mix(hex(c), SHADE, 0.66), K.brass, 0.1));

/** The saloon's windows: the passengers as soft figures against the lit saloon, behind tinted glass (they sway as the tram moves; the
 *  reader turns a page now and then), and the Investigator in the window by the bulkhead in full colour, a little brighter, until he
 *  gets up (0.03) and walks along the saloon to the bulkhead door (0.2), at a walking pace (his stride does the easing). */
function saloon(x: CanvasRenderingContext2D, P: Painted, T: ReturnType<typeof tramAt>, rock: number, bob: number, a: number, slide: number, t: number, hide: boolean) {
  const y0 = T.Y(0.2) + bob, y1 = T.Y(0.42) + bob, n = T.windows.length, pax = paxOf(P, n), hI = T.hR, Ba = (a0: number, a1: number) => cl((a - a0) / (a1 - a0));
  // the tram's sway: with the run (the distance slid) while it rides, and its rock as it settles
  const swayOf = (p: Pax) => Math.sin(slide / (P.U * 0.35) + p.sway) * hI * 0.012 * cl(slide / (P.W * 0.05)) + rock * 1.4;
  for (const [i, [wl, wr]] of T.windows.entries()) {
    const w0 = wl + rock, w1 = wr + rock, ps = pax.filter((p) => p.win === i);
    x.save(); x.beginPath(); x.rect(w0, y0, w1 - w0, y1 - y0); x.clip();
    for (const p of ps) {
      const h = hI * p.h, px = w0 + (w1 - w0) * p.u + swayOf(p), top = p.sit ? y0 + (y1 - y0) * 0.32 : y0 + (y1 - y0) * (p.act === 'strap' ? 0.12 : 0.04), py = top + h;
      const who: Who = { ...p.who, cloth: dim(p.who.cloth!), cloth2: dim(p.who.cloth2!), skin: dim(p.who.skin!), hair: dim('#16302B'), pose: p.act === 'strap' ? 'strap' : 'stand', t: 0 };
      if (p.act === 'strap') edge(x, [px + p.who.face! * h * 0.08, y0], [px + p.who.face! * h * 0.08, py - h * 1.12], mix(SHADE, K.brass, 0.35), Math.max(1, h * 0.012)); // the ceiling strap
      // a reader holds his paper up by its lower edge (his near hand on it)
      const d = person(x, px, py, h, p.act === 'read' ? { ...who, grip: [px + p.who.face! * h * 0.12, py - h * 0.615] } : who); papers(P, d);
      if (p.act === 'read') { // the newspaper held up, its near page turning now and then (busy stops, by the clock)
        const f = p.who.face!, turn = t ? cl(((t + p.sway * 3) % 9) / 0.7) : 1, flip = Math.cos(Math.PI * sm(turn)), L = d.near[0] - f * h * 0.06, R2 = L + f * h * 0.28, mid = (L + R2) / 2,
        ny = d.near[1] + h * 0.005; // its foot is where his hand is
        const pg = (l: number, r: number, c: RGB) => { x.fillStyle = css(c); x.beginPath(); x.moveTo(l, ny - h * 0.33); x.lineTo(r, ny - h * 0.34); x.lineTo(r, ny - h * 0.01); x.lineTo(l, ny); x.closePath(); x.fill(); };
        pg(L, R2, mix(mix(K.paper, SHADE, 0.45), K.brass, 0.1)); pg(mid, mid + (R2 - mid) * flip, mix(mix(K.paper, SHADE, 0.35), K.brass, 0.1));
        x.globalAlpha = 0.5; pg(L + f * h * 0.03, L + f * h * 0.12, mix(K.ink, SHADE, 0.4)); x.globalAlpha = 1;
        P.log?.push({ k: 'paper', b: [...d.near, L, ny - h * 0.33, R2, ny - h * 0.34, R2, ny - h * 0.01, L, ny] });
      }
      P.log?.push({ k: 'passenger', b: [...fig(px, py, h), i] });
    }
    // the glass: a faint warm sheen over them, the window's middle rail across
    x.globalAlpha = 0.22; x.fillStyle = css(LIT); x.fillRect(w0, y0, w1 - w0, y1 - y0); x.globalAlpha = 1;
    // white louvred shutters across the head of every window, as on the BEST cars of 1952 (SOURCES.md 1)
    const lv = (y1 - y0) * 0.2; x.fillStyle = css(mix(K.paper, LIT, 0.25)); x.fillRect(w0, y0, w1 - w0, lv); for (let q = 1; q < 4; q++) edge(x, [w0, y0 + (lv * q) / 3], [w1, y0 + (lv * q) / 3], mix(K.paper, K.ink, 0.5), 1);
    x.restore();
    edge(x, [w0, (y0 + y1) / 2], [w1, (y0 + y1) / 2], mix(K.paper, K.ink, 0.45), 1.2);
  }
  if (a < 0.2 && !hide) {
    const [wl, wr] = T.windows[n - 1], w0 = wl + rock, w1 = wr + rock, sx = (w0 + w1) / 2 + ((w1 - w0) / 2 + hI * 0.35) * Ba(0.03, 0.2), sy = y0 + (y1 - y0) * 0.18 + hI;
    const gt = gaitOf(P, 'inv-saloon', sx - rock, sy, hI, 1, true); // (along the saloon's floor: the tram's rock is not his walking)
    x.save(); x.beginPath(); x.rect(w0, y0, w1 - w0, y1 - y0); x.clip();
    person(x, sx, sy, hI, { ...INV, ...gt.who, pose: gt.walking ? 'walk' : 'stand', cloth: css(mix(hex(INV.cloth!), K.paper, 0.15)), cloth2: css(mix(hex(INV.cloth2!), RIM, 0.2)) });
    x.globalAlpha = 0.06; x.fillStyle = css(LIT); x.fillRect(w0, y0, w1 - w0, y1 - y0); x.globalAlpha = 1; x.restore();
    edge(x, [w0, (y0 + y1) / 2], [w1, (y0 + y1) / 2], mix(K.paper, K.ink, 0.45), 1.2);
    P.log?.push({ k: 'investigator-saloon', b: fig(sx, sy, hI) }, { k: 'saloon-window', b: [w0, y0, w1, y1] });
  }
}

/** a figure's box (feet at x, y; h tall) */
const fig = (fx: number, fy: number, h: number) => [fx - h * 0.3, fy - h, fx + h * 0.3, fy];
/** A standing pedestrian on the pavement (x U): the walkers and the tram are sized against it. */
export const PED = 0.155;
/** The advertising board on the tram, per stop (invented, matching each case; [DRAFT] in COPY_REVIEW.md) */
const TILT = Math.tan((11 * Math.PI) / 180); // the front face's top edge: a gentle three-quarter angle of its own
/** The tram on screen (CSS px), fixed per stop: a long, low single-deck car on one four-wheel truck (Brill 21E style), sized against
 *  the people: rail to roof edge 1.78 standing pedestrians, so nobody walking behind it shows above its roof. About 2.6 times as long as
 *  the body is tall (six saloon windows; down to 2.2 and five where the screen is too narrow), the far end 6.5% of the width from the
 *  left edge. The case building's door moves right as far as the tram needs (room to step down and walk), within its building.
 *  The eye is above the tram: its roof is a plane seen from above, receding at the same gentle angle as the front face's top edge
 *  (11 degrees), toward its own vanishing point (F), gentler than the street's. An open end platform before the front end (period
 *  Bombay cars: MOODBOARD 18-19). Under the body a long, dark truck frame, the wheels a fifth of the body's height across and mostly
 *  behind it (only their lower part shows). */
function tramGeo(P: Painted) {
  const { W, U, g, dest } = P, ped = U * PED, h = (ped * 1.78) / 1.12; // rail to roof edge: 2r + gap + 0.835h = 1.12h
  // the body's bottom 0.285h above the rail; the truck's open frame under it, the wheels (a fifth of the body's height across) half
  // hidden behind it: its lower member ends just above the axles, the hubs showing below
  const rail = g + U * 0.15, r = h * 0.1, axleY = rail - r, bottom = rail - h * 0.285, top = bottom - h * 0.905, frameB = axleY - r * 0.04;
  const Y = (f: number) => top + h * f, rt = Y(0.07), e = 0.16; // the letterboard (eave) from the roof edge to e
  const ov = h * 0.05, lg = h * 0.12, edgeL = W * 0.065, left = edgeL + Math.max(ov, lg), fw = h * 0.55, dy = fw * TILT;
  const dw = Math.max(U * 0.1, 34), maxDX = dest.r - dw / 2 - U * 0.015;
  const need = (f: number) => Math.max(f + fw + dw / 2 + U * 0.02, f - h * 0.3185 + U * 0.1 + dw * 0.6); // he steps down 0.3185h behind the front
  let front = left + h * 2.6; if (need(front) > maxDX) front = Math.max(left + h * 2.2, front - (need(front) - maxDX)); front = Math.round(front);
  const bdoor = Math.min(maxDX, Math.max(dest.l + dw * 0.5 + U * 0.015, need(front))), L = front - left; // (the nearest place for it: four steps from the tram)
  const Dx = h * 3, k = fw / Dx, vy = rt - Dx * TILT;
  const F = (u: number, y: number) => [front + Dx * k * u, y + (vy - y) * k * u];
  const Rf = (x: number, d: number) => [x + fw * d, rt - dy * d]; // a point on the roof plane: along the car, d across it (0 near, 1 far)
  // the open end platform (no doors): from the saloon's bulkhead to the front, the canopy's fascia to the floor; the waist-high dash
  // on its front, wrapping round the corner onto our side back to pd; he rides behind it, one hand on the grab pole at pd, and steps
  // down through the open part (centre oc) onto the step, then the road
  const plat = [front - h * 0.39, Y(0.11), front, bottom], dashTop = Y(0.62), pd = front - h * 0.2;
  // the bulkhead door (u across the bulkhead, from its corner at plat[0], as the front end's F): the Investigator comes out of it, onto
  // the platform at oc and down onto the step there; the conductor stands behind the dash, his hand on the grab pole at the open side
  const bd = [0.0, 0.2], oc = plat[0] + fw * (bd[0] + bd[1]) / 2, gw = Math.max(1.8, h * 0.016), poleX = pd - gw;
  const hR = U * 0.145 * (W < 600 ? 1.3 : 1.15), hC = U * PED, cond = poleX + hC * 0.13, stepY = bottom + h * 0.04; // his pavement size throughout
  const w0 = left + h * 0.07, w1 = plat[0] - h * 0.07, n = Math.max(5, Math.min(6, Math.floor((w1 - w0 + h * 0.07) / (h * 0.37)))), wg = h * 0.07, ww = (w1 - w0 - wg * (n - 1)) / n;
  const windows = Array.from({ length: n }, (_, i) => [w0 + i * (ww + wg), w0 + i * (ww + wg) + ww]);
  // the truck: its frame most of the saloon's length (82%), centred under it, the axles 55% of it apart
  const saloon = [left, plat[0]], sl = saloon[1] - saloon[0], wb = sl * 0.55, half = sl * 0.41, truck = (saloon[0] + saloon[1]) / 2;
  const deck = [left + h * 0.1, front - h * 0.12, 0.35, 0.75, h * 0.09], pole = front - L * 0.4; // clerestory: from, to, depth from, to, height
  const poleTop = [Rf(pole, 0.55)[0], Rf(pole, 0.55)[1] - deck[4] - h * 0.07];
  return { h, L, left, edgeL, front, top, rail, bottom, Y, F, Rf, k, fw, dy, rt, e, saloon, r, wb, half, plat, dashTop, pd, oc, bd, gw, poleX, hR, hC, cond, stepY, frameB, axleY, ov, lg, windows, pole, poleTop, deck, truck, bdoor, ped };
}
/** This frame: the body (and its platform) swayed by `rock` and lifted by `bob` on the springs; the truck stays on the rail. */
function tramAt(P: Painted, rock: number, bob = 0) {
  const G = tramGeo(P);
  return { ...G, plat: [G.plat[0] + rock, G.plat[1] + bob, G.plat[2] + rock, G.plat[3] + bob], dashTop: G.dashTop + bob, pd: G.pd + rock, oc: G.oc + rock, poleX: G.poleX + rock, cond: G.cond + rock, stepY: G.stepY + bob };
}
/** Lettering on the tram's front end (the display face, in its perspective): between u0 and u1 across it, from y0 to y1 at its near edge. */
function letterOn(x: CanvasRenderingContext2D, G: ReturnType<typeof tramGeo>, u0: number, u1: number, y0: number, y1: number, text: string, color: string) {
  const o = G.F(u0, y0), e = G.F(u1, y0), hh = (y1 - y0) * (1 - G.k * (u0 + u1) / 2);
  x.save(); x.font = '400 100px Rozha, serif'; const tw = x.measureText(text).width;
  x.transform((e[0] - o[0]) / tw, (e[1] - o[1]) / tw, 0, hh / 100, o[0], o[1]); x.fillStyle = color; x.fillText(text, 0, 84); x.restore();
}
/** Ad board colours per stop (the site's palette), board and lettering; neighbouring stops differ; lettering at 4.5:1 or more. */
const BOARDS: Record<string, [RGB, RGB]> = {
  artc: [K.paper, K.ink], inferscale: [K.green, K.paper], fleetright: [mix(K.brass, K.paper, 0.22), K.ink],
  kavachpay: [K.teal, K.paper], bharatterminal: [K.paper, K.ink], neurofin: [K.green, K.paper],
};
/** An ad board fixed to the tram's side: a soft shadow on the red below and to the right, the board with a slight enamel texture and
 *  light wear at its edges, a thin darker frame, a rivet at each corner; the name and slogan centred as one group with a small diamond
 *  between them (one line), or two centred lines (phones: name, then slogan), with at least a cap height of padding all round. */
function adBoard(x: CanvasRenderingContext2D, P: Painted, [name, slogan]: [string, string], [bg, fg]: [RGB, RGB], bx: number, by: number, bw: number, bh: number, two: boolean) {
  const sd = Math.max(1.5, bh * 0.06);
  x.save(); x.globalAlpha = 0.45; x.fillStyle = css(mix(K.ox, K.ink, 0.75)); x.fillRect(bx + sd, by + sd * 1.2, bw, bh); x.globalAlpha = 0.25; x.fillRect(bx + sd * 1.8, by + sd * 2, bw, bh); x.restore();
  dabs(x, rect(bx, by, bx + bw, by + bh), mix(bg, K.ink, 0.06), mix(bg, K.paper, 0.1), (px, py) => 0.5 + 0.15 * Math.sin(px * 0.3 + py * 0.2), 0.2, 2.5, 4, 1.2);
  const wr = rnd(bx * 7 + by); x.fillStyle = css(mix(bg, K.ink, 0.25)); // light wear: a few chips along the edges
  for (let i = 0; i < 10; i++) { const t = wr(), e = Math.floor(wr() * 4), cw = 0.6 + wr() * 1.4; x.globalAlpha = 0.35; x.fillRect(e < 2 ? bx + t * bw : e === 2 ? bx : bx + bw - cw, e === 0 ? by : e === 1 ? by + bh - cw : by + t * bh, cw, cw); }
  x.globalAlpha = 1;
  const fr = Math.max(1, bh * 0.03); x.strokeStyle = css(mix(bg, K.ink, 0.55)); x.lineWidth = fr; x.strokeRect(bx + fr / 2, by + fr / 2, bw - fr, bh - fr);
  const rv = Math.max(0.9, bh * 0.035); for (const [rx, ry] of [[bx + rv * 2.4, by + rv * 2.4], [bx + bw - rv * 2.4, by + rv * 2.4], [bx + rv * 2.4, by + bh - rv * 2.4], [bx + bw - rv * 2.4, by + bh - rv * 2.4]]) {
    x.fillStyle = css(mix(K.brass, K.ink, 0.35)); x.beginPath(); x.arc(rx, ry, rv, 0, 7); x.fill(); x.fillStyle = css(mix(K.paper, RIM, 0.5)); x.beginPath(); x.arc(rx - rv * 0.3, ry - rv * 0.3, rv * 0.4, 0, 7); x.fill(); }
  // the lettering: the largest size whose group (and a cap height of padding all round, inside the frame) fits
  const q = two ? 0.9 : 0.78, FN = (n: number) => `400 ${n}px Rozha, serif`, FS = (n: number) => `600 ${n * q}px Mukta, sans-serif`;
  const m = (f: string, t: string) => { x.font = f; const r = x.measureText(t); return { w: r.width, a: r.actualBoundingBoxAscent, d: r.actualBoundingBoxDescent }; };
  const lay = (n: number) => { const N = m(FN(n), name), S = m(FS(n), slogan), cap = m(FN(n), 'H').a, dia = n * 0.32, g = n * 0.45;
    if (!two) { const w = N.w + g + dia + g + S.w, top = Math.max(N.a, S.a), h = top + Math.max(N.d, S.d); return { n, cap, w, h, N, S, dia, g, top }; }
    const gap = n * 0.2, h = N.a + N.d + gap + S.a + S.d; return { n, cap, w: Math.max(N.w, S.w), h, N, S, dia, g: gap, top: N.a }; };
  const iw = bw - 2 * fr, ih = bh - 2 * fr; let lo = 4, hi = bh; for (let k = 0; k < 18; k++) { const mid = (lo + hi) / 2, L = lay(mid); if (L.w + 2 * L.cap <= iw && L.h + 2 * L.cap <= ih) lo = mid; else hi = mid; }
  const L = lay(lo), cx = bx + bw / 2, ty = by + (bh - L.h) / 2, ink = css(fg);
  x.save(); x.fillStyle = ink; x.textBaseline = 'alphabetic';
  if (!two) { const x0 = cx - L.w / 2, base = ty + L.top; x.font = FN(L.n); x.fillText(name, x0, base); x.font = FS(L.n); x.fillText(slogan, x0 + L.N.w + L.g + L.dia + L.g, base);
    const dx = x0 + L.N.w + L.g + L.dia / 2, dy = base - L.cap / 2; x.beginPath(); x.moveTo(dx, dy - L.dia / 2); x.lineTo(dx + L.dia / 2, dy); x.lineTo(dx, dy + L.dia / 2); x.lineTo(dx - L.dia / 2, dy); x.closePath(); x.fill(); }
  else { x.font = FN(L.n); x.fillText(name, cx - L.N.w / 2, ty + L.N.a); x.font = FS(L.n); x.fillText(slogan, cx - L.S.w / 2, ty + L.N.a + L.N.d + L.g + L.S.a); }
  x.restore();
  P.adPx = L.n * q; P.adLines = two ? 2 : 1; P.adBox = [bx, by, bx + bw, by + bh]; P.adText = [cx - L.w / 2, ty, cx + L.w / 2, ty + L.h]; P.adCol = [...bg, ...fg];
}
/** A wheel, iron: the disc in shadow, a lit tyre edge round its rim, a hub with its boss; no spokes, no brass. */
function wheelArt(x: CanvasRenderingContext2D, r: number) {
  const ring = (k: number): Poly => Array.from({ length: 28 }, (_, i) => [r + Math.cos((i / 28) * Math.PI * 2) * r * k, r + Math.sin((i / 28) * Math.PI * 2) * r * k]);
  dabs(x, ring(1), mix(IRON_LO, K.ink, 0.2), mix(IRON, IRON_LO, 0.3), (px, py) => 1 - Math.hypot(px - r, py - r) / r, 0.6, 2, 4, 1.5);
  x.strokeStyle = css(mix(IRON_LO, K.ink, 0.5)); x.lineWidth = Math.max(1.2, r * 0.14); x.beginPath(); x.arc(r, r, r * 0.9, 0, 7); x.stroke(); // the tyre
  x.strokeStyle = css(IRON_HI); x.lineWidth = Math.max(1, r * 0.07); x.beginPath(); x.arc(r, r, r * 0.97, 0, 7); x.stroke(); // its rim edge
  x.strokeStyle = css(mix(IRON, IRON_LO, 0.5)); x.lineWidth = Math.max(0.8, r * 0.05); x.beginPath(); x.arc(r, r, r * 0.62, 0, 7); x.stroke(); // the web
  dabs(x, ring(0.3), IRON, IRON_HI, (px, py) => 1 - Math.hypot(px - r, py - r) / (r * 0.3), 0.6, 1.2, 2, 1); // the hub
  x.fillStyle = css(mix(IRON_LO, K.ink, 0.3)); x.beginPath(); x.arc(r, r, r * 0.12, 0, 7); x.fill(); // the axle end
}
/** The truck under the tram (0,0 at the body's bottom edge, `half` either side of its centre), drawn over the wheels, open like the
 *  photograph's (MOODBOARD 18): two separate members (top, bottom) with the street and shadow showing between them; at each axle an
 *  axle box on the bottom member and a stack of five leaf-spring leaves above it, shackled to the top member; posts at the ends;
 *  below, between the wheels, the brake rigging (hangers to the shoes, the pull rod). Mid brown-grey iron, darker shadow edges, no
 *  brass. */
function truckArt(x: CanvasRenderingContext2D, G: ReturnType<typeof tramGeo>) {
  const { half, wb, r, h } = G, ay = G.axleY - G.bottom, fb = G.frameB - G.bottom, m = h * 0.03, bm = h * 0.028, rc = fb - bm;
  const x0 = 1, x1 = 2 * half - 1, member = (y0: number, y1: number) => {
    dabs(x, rect(x0, y0, x1, y1), IRON, IRON_HI, (_, py) => 1 - (py - y0) / (y1 - y0), 0, 1.5, 4, 1.2);
    edge(x, [x0, y0 + 0.5], [x1, y0 + 0.5], IRON_HI, 1); edge(x, [x0, y1 - 0.5], [x1, y1 - 0.5], mix(IRON_LO, K.ink, 0.5), 1.2);
  };
  member(0, m); member(rc, fb); // the top and bottom members, open between
  for (const ex of [x0 + r * 0.15, x1 - r * 0.15]) { dabs(x, rect(ex - r * 0.12, m, ex + r * 0.12, rc), IRON, IRON_HI, () => 0.5, Math.PI / 2, 1.2, 2.5, 1); edge(x, [ex + r * 0.12, m], [ex + r * 0.12, rc], mix(IRON_LO, K.ink, 0.5), 1); } // end posts
  for (const ax of [half - wb / 2, half + wb / 2]) {
    // the axle box: a block on the bottom member over the axle, lit on top, its shadow side dark
    const bw = r * 0.36, bt = rc - h * 0.03, bb = fb + h * 0.004;
    dabs(x, rect(ax - bw, bt, ax + bw, bb), mix(IRON, IRON_HI, 0.3), IRON_HI, (_, py) => 1 - (py - bt) / (bb - bt), Math.PI / 2, 1.2, 2.5, 1);
    edge(x, [ax - bw, bt + 0.5], [ax + bw, bt + 0.5], mix(IRON_HI, K.paper, 0.2), 1.2); edge(x, [ax + bw, bt], [ax + bw, bb], mix(IRON_LO, K.ink, 0.5), 1.4); edge(x, [ax - bw, bt], [ax - bw, bb], IRON_LO, 1);
    // the leaf spring over it: five leaves, longest on top, bowed down onto the box, each its own lit edge and shadow; the shackles
    const sw = r * 1.2, st = m + h * 0.012, sb = bt - h * 0.004, n = 5, lw = Math.max(1.1, (sb - st) / (n + 2.5));
    for (let i = 0; i < n; i++) { const w = sw * (1 - i * 0.16), y = st + i * lw * 1.15, bow = (sb - st) * 0.45; x.lineCap = 'round';
      x.strokeStyle = css(mix(IRON_LO, K.ink, 0.4)); x.lineWidth = lw; x.beginPath(); x.moveTo(ax - w, y + 0.7); x.quadraticCurveTo(ax, y + bow + 0.7, ax + w, y + 0.7); x.stroke();
      x.strokeStyle = css(i ? IRON : IRON_HI); x.lineWidth = lw * 0.7; x.beginPath(); x.moveTo(ax - w, y); x.quadraticCurveTo(ax, y + bow, ax + w, y); x.stroke(); }
    x.lineCap = 'butt';
    for (const sx of [ax - sw, ax + sw]) edge(x, [sx, m], [sx, st + 1], IRON_HI, Math.max(1.2, h * 0.009));
  }
  // the brake rigging between the wheels: a hanger from the bottom member down to each shoe on the wheel's inner side, the pull rod
  const sy = ay + r * 0.45, a0 = half - wb / 2 + r * 0.95, a1 = half + wb / 2 - r * 0.95;
  for (const [hx, sx] of [[a0 + r * 0.5, a0], [a1 - r * 0.5, a1]]) { edge(x, [hx, fb], [sx, sy], IRON_HI, Math.max(1, h * 0.008)); edge(x, [sx, sy - r * 0.35], [sx, sy + r * 0.2], mix(IRON, IRON_HI, 0.5), Math.max(1.4, h * 0.012)); }
  edge(x, [a0, sy - r * 0.05], [a1, sy - r * 0.05], mix(IRON, IRON_HI, 0.6), Math.max(1, h * 0.007));
}

// ---------- the arrival (Part C): the scroll starts it, time plays it (advance), never backwards ----------
// a 0-0.16 the tram settles (he rides in the saloon; the conductor on the platform) · 0.1-0.45 he walks to the bulkhead door, comes out
// onto the platform and steps down · 0.45-0.82 crosses to the door
// (on busy streets a passer-by steps aside) · 0.8-0.95 pushes it open, warm light across the pavement · steps in · then the iris (engine).
// One small touch per case. Reduced motion and Still: a = 1, one frame at the open door.
const cl = (v: number) => Math.min(1, Math.max(0, v)), sm = (v: number) => v * v * (3 - 2 * v);
/** the tram's conductor: khaki tunic and trousers, a dark cap, his ticket bag; one hand on the grab pole */
const CONDUCTOR: Who = { kind: 'conductor', cloth: '#B8A777', cloth2: '#2E3A2C', skin: SKIN[2], seed: 71, pose: 'stand', face: 1 };
const MANILA = '#C9B78A', WOOD = mix(K.ox, K.ink, 0.45), INV: Who = { kind: 'jacket', cloth: '#D5DFCE', cloth2: '#A9853F', skin: SKIN[1], seed: 3, file: MANILA };
type Fig = [number, number, number, Who, number?]; // feet x, y, height, look, the slip's lift (newsboy)
const flat = (x: CanvasRenderingContext2D, l: number, t: number, r: number, b: number, c: RGB) => { x.fillStyle = css(c); x.fillRect(l, t, r - l, b - t); };
/** How far the building door is open (0 shut, 1 open): the errand boy opens it at the shop, the runner at the exchange, else the Investigator. */
const openOf = (k: Kind | undefined, a: number) => { const B = (a0: number, a1: number) => cl((a - a0) / (a1 - a0)); return sm(k === 'shop' ? B(0.62, 0.74) : k === 'exchange' ? B(0.7, 0.8) : B(0.8, 0.95)); };

/** Who is on the pavement this frame: the cast by depth, and the Investigator (entering: he is in the doorway, stepping in). */
function cast(P: Painted, ride: number, a: number, slide: number, rock: number, busy: boolean): { figs: Fig[]; me?: Fig; entering: boolean; stage: number; cycle: number } {
  const { W, U, g } = P, k = P.dest.kind, B = (a0: number, a1: number) => cl((a - a0) / (a1 - a0));
  const dX = P.door[0] + slide, dw = Math.max(U * 0.1, 34), T = tramAt(P, rock), y1 = T.plat[3], dc = T.oc;
  const hP = T.hR, hR = hP, yR = g + U * 0.165; // one size throughout: riding, stepping down, on the pavement
  const figs: Fig[] = [], gp = g + U * 0.012; let me: Fig | undefined, entering = false, stage = 4;
  // the slip handed over at the telegraph office's door: eased and paced (at least ~1 s however fast the scroll), the slip always in a
  // hand: the clerk's, then (from 0.42) the Investigator's, then tucked into his case file. e: the handover 0..1 (shaped by sm)
  const tel = k === 'telegraph', WE = tel ? 0.76 : 0.82, ho = tel ? paced(P, 'handover', B(0.78, 0.9), 1.0) : 0, e = sm(ho);
  const reach = sm(cl(e / 0.35)) * (1 - sm(cl((e - 0.5) / 0.3))), tuck = sm(cl((e - 0.85) / 0.15)); if (tel) P.log?.push({ k: 'handover', b: [ho, e, a] });
  const hC = U * 0.145, cFar = Math.max(0, (dw * 1.5 - (hP + hC) * 0.17) / hC), given = ho >= 0.999 && a > 0.9; // (the clerk's steps to him and back)
  const back = tel ? way(P, 'clerk-back', given, given ? 1 : 0, cFar) : 0, enter = tel ? way(P, 'enter', back >= 0.999, back >= 0.999 ? sm(B(0.92, 1)) : 0, (dw * 0.6) / hP) : 0, comes = tel ? way(P, 'clerk', a > 0.68, sm(B(0.7, 0.77)), cFar) : 0;
  const iX = dX - dw * 0.6, iY = g + U * 0.02, hI = hP;
  const clerkX = (hc: number) => { const c0 = dX + dw * 0.9, c1 = Math.min(c0, iX + (hI + hc) * 0.17); return c0 + (c1 - c0) * comes * (1 - back); };
  // where the two hands meet: halfway between them, a little below the shoulders
  const meet = (hc: number): [number, number] => { const cx = clerkX(hc); return [(cx + iX) / 2, ((gp - hc * 0.66) + (iY - hI * 0.66)) / 2]; };
  const lerp2 = (p: number[], q: number[], u: number): [number, number] => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
  const clerkHand = (cx: number, hc: number) => lerp2([cx - hc * 0.05, gp - hc * 0.5], meet(hc), reach);
  const invHand = (fx: number, fy: number, h: number) => { const rest = [fx + h * 0.05, fy - h * 0.5], file = [fx + h * 0.07, fy - h * 0.67], M = meet(U * 0.145);
    return e < 0.5 ? lerp2(rest, M, reach) : lerp2(M, file, sm(cl((e - 0.5) / 0.35))); };
  if (a >= 0.24) {
    const pk = (pts: number[][], u: number, h: number) => { const L = pts.slice(1).reduce((d, q, i) => d + Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]), 0), [px, py] = along(pts, u); return [px, py, (u * L) / (h * 0.85)]; };
    // out of the bulkhead door (in its doorway 0.24-0.3), forward onto the platform's floor (0.3-0.36), down onto the step (0.36-0.41),
    // then the road (0.41-0.45): beside the conductor, never through him
    const ox = dc - hR * 0.06, door = [ox, T.F((T.bd[0] + T.bd[1]) / 2, T.bottom)[1]], plat = [ox, y1], stp = [ox, T.stepY], road = [dc + U * 0.04 + slide, yR]; // a little left of the door's middle: clear of the conductor's hand on the pole
    const walk = [road, [(dc + slide + dX) / 2, g + U * 0.06], [dX - dw * 0.6, g + U * 0.02]];
    let fx: number, fy: number, ph: number, h: number;
    if (a < 0.45) { const legs: [number, number, number[], number[]][] = [[0.24, 0.3, door, door], [0.3, 0.36, door, plat], [0.36, 0.41, plat, stp], [0.41, 0.45, stp, road]];
      stage = legs.findIndex(([, a1]) => a < a1); const [a0, a1, p, q] = legs[stage], u = sm(B(a0, a1));
      fx = p[0] + (q[0] - p[0]) * u; fy = p[1] + (q[1] - p[1]) * u; ph = stage + u; h = hR; }
    else if (a < WE) { const u = B(0.45, WE); [fx, fy, ph] = pk(walk, u, hR); h = hR + (hP - hR) * u; }
    else { const u = tel ? enter : B(0.84, 1); fx = dX - dw * 0.6 + dw * 0.6 * u; fy = g + U * 0.02 - U * 0.016 * u; ph = u * 1.2; h = hP * (1 - 0.05 * u); entering = Math.abs(fx - dX) < dw * 0.25; }
    const pushing = !tel && k !== 'shop' && k !== 'exchange' && a > 0.79 && a < 0.9; void ph;
    // he faces the way he moves (scrolling back, he turns and walks back), his stride by distance; stopped, he stands. Out of the
    // bulkhead door and down (the doorway, the platform, the step) he faces out toward the step and the road, moving toward us, not
    // along: no stride, he steps down whole. At the building's door he faces it (right), leaning a little toward it
    const gt = gaitOf(P, 'inv', fx - slide, fy, h, 1, stage >= 3, stage < 3 || a > WE - 0.02);
    const lean = a >= WE && !gt.walking ? 0.1 * sm(B(WE, WE + 0.03)) + 0.05 * reach : 0;
    me = [fx, fy, h, { ...INV, ...gt.who, pose: gt.walking ? 'walk' : pushing ? 'talk' : 'stand', lean, ...(tel && ho > 0 ? { grip: invHand(fx, fy, h), chit: e >= 0.42 ? '#D5DFCE' : undefined, tuck } : {}) }];
  }
  if (busy && a > 0) { // the passer-by: walks in, steps back toward the shopfront to let the Investigator by, turns to watch
    const d0 = dc + slide, xs = d0 + (dX - d0) * 0.7, w = way(P, 'passer', true, sm(B(0, 0.5)), 1.9), q = way(P, 'passer-aside', w >= 0.999 && a > 0.45, sm(B(0.5, 0.62)), 0.4), px = xs + U * 0.285 * (1 - w), py = g + U * 0.03 - U * 0.026 * q;
    const hp = U * 0.15 - U * 0.01 * q, gt = gaitOf(P, 'passer', px - slide, py, hp, a > 0.72 ? 1 : -1, true, a > 0.62);
    figs.push([px, py, hp, { kind: 'kurta', cloth: '#D5DFCE', cloth2: '#1F4B55', skin: SKIN[0], seed: 21, ...gt.who, pose: gt.walking ? 'walk' : 'stand', ...(k === 'newspaper' ? { wet: 'umbrella' } : {}) }]);
  }
  // the telegraph clerk with the Investigator's slip: he steps over to meet him at the door, holds it out, lets go once it is in the
  // Investigator's hand (who tucks it into his case file), and steps back out of the doorway
  if (tel) { const hc = hC, cx = clerkX(hc), gt = gaitOf(P, 'clerk', cx - slide, gp, hc, -1, true, true);
    figs.push([cx, gp, hc, { kind: 'shirt', cloth: MANILA, cloth2: '#1F4B55', skin: SKIN[2], seed: 31, ...gt.who, pose: gt.walking ? 'walk' : 'stand', lean: 0.08 * reach, ...(ho > 0 && !gt.walking ? { grip: clerkHand(cx, hc) } : {}), chit: e < 0.42 ? '#D5DFCE' : undefined }]); }
  if (k === 'newspaper') { const A = awning(P.stop), l = A.l + slide + U * 0.05, room = dX - dw * 1.15 - l, n = Math.max(1, Math.min(4, Math.floor(room / (U * 0.085)))); // they wait for the rain and the paper, close to the wall
    for (let i = 0; i < n; i++) figs.push([l + (n > 1 ? (room * i) / (n - 1) : 0), gp + U * 0.004 * (i % 2), U * (0.131 + 0.004 * ((i * 2) % 3)), { kind: (['jacket', 'sari', 'kurta', 'shirt'] as const)[i], cloth: ['#3E4F49', '#1F4B55', '#D5DFCE', '#C9B78A'][i], cloth2: ['#3E4F49', '#A9853F', '#1F4B55', '#13231C'][i], skin: SKIN[i], seed: 90 + i, face: i === 1 ? -1 : 1, pose: i === 2 ? 'read' : 'stand' }]); }
  if (k === 'newspaper') figs.push([dX + dw * 1.0, gp, U * 0.12, { kind: 'boy', cloth: '#D5DFCE', cloth2: '#7B1F24', skin: SKIN[3], seed: 41, face: -1, pose: 'talk' }, sm(B(0.5, 0.7))]);
  if (k === 'exchange' && a > 0.74) { const u = way(P, 'runner', true, sm(B(0.74, 1)), 0.5 / 0.145, WALK_MAX - 0.02), rx = dX + U * 0.5 * u, gt = gaitOf(P, 'runner', rx - slide, 0, U * 0.145, 1, true); figs.push([rx, g + U * 0.03 * u + U * 0.004, U * 0.145, { kind: 'shirt', cloth: '#D5DFCE', cloth2: '#13231C', skin: SKIN[0], seed: 51, ...gt.who, pose: gt.walking ? 'walk' : 'stand', chit: '#D5DFCE' }]); }
  if (k === 'shop' && a > 0.6) { const u = way(P, 'boy', true, sm(B(0.6, 0.74)), (dw * 0.5) / (U * 0.12)), bx = dX + dw * 0.5 * u, gt = gaitOf(P, 'boy', bx - slide, 0, U * 0.12, -1, true, u >= 1); figs.push([bx, g + U * 0.004 + U * 0.008 * u, U * 0.12, { kind: 'boy', cloth: '#D5DFCE', cloth2: '#175C39', skin: SKIN[1], seed: 61, ...gt.who, pose: gt.walking ? 'walk' : 'talk' }]); }
  // the lodge's porter walks in with a trunk on his shoulder
  if (k === 'hotel') { const u = way(P, 'porter', a > 0.02, sm(B(0.1, 0.7)), 2.2), bx = dX + U * 0.33 * (1 - u) + dw * 1.1, gt = gaitOf(P, 'porter', bx - slide, 0, U * 0.15, -1, true, u >= 1); figs.push([bx, g + U * 0.014, U * 0.15, { kind: 'shirt', cloth: '#7B1F24', cloth2: '#D5DFCE', skin: SKIN[2], seed: 81, hat: 'pheta', ...gt.who, pose: gt.walking ? 'walk' : 'stand' }]); }
  figs.sort((p, q) => p[1] - q[1]); // by depth; the Investigator goes over them all (passers-by step aside, never across him)
  // the telegraph boy on his bicycle: once the ride is under way he goes past the tram, and on
  const cw = (W + U * 0.36) / (U * 0.18), cycle = tel ? 1.3 * way(P, 'cycle', ride > 0.25, cl(((ride - 0.25) / 0.75) * 0.554 + a * 1.231), cw * 1.3, 2.3, 1.2) : 2;
  return { figs, me, entering, stage, cycle };
}

/** The case building's door: its leaves (painted), then its light in the opening and across the pavement; the Investigator, while he
 *  steps in, between the doorway and everyone outside (the wall hides what of him is past the jambs). Bank grille, hotel window. */
function buildingDoor(x: CanvasRenderingContext2D, P: Painted, a: number, slide: number, me?: Fig) {
  const { W, H, U, g } = P, k = P.dest.kind, B = (a0: number, a1: number) => cl((a - a0) / (a1 - a0));
  const dX = P.door[0] + slide, dw = Math.max(U * 0.1, 34), dh = U * 0.22, o = openOf(k, a), dl = (dw / 2) * (1 - 0.85 * o), L = dX - dw / 2, Rt = dX + dw / 2;
  // (for tests: the doorway with its frame, and any awning on the case building's front)
  P.log?.push({ k: 'bld-doorway', b: [L - 5, g - dh - 6, Rt + 5, g] }); for (const w of P.dest.awn ?? []) P.log?.push({ k: 'awning', b: [w[0] + slide, w[1], w[2] + slide, w[3]] });
  // the leaves fold back into the doorway (each hinged on its jamb); painted once (P.dleaf), the sketch's flat inks until then
  const leaves: [number, number, boolean][] = [[L, L + dl, false], [Rt - dl, Rt, true]];
  for (const [l, r, mirror] of leaves) {
    if (P.ready && P.dleaf && P.dleafD) {
      x.save(); if (mirror) { x.translate(l + r, 0); x.scale(-1, 1); }
      x.drawImage(P.dleaf, l, g - dh, r - l, dh); if (o > 0) { x.globalAlpha = 0.85 * o; x.drawImage(P.dleafD, l, g - dh, r - l, dh); }
      x.restore();
    } else flat(x, l, g - dh, r, g, WOOD);
    P.log?.push({ k: 'door', b: [l, g - dh, r, g] });
  }
  if (o < 0.5) for (const hx of [L + dl - dw * 0.07, Rt - dl + dw * 0.07]) { // brass handles near the meeting edges, each with its highlight
    const hr = Math.max(1.6, U * 0.0045); x.fillStyle = css(K.brass); x.beginPath(); x.arc(hx, g - dh * 0.45, hr, 0, 7); x.fill();
    x.fillStyle = css(mix(K.paper, RIM, 0.3)); x.beginPath(); x.arc(hx - hr * 0.35, g - dh * 0.45 - hr * 0.35, hr * 0.42, 0, 7); x.fill();
  }
  if (o > 0) { // the light: in the opening between the leaves, then across the pavement
    x.save(); x.beginPath(); x.rect(L + dl, g - dh, dw - 2 * dl, dh); x.clip(); x.globalAlpha = o;
    if (P.ready && P.dlight) x.drawImage(P.dlight, L, g - dh, dw, dh); else flat(x, L, g - dh, Rt, g, mix(LIT, K.paper, 0.35));
    x.restore(); P.log?.push({ k: 'door', b: [L + dl, g - dh, Rt - dl, g] });
    x.globalAlpha = 0.7 * o; if (P.ready && P.spill) x.drawImage(P.spill, dX - dw * 1.05, g, dw * 2.1, U * 0.05); x.globalAlpha = 1;
    P.log?.push({ k: 'door', b: [dX - dw * 1.05, g, dX + dw * 1.05, g + U * 0.05] });
  }
  if (k === 'bank') { // the brass grille slides aside before the door is pushed
    const q = sm(B(0.62, 0.76)); x.save(); x.beginPath(); x.rect(L, g - dh, dw, dh); x.clip(); x.strokeStyle = css(mix(K.brass, K.paper, 0.15)); x.lineWidth = 2; x.beginPath();
    for (let i = 0; i <= 6; i++) { const gx = L + (dw * i) / 6 + q * dw; x.moveTo(gx, g - dh); x.lineTo(gx, g); x.moveTo(gx, g - dh); x.lineTo(gx + dw / 6, g - dh / 2); x.lineTo(gx, g); }
    x.stroke(); x.restore(); if (q < 1) P.log?.push({ k: 'door', b: [L, g - dh, Rt, g] });
  }
  if (me) { // stepping in: in front of the leaves, the wall hiding what of him is past the jambs; nobody else goes through
    const [fx, fy, h, w] = me; x.save(); x.beginPath(); x.rect(L, 0, dw, g); x.rect(0, g, W, H - g); x.clip(); papers(P, person(x, fx, fy, h, w)); x.restore();
    P.log?.push({ k: 'investigator-in', b: fig(fx, fy, h) });
  }
}

/** A brass grab pole from y0 to y1, its lit edge. */
function grab(x: CanvasRenderingContext2D, gx: number, y0: number, y1: number, gw: number) { edge(x, [gx, y0], [gx, y1], mix(K.brass, K.ink, 0.25), gw); edge(x, [gx - gw * 0.25, y0], [gx - gw * 0.25, y1], mix(K.brass, K.paper, 0.45), Math.max(0.8, gw * 0.35)); }
/** A point on the saloon's bulkhead (u across it from its corner, as the front end's F), this frame. */
const bulk = (T: ReturnType<typeof tramAt>, u: number, y: number) => { const q = T.F(u, y); return [q[0] - T.front + T.plat[0], q[1] + T.plat[3] - T.bottom]; };
/** The bulkhead door, drawn live: the saloon lit beyond it, its leaf (oxblood like the body, a glazed upper panel) sliding into the
 *  saloon behind the left jamb as it opens (open 0..1), never onto the platform; the jambs and head. Returns its quad. */
function bulkheadDoor(x: CanvasRenderingContext2D, T: ReturnType<typeof tramAt>, open: number) {
  const [u0, u1] = T.bd, yt = T.Y(0.1), yb = T.bottom, q = (a: number, b: number, y0: number, y1: number) => [bulk(T, a, y0), bulk(T, b, y0), bulk(T, b, y1), bulk(T, a, y1)];
  const fill = (pts: number[][], c: RGB) => { x.fillStyle = css(c); x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); x.fill(); };
  const door = q(u0, u1, yt, yb);
  x.save(); x.beginPath(); x.rect(T.plat[0], T.plat[1], T.plat[2] - T.plat[0], T.plat[3] - T.plat[1]); x.clip();
  x.beginPath(); door.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); x.clip();
  fill(door, mix(mix(LIT, K.brass, 0.35), K.ink, 0.3)); fill(q(u0, u1, T.Y(0.7), yb), mix(WOOD, K.ink, 0.3)); // the saloon beyond: lit, its floor
  const w = u1 - u0, l0 = u0 - w * open, l1 = u1 - w * open; // the leaf, slid left into the saloon by `open`
  fill(q(l0, l1, yt, yb), mix(K.ox, K.ink, 0.42)); fill(q(l0 + w * 0.15, l1 - w * 0.15, T.Y(0.18), T.Y(0.46)), mix(mix(LIT, K.brass, 0.4), SHADE, 0.25));
  x.strokeStyle = css(mix(K.ox, K.paper, 0.3)); x.lineWidth = 1; x.beginPath(); const [g0, g1, g2, g3] = q(l0 + w * 0.15, l1 - w * 0.15, T.Y(0.18), T.Y(0.46)); x.moveTo(...(g0 as [number, number])); x.lineTo(...(g1 as [number, number])); x.lineTo(...(g2 as [number, number])); x.lineTo(...(g3 as [number, number])); x.closePath(); x.stroke();
  x.restore();
  edge(x, door[0], door[3], mix(K.ink, K.ox, 0.3), 1.6); edge(x, door[1], door[2], mix(K.ox, K.paper, 0.3), 1.4); edge(x, door[0], door[1], K.ink, 1.6); // jambs and head
  return door;
}
/** Draw f() (a figure on the tram's platform) where the platform shows him: through its open side, and above the dash. */
function onPlatform(x: CanvasRenderingContext2D, T: ReturnType<typeof tramAt>, f: () => void) {
  const [p0, pt, p1, pb] = T.plat; x.save(); x.beginPath(); x.rect(p0, pt, T.pd - p0, pb - pt); x.rect(T.pd, pt, p1 - T.pd, T.dashTop - pt); x.clip(); f(); x.restore();
}
/** Is the painting still crossfading over the sketch (redraw every frame until it is not)? */
export const fading = (P: Painted) => !P.ready || performance.now() - P.readyAt < 420;

/** The quick stand-in: the same street in flat inks (the Still tier's language), cheap enough for any frame. */
function sketch(x: CanvasRenderingContext2D, P: Painted, slide: number, ride: number) {
  const { W, H, U, g } = P;
  x.fillStyle = css(P.look.top); x.fillRect(0, 0, W, g * 0.5); x.fillStyle = css(mix(P.look.top, P.look.hor, 0.6)); x.fillRect(0, g * 0.5, W, g * 0.5 + 1);
  x.fillStyle = css(mix(P.look.far[0], P.look.far[1], 0.4));
  for (const [bx, bw, bh] of P.far) { const l = bx + slide * 0.45; if (l < W && l + bw > 0) x.fillRect(l, g - bh, bw - 2, bh); }
  const win = new Path2D(), lit = new Path2D();
  for (const b of [...P.row, P.dest]) {
    const l = b.l + slide, r = b.r + slide; if (r < 0 || l > W) continue;
    const wall = b.wall ?? WALLS[Math.abs(b.seed) % WALLS.length]; x.fillStyle = css(mix(wall, SHADE, P.look.shade * 0.75)); x.fillRect(l, b.t, r - l, g - b.t);
    x.fillStyle = css(RIM); x.fillRect(l - U * 0.008, b.t, r - l + U * 0.016, 2.5);
    const rr = rnd(b.seed);
    for (let y = b.t + U * 0.05; y < g - U * 0.2; y += U * 0.1) for (let wx = l + U * 0.04; wx < r - U * 0.06; wx += U * 0.085) (rr() < b.lit ? lit : win).rect(wx, y, U * 0.04, U * 0.058);
  }
  x.fillStyle = css(DARK); x.fill(win); x.fillStyle = css(LIT); x.fill(lit);
  const d = P.door[0] + slide, dw = Math.max(U * 0.1, 34), dh = U * 0.22; x.fillStyle = css(mix(LIT, K.ox, 0.25)); x.fillRect(d - dw / 2, g - dh, dw, dh);
  x.fillStyle = css(mix(P.look.pave[0], P.look.pave[1], 0.5)); x.fillRect(0, g, W, U * 0.05); x.fillStyle = css(mix(P.look.road[0], P.look.road[1], 0.4)); x.fillRect(0, g + U * 0.05, W, H - g);
  void ride;
}
/** The tram in the sketch's flat inks, until its painting is ready: the wheels, the truck's frame, the roof, the body, its front end. */
function sketchTram(x: CanvasRenderingContext2D, P: Painted, T: ReturnType<typeof tramAt>, rock: number, bob: number) {
  void P; x.fillStyle = css(mix(K.ink, K.teal, 0.3));
  x.fillStyle = css(IRON_LO); for (const ax of [T.truck - T.wb / 2, T.truck + T.wb / 2]) { x.beginPath(); x.arc(ax, T.axleY, T.r, 0, 7); x.fill(); }
  x.fillStyle = css(IRON); x.fillRect(T.truck - T.half, T.bottom, 2 * T.half, T.h * 0.03); x.fillRect(T.truck - T.half, T.frameB - T.h * 0.028, 2 * T.half, T.h * 0.028);
  x.save(); x.translate(rock, bob);
  const poly = (pts: number[][], c: RGB) => { x.fillStyle = css(c); x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.fill(); };
  poly([[T.left - T.ov, T.Y(T.e)], [T.left - T.ov, T.rt], T.Rf(T.left, 1), T.Rf(T.front + T.ov * 0.3, 1), T.F(1.04, T.rt), T.F(1.04, T.Y(0.16)), [T.front, T.Y(T.e)]], mix(K.ink, K.teal, 0.3));
  const [p0, pt] = [T.plat[0] - rock, T.plat[1] - bob], pd = T.pd - rock, dt = T.dashTop - bob;
  x.fillStyle = css(mix(K.paper, K.ink, 0.15)); x.fillRect(T.left, T.Y(T.e), p0 - T.left, T.Y(0.425) - T.Y(T.e)); x.fillStyle = css(K.ox); x.fillRect(T.left, T.Y(0.425), p0 - T.left, T.bottom - T.Y(0.425));
  x.fillStyle = css(mix(K.ink, K.teal, 0.3)); x.fillRect(p0, pt, T.front - p0, T.bottom - pt); x.fillStyle = css(K.ox); x.fillRect(pd, dt, T.front - pd, T.bottom - dt);
  poly([T.F(0, dt), T.F(1, dt), T.F(1, T.bottom), T.F(0, T.bottom)], mix(K.ox, K.ink, 0.45));
  x.restore();
}

/** Paint a whole generator at once (the poster draws on request, not during scrolling). */
export function run<T>(gen: Generator<void, T>): T { let r = gen.next(); while (!r.done) r = gen.next(); return r.value; }
