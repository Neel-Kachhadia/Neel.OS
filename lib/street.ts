// The tram down Dalal Street: between cases the camera rides the intro's tram past code-drawn building fronts (two depths) to the
// next case's building. Its signboard (DOM, .titlecard .tc-board) carries the case's title card; the iris then opens on its doorway.
// Flat inks only, no images. One canvas, moved into the stop on screen and redrawn only when the ride changes.

const C = { ink: '#13231C', sky: [0x2b, 0x5c, 0x66], far: '#173B43', farLit: '#C9B78A', wall: ['#D5DFCE', '#C3D1BC', '#C9B78A', '#9FB3A6'], oxblood: '#7B1F24', brass: '#A9853F', green: '#175C39', road: '#1A2A24', paper: '#D5DFCE' };
// what each stop is: the building the case happens in
export type Kind = 'telegraph' | 'newspaper' | 'hotel' | 'bank' | 'exchange' | 'shop';
export const STOPS: Record<string, Kind> = { artc: 'telegraph', inferscale: 'newspaper', fleetright: 'hotel', kavachpay: 'bank', bharatterminal: 'exchange', neurofin: 'shop' };

// rhythm (C3 item 5): the street before a peak is busy (lit windows, people on the pavement, level 2); the street after InferScale
// and after KavachPay is quiet (shutters down, nobody about, level 1), so the peaks either side never run back to back
export const BUSY: Record<string, boolean> = { artc: true, inferscale: true, fleetright: false, kavachpay: true, bharatterminal: false, neurofin: true };

const rnd = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
type Box = { l: number; r: number; t: number; b: number };

/**
 * Draw one frame of the ride. ride: 0 = far up the street, 1 = arrived. stop: index of the stop (the sky darkens a little at each).
 * board: the signboard's box on the stage at arrival (CSS px). Returns the doorway's centre (CSS px), for the iris.
 */
export function drawStreet(x: CanvasRenderingContext2D, W: number, H: number, ride: number, stop: number, kind: Kind, board: Box, busy = true): [number, number] {
  const ground = H * 0.86, travel = W * 1.6, slide = slideOf(ride, W), U = Math.min(H, W * 0.9); // U: the unit for widths, windows, doors (a phone is tall and narrow) // the destination comes in from the right
  // sky: flat bands, a little darker at each stop (dusk into evening)
  const k = 1 - stop * 0.07, sky = C.sky.map((v) => Math.round(v * k));
  x.fillStyle = `rgb(${sky})`; x.fillRect(0, 0, W, H);
  x.fillStyle = `rgb(${sky.map((v) => Math.round(v * 0.86))})`; x.fillRect(0, 0, W, H * 0.18);
  // far row: teal silhouettes with a few lit windows, at 45% of the near row's speed
  // fixed slots in the far row's own world, each with its own seed (no reshuffle as it slides)
  const farOff = slide * 0.45, slot = U * 0.4;
  for (let k = Math.floor(-farOff / slot) - 1; k * slot + farOff < W + slot; k++) {
    const R = rnd(7 + stop * 13 + (k + 1000) * 173), bx = k * slot + farOff, bw = slot * (0.75 + R() * 0.35), bh = H * (0.38 + R() * 0.25);
    x.fillStyle = C.far; x.fillRect(bx, ground - bh, bw - 2, bh);
    x.fillStyle = C.farLit; for (let wy = ground - bh + U * 0.05; wy < ground - U * 0.1; wy += U * 0.07) for (let wx = bx + U * 0.03; wx < bx + bw - U * 0.05; wx += U * 0.06) if (R() < 0.18) x.fillRect(wx, wy, U * 0.018, U * 0.026);
  }
  // near row: filler facades, then the destination centred at arrival
  const pad = Math.max(U * 0.06, 16), fl = board.l - pad + slide, fr = board.r + pad + slide, top = Math.max(H * 0.04, board.t - H * 0.1);
  // each filler has its own seed (side, index), so a building never changes as others come on or off screen
  const seed = (side: number, i: number) => rnd(31 + stop * 997 + side * 7919 + i * 131);
  for (let i = 0, bx = fl; bx > -10 && i < 40; i++) { const N = seed(0, i), bw = U * (0.3 + N() * 0.25), bh = H * (0.42 + N() * 0.3); bx -= bw; if (bx < W + 10) filler(x, bx, bw, ground - bh, ground, U, N, busy); }
  for (let i = 0, bx = fr; bx < W + 10 && i < 40; i++) { const N = seed(1, i), bw = U * (0.3 + N() * 0.25), bh = H * (0.42 + N() * 0.3); if (bx + bw > -10) filler(x, bx, bw, ground - bh, ground, U, N, busy); bx += bw; }
  const door = building(x, kind, fl, fr, top, ground, board, U);
  // people on the pavement, walking a little faster than the street slides (busy streets only)
  if (busy) { const P = rnd(5 + stop); for (let i = 0; i < 7; i++) { const px = ((P() * W * 3 - slide * 1.15) % (W * 1.5) + W * 1.5) % (W * 1.5) - W * 0.2, h = U * (0.1 + P() * 0.02); person(x, px, ground, h, P() < 0.5 ? C.oxblood : C.paper, (slide * 0.05 + i) % 2 < 1); } }
  // the road and the tram lines
  x.fillStyle = C.road; x.fillRect(0, ground, W, H - ground);
  x.fillStyle = C.brass; x.fillRect(0, ground + H * 0.05, W, 2); x.fillRect(0, ground + H * 0.1, W, 2);
  // the tram stays put at the left (the camera rides it); its wheels turn with the ride
  tram(x, W, H, U, ground, (1 - ride) * travel);
  // overhead wire
  x.fillStyle = C.ink; x.fillRect(0, H * 0.09, W, 1.5);
  return [door, ground - U * 0.11];
}

const ease = (t: number) => 1 - (1 - t) ** 2.2; // the tram slows into the stop
/** How far the destination still is to the right (CSS px): the signboard rides the same offset. */
export const slideOf = (ride: number, W: number) => (1 - ease(ride)) * W * 1.6;

function person(x: CanvasRenderingContext2D, px: number, g: number, h: number, cloth: string, step: boolean) {
  x.fillStyle = C.ink; x.beginPath(); x.arc(px, g - h * 0.9, h * 0.09, 0, 7); x.fill(); // head
  x.fillRect(px - h * 0.11, g - h * 0.8, h * 0.22, h * 0.48); x.fillStyle = cloth; x.fillRect(px - h * 0.08, g - h * 0.77, h * 0.16, h * 0.42); // body
  x.fillStyle = C.ink; x.fillRect(px - h * 0.08 - (step ? h * 0.04 : 0), g - h * 0.33, h * 0.06, h * 0.33); x.fillRect(px + h * 0.02 + (step ? h * 0.04 : 0), g - h * 0.33, h * 0.06, h * 0.33); // legs
}

function filler(x: CanvasRenderingContext2D, l: number, w: number, t: number, g: number, H: number, R: () => number, busy = true) {
  const wall = C.wall[Math.floor(R() * C.wall.length)];
  x.fillStyle = C.ink; x.fillRect(l, t - 3, w, g - t + 3);
  x.fillStyle = wall; x.fillRect(l + 2, t, w - 4, g - t);
  x.fillStyle = C.ink; x.fillRect(l - 4, t - 8, w + 8, 6); // cornice
  const shut = R() < 0.5 ? C.green : C.oxblood;
  for (let y = t + H * 0.05; y < g - H * 0.16; y += H * 0.1) for (let wx = l + H * 0.04; wx < l + w - H * 0.07; wx += H * 0.085) {
    x.fillStyle = busy && R() < 0.3 ? C.farLit : C.ink; x.fillRect(wx, y, H * 0.04, H * 0.055); x.fillStyle = shut; x.fillRect(wx - H * 0.012, y, H * 0.01, H * 0.055); x.fillRect(wx + H * 0.042, y, H * 0.01, H * 0.055);
  }
  // shopfront with a shutter half down
  x.fillStyle = C.ink; x.fillRect(l + H * 0.03, g - H * 0.12, w - H * 0.06, H * 0.12);
  x.fillStyle = '#5B5A52'; x.fillRect(l + H * 0.035, g - H * 0.115, w - H * 0.07, busy ? H * 0.05 : H * 0.11); // quiet streets: shutters right down
}

/** The case's building: its facade around the signboard; returns the doorway's centre x. */
export function building(x: CanvasRenderingContext2D, kind: Kind, l: number, r: number, t: number, g: number, board: Box, H: number): number {
  const w = r - l, cx = (l + r) / 2, wall = kind === 'bank' || kind === 'exchange' ? C.wall[0] : kind === 'shop' ? C.wall[2] : kind === 'hotel' ? C.wall[3] : C.wall[1];
  x.fillStyle = C.ink; x.fillRect(l - 3, t - 3, w + 6, g - t + 3);
  x.fillStyle = wall; x.fillRect(l, t, w, g - t);
  const dw = Math.max(H * 0.1, 40), dh = H * 0.22, bb = board.b + 0; // the board's bottom (the board rides with the slide in CSS)
  // per kind: what tells the buildings apart
  x.fillStyle = C.ink;
  if (kind === 'telegraph') { x.fillRect(cx - 2, t - H * 0.08, 4, H * 0.08); x.fillRect(cx - H * 0.05, t - H * 0.07, H * 0.1, 3); for (let i = 0; i < 4; i++) x.fillRect(cx - H * 0.05 + i * H * 0.033, t - H * 0.07, 2, H * 0.02); } // the aerial mast
  if (kind === 'newspaper') { x.fillRect(r - w * 0.2, t - H * 0.1, w * 0.06, H * 0.1); x.fillRect(r - w * 0.12, t - H * 0.07, w * 0.05, H * 0.07); } // press chimneys
  if (kind === 'exchange') { x.fillRect(cx - w * 0.18, t - H * 0.12, w * 0.36, H * 0.12); x.fillStyle = wall; x.fillRect(cx - w * 0.18 + 3, t - H * 0.12 + 3, w * 0.36 - 6, H * 0.12); x.fillStyle = C.ink; x.beginPath(); x.arc(cx, t - H * 0.06, H * 0.035, 0, 7); x.fill(); x.fillStyle = C.paper; x.beginPath(); x.arc(cx, t - H * 0.06, H * 0.028, 0, 7); x.fill(); x.fillStyle = C.ink; x.fillRect(cx - 1, t - H * 0.08, 2, H * 0.022); } // stepped tower and clock
  if (kind === 'bank') { x.beginPath(); x.moveTo(l - 6, t); x.lineTo(cx, t - H * 0.09); x.lineTo(r + 6, t); x.closePath(); x.fill(); x.fillStyle = wall; x.beginPath(); x.moveTo(l + 6, t - 3); x.lineTo(cx, t - H * 0.075); x.lineTo(r - 6, t - 3); x.closePath(); x.fill(); x.fillStyle = C.ink; } // pediment
  // windows above and beside the board
  const rows = kind === 'shop' ? 1 : 3;
  for (let i = 0; i < rows; i++) {
    const y = t + H * 0.03 + i * H * 0.075; if (y + H * 0.05 > board.t - 4 && kind !== 'shop') break;
    for (let wx = l + w * 0.08; wx < r - w * 0.1; wx += w * 0.14) { x.fillStyle = C.ink; x.fillRect(wx, y, w * 0.07, H * 0.05); if (kind === 'hotel') { x.fillRect(wx - 4, y + H * 0.05, w * 0.07 + 8, 4); } }
  }
  // columns (bank, exchange) or pilasters either side of the door, below the board
  const below = bb + H * 0.02;
  if (kind === 'bank' || kind === 'exchange') for (let i = 0; i < 6; i++) { const px = l + w * (0.06 + i * 0.176); if (Math.abs(px - cx) < dw) continue; x.fillStyle = C.ink; x.fillRect(px, below, w * 0.045, g - below); x.fillStyle = C.paper; x.fillRect(px + 2, below + 2, w * 0.045 - 4, g - below - 2); }
  else for (let wx = l + w * 0.06; wx < r - w * 0.1; wx += w * 0.2) { if (Math.abs(wx + w * 0.05 - cx) < dw) continue; x.fillStyle = C.ink; x.fillRect(wx, below + H * 0.02, w * 0.1, Math.min(H * 0.12, g - below - H * 0.04)); }
  if (kind === 'shop') { x.fillStyle = C.oxblood; x.fillRect(l - 6, below, w + 12, H * 0.025); }
  // the doorway: the iris opens here
  x.fillStyle = C.ink; x.fillRect(cx - dw / 2 - 4, g - dh - 4, dw + 8, dh + 4);
  x.fillStyle = '#E3C98A'; x.fillRect(cx - dw / 2, g - dh, dw, dh); // lit inside
  x.fillStyle = C.ink; x.fillRect(cx - 1, g - dh, 2, dh);
  // steps
  x.fillStyle = C.ink; x.fillRect(cx - dw * 0.8, g - 6, dw * 1.6, 6);
  return cx;
}

function tram(x: CanvasRenderingContext2D, W: number, H: number, U: number, g: number, run: number) {
  const tw = Math.min(W * 0.4, U * 0.62), th = tw * 0.5, l = W * 0.03, t = g - th + U * 0.03;
  x.fillStyle = C.ink; x.fillRect(l, t, tw, th);
  x.fillStyle = C.oxblood; x.fillRect(l + 3, t + th * 0.45, tw - 6, th * 0.42); // lower body
  x.fillStyle = C.paper; x.fillRect(l + 3, t + 3, tw - 6, th * 0.4); // upper body
  x.fillStyle = C.ink; for (let i = 0; i < 6; i++) x.fillRect(l + tw * (0.06 + i * 0.155), t + th * 0.08, tw * 0.11, th * 0.28); // windows
  x.fillStyle = C.brass; x.fillRect(l + 3, t + th * 0.41, tw - 6, 3);
  // trolley pole to the wire
  x.strokeStyle = C.ink; x.lineWidth = 2; x.beginPath(); x.moveTo(l + tw * 0.7, t); x.lineTo(l + tw * 0.3, H * 0.09); x.stroke();
  // wheels: spokes turn with the distance run
  const r = th * 0.1, a = run / r;
  for (const wx of [l + tw * 0.2, l + tw * 0.8]) { x.fillStyle = C.ink; x.beginPath(); x.arc(wx, t + th, r, 0, 7); x.fill(); x.strokeStyle = C.brass; x.lineWidth = 1.5; x.beginPath(); for (let i = 0; i < 3; i++) { const b = a + (i * Math.PI) / 3; x.moveTo(wx - Math.cos(b) * r * 0.8, t + th - Math.sin(b) * r * 0.8); x.lineTo(wx + Math.cos(b) * r * 0.8, t + th + Math.sin(b) * r * 0.8); } x.stroke(); }
}
