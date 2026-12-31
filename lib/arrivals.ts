// The six stops of the tram, each with its own hour, weather, building and one live event, all drawn by code in the street's own brush:
// telegraph (dawn, a mast of wires, a messenger overtakes the tram) · newspaper (rain, saw-tooth press hall, the paper roll turns) ·
// hotel (dusk, twin wings, a floor lights up) · bank (noon, low stone and a giant clock) · exchange (opening hour, a balcony of brokers)
// · shop (late afternoon, a low verandah under a giant brass balance). Facts checked against period photographs: SOURCES.md.
import { css, dabs, DARK, edge, IRON_HI, K, LIT, mix, R, rect, RIM, rnd, seed, SHADE, type Box, type Poly, type RGB } from './brush';
import { person, SKIN } from './sprites';
import type { Kind } from './street';

export type Look = {
  /** the sky from its top to the horizon; its clouds (dark, light, how many) */
  top: RGB; hor: RGB; cloud: [RGB, RGB]; clouds: number;
  /** the far row in the haze; how deep the near fronts stand in shade (0 sun .. 0.62 dusk); lit windows; the neighbours' height */
  far: [RGB, RGB]; shade: number; lit: number; tall: number;
  pave: [RGB, RGB]; road: [RGB, RGB];
  /** wide screens: how far the case's building reaches past its signboard, left and right (x U) */
  wide: [number, number]; wall: RGB };
const P = K.paper, stone = mix(K.brass, P, 0.62);
export const LOOKS: Record<Kind, Look> = {
  telegraph: { top: mix(K.sky, P, 0.28), hor: mix(mix(P, K.brass, 0.34), K.ox, 0.1), cloud: [mix(K.sky, K.ox, 0.22), mix(RIM, P, 0.35)], clouds: 4, far: [mix(K.sky, P, 0.22), mix(K.sky, P, 0.46)], shade: 0.42, lit: 0.16, tall: 0.8, pave: [mix(SHADE, P, 0.45), mix(stone, P, 0.4)], road: [mix(K.teal, P, 0.2), mix(K.sky, P, 0.35)], wide: [0.08, 0.3], wall: mix(K.ox, stone, 0.66) },
  newspaper: { top: mix(K.teal, P, 0.2), hor: mix(K.sky, K.celadon, 0.42), cloud: [mix(K.teal, K.ink, 0.15), mix(K.teal, P, 0.28)], clouds: 9, far: [mix(K.teal, K.sky, 0.55), mix(K.sky, P, 0.2)], shade: 0.5, lit: 0.42, tall: 0.62, pave: [mix(K.teal, P, 0.12), mix(K.sky, P, 0.42)], road: [mix(K.teal, K.ink, 0.35), mix(K.sky, P, 0.2)], wide: [0.05, 0.38], wall: mix(K.ox, K.celadon, 0.3) },
  hotel: { top: mix(K.teal, K.ink, 0.45), hor: mix(mix(K.sky, LIT, 0.35), K.ox, 0.18), cloud: [mix(K.teal, K.ink, 0.3), mix(RIM, K.ox, 0.3)], clouds: 3, far: [mix(K.teal, K.sky, 0.1), mix(K.teal, K.sky, 0.45)], shade: 0.62, lit: 0.12, tall: 0.75, pave: [mix(SHADE, P, 0.2), mix(LIT, P, 0.2)], road: [mix(K.ink, K.teal, 0.3), mix(K.teal, K.sky, 0.25)], wide: [0.16, 0.22], wall: K.celadon },
  bank: { top: mix(K.sky, P, 0.42), hor: mix(P, K.celadon, 0.4), cloud: [mix(K.sky, P, 0.6), P], clouds: 1, far: [mix(K.sky, P, 0.45), mix(K.sky, P, 0.68)], shade: 0.14, lit: 0, tall: 0.6, pave: [mix(stone, P, 0.25), mix(P, stone, 0.2)], road: [mix(K.sky, P, 0.3), mix(K.celadon, stone, 0.4)], wide: [0.1, 0.38], wall: stone },
  exchange: { top: mix(K.sky, P, 0.08), hor: mix(K.sky, P, 0.55), cloud: [mix(K.sky, P, 0.45), mix(P, K.sky, 0.08)], clouds: 6, far: [mix(K.sky, P, 0.25), mix(K.sky, P, 0.5)], shade: 0.26, lit: 0.04, tall: 0.86, pave: [mix(SHADE, P, 0.5), mix(P, stone, 0.3)], road: [mix(K.teal, P, 0.25), mix(K.sky, P, 0.42)], wide: [0.1, 0.34], wall: P },
  shop: { top: mix(K.sky, K.brass, 0.42), hor: mix(K.brass, P, 0.42), cloud: [mix(K.ox, K.brass, 0.6), mix(RIM, P, 0.2)], clouds: 4, far: [mix(K.brass, K.sky, 0.55), mix(K.brass, P, 0.22)], shade: 0.4, lit: 0.2, tall: 0.5, pave: [mix(K.brass, SHADE, 0.45), mix(stone, K.brass, 0.25)], road: [mix(K.brass, SHADE, 0.62), mix(K.brass, SHADE, 0.3)], wide: [0.06, 0.38], wall: mix(K.green, stone, 0.6) },
};

/** What a stop's painter and its live event both need (CSS px, at arrival). q: the window unit; Z: where the big thing stands, its size */
export type Stop = { kind: Kind; l: number; r: number; g: number; U: number; W: number; dx: number; B: Box; q: number; Z: [number, number, number]; tramT: number; row?: number[][]; phone: boolean };
export function stopOf(kind: Kind, l: number, r: number, g: number, U: number, W: number, dx: number, B: Box, tramT: number): Stop {
  const phone = W < 700, dw = Math.max(U * 0.1, 34), gap = tramT - B.b;
  // phones: between the signboard and the tram's roof. Wide screens: right of the door, clear of the board and the tram
  const zr = phone ? Math.min(W * 0.27, gap * 0.36) : Math.min((r - Math.max(B.r, dx + dw)) * 0.44, U * 0.15), zx = phone ? W * 0.5 : (Math.max(B.r, dx + dw * 0.8) + r) / 2;
  return { kind, l, r, g, U, W, dx, B, q: phone ? U * 0.17 : U * 0.1, Z: [zx, phone ? B.b + gap * 0.52 : B.b + U * 0.02, zr], tramT, phone };
}

const flat = (x: CanvasRenderingContext2D, pts: Poly, c: RGB) => { x.fillStyle = css(c); x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); x.fill(); };
const box = (x: CanvasRenderingContext2D, l: number, t: number, r: number, b: number, c: RGB) => { x.fillStyle = css(c); x.fillRect(l, t, r - l, b - t); };
const disc = (x: CanvasRenderingContext2D, cx: number, cy: number, r: number, c: RGB) => { x.fillStyle = css(c); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); };
const cl = (v: number) => Math.min(1, Math.max(0, v)), sm = (v: number) => { const k = cl(v); return k * k * (3 - 2 * k); };

/** A wall in the stop's light, its cornice shading the stone under it (deep at noon), the left edge in the sun. */
function wall(x: CanvasRenderingContext2D, L: Look, u: number, l: number, t: number, r: number, b: number, c: RGB, cornice = 0.02) {
  const lo = mix(c, SHADE, L.shade), hi = mix(c, P, 0.12 + (1 - L.shade) * 0.2), cell = Math.max(4, u * 0.007);
  dabs(x, rect(l, t, r, b), lo, hi, (_, py) => 0.35 + 0.5 * (1 - (py - t) / (b - t)), Math.PI / 2, cell, cell * 1.8, cell * 0.6);
  if (cornice) { const o = u * 0.01, h = u * cornice; box(x, l - o, t, r + o, t + h, mix(hi, P, 0.25)); box(x, l, t + h, r, t + h * 1.9, mix(lo, K.ink, 0.35)); edge(x, [l - o, t], [r + o, t], mix(RIM, P, 0.4), 2); }
  edge(x, [l, t], [l, b], mix(hi, P, 0.4), 1.8); edge(x, [r, t], [r, b], mix(lo, K.ink, 0.35), 1.8);
}
/** A window: its reveal, two panes, a sill in the light and a sunshade's shadow; arched, or barred. */
function pane(x: CanvasRenderingContext2D, l: number, t: number, w: number, h: number, on: boolean, o: { arch?: boolean; bars?: number; frame?: RGB } = {}) {
  const f = o.frame ?? mix(K.ink, K.green, 0.3), glass = on ? LIT : DARK, p = Math.max(1.5, w * 0.08);
  const shape = (d: number) => { x.beginPath(); if (o.arch) { x.moveTo(l + d, t + h - d); x.lineTo(l + d, t + w / 2); x.arc(l + w / 2, t + w / 2, w / 2 - d, Math.PI, 0); x.lineTo(l + w - d, t + h - d); } else x.rect(l + d, t + d, w - 2 * d, h - 2 * d); x.closePath(); };
  x.fillStyle = css(f); shape(0); x.fill(); x.fillStyle = css(glass); shape(p); x.fill();
  x.save(); shape(p); x.clip(); box(x, l, t, l + w, t + h * 0.22, mix(glass, K.ink, on ? 0.25 : 0.4)); const n = o.bars ?? 1; for (let i = 1; i <= n; i++) edge(x, [l + (w * i) / (n + 1), t], [l + (w * i) / (n + 1), t + h], f, p * 0.7); edge(x, [l, t + h * 0.45], [l + w, t + h * 0.45], f, p * 0.7); x.restore();
  edge(x, [l - w * 0.08, t + h + 1], [l + w * 1.08, t + h + 1], mix(RIM, P, 0.3), 2);
}
/** Rows and columns of windows in a wall, clear of the signboard and the doorway. */
function panes(x: CanvasRenderingContext2D, S: Stop, L: Look, l: number, t: number, r: number, b: number, w: number, h: number, sx: number, sy: number, o: Parameters<typeof pane>[6] & { lit?: number } = {}, keep?: number[][]) {
  const n = Math.max(1, Math.floor((r - l - w * 0.6) / sx)), x0 = l + (r - l - (n - 1) * sx - w) / 2, rows = Math.floor((b - t - h * 0.3) / sy), dw = Math.max(S.U * 0.1, 34);
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const wx = x0 + i * sx, wy = t + (sy - h) * 0.55 + j * sy, on = R() < (o.lit ?? L.lit), m = 3;
    if (wx + w > S.B.l - m && wx < S.B.r + m && wy + h > S.B.t - m && wy < S.B.b + m) continue;
    if (wx + w > S.dx - dw * 0.8 && wx < S.dx + dw * 0.8 && wy + h > S.g - S.U * 0.26) continue;
    pane(x, wx, wy, w, h, on, o); keep?.push([wx, wy, w, h]); }
}
/** The signboard as a rooftop hoarding: two ink posts and their braces from the board down to the roof. */
function posts(x: CanvasRenderingContext2D, S: Stop, roof: number) {
  const { B, U } = S, w = Math.max(3, U * 0.011), c = mix(K.ink, K.brass, 0.18), n = 4;
  for (let i = 0; i < n; i++) { const px = B.l + (B.r - B.l) * (0.06 + (0.88 * i) / (n - 1)); edge(x, [px, B.t], [px, roof + 2], c, w); edge(x, [px - w * 0.3, B.b], [px - w * 0.3, roof], mix(K.brass, P, 0.2), 1); if (i < n - 1 && roof - B.b > U * 0.03) { const nx = B.l + (B.r - B.l) * (0.06 + (0.88 * (i + 1)) / (n - 1)); edge(x, [px, roof], [nx, B.b], c, w * 0.5); } }
}
const doorway = (x: CanvasRenderingContext2D, S: Stop, c: RGB, arch = false) => { const dw = Math.max(S.U * 0.1, 34), dh = S.U * 0.22, m = Math.max(5, S.U * 0.012), l = S.dx - dw / 2 - m, r = S.dx + dw / 2 + m, t = S.g - dh - m;
  dabs(x, rect(l, t, r, S.g), mix(c, K.ink, 0.35), mix(c, P, 0.2), () => 0.5, Math.PI / 2, 3, 5, 2); if (arch) { x.fillStyle = css(mix(c, P, 0.1)); x.beginPath(); x.ellipse(S.dx, t + 1, (r - l) / 2, dw * 0.34, 0, Math.PI, 0); x.fill(); x.fillStyle = css(LIT); x.beginPath(); x.ellipse(S.dx, t + 1, dw * 0.42, dw * 0.24, 0, Math.PI, 0); x.fill(); }
  box(x, S.dx - dw / 2, S.g - dh, S.dx + dw / 2, S.g, mix(LIT, K.brass, 0.25)); };
/** A clock face with its brass ring and hour marks (the hands are drawn live, or here). */
function clock(x: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  disc(x, cx, cy, r * 1.12, K.ink); disc(x, cx, cy, r * 1.06, K.brass); disc(x, cx, cy, r * 0.93, mix(P, K.celadon, 0.2));
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, k = i % 3 ? 0.8 : 0.7; edge(x, [cx + Math.sin(a) * r * k, cy - Math.cos(a) * r * k], [cx + Math.sin(a) * r * 0.87, cy - Math.cos(a) * r * 0.87], K.ink, Math.max(1.2, r * (i % 3 ? 0.03 : 0.07))); }
}
function hands(x: CanvasRenderingContext2D, cx: number, cy: number, r: number, h: number) {
  for (const [a, len, w] of [[(h / 12) * Math.PI * 2, 0.46, 0.1], [(h % 1) * Math.PI * 2, 0.74, 0.065]]) edge(x, [cx - Math.sin(a) * r * 0.12, cy + Math.cos(a) * r * 0.12], [cx + Math.sin(a) * r * len, cy - Math.cos(a) * r * len], K.ink, Math.max(1.6, r * w));
  disc(x, cx, cy, Math.max(2, r * 0.07), K.ox);
}

/** Paint the case's building at its stop (once, in idle slices). */
export function* facade(x: CanvasRenderingContext2D, S: Stop, L: Look, H: number): Generator<void> {
  seed(501 + S.kind.length * 7); const { l, r, g, U, B, q, Z, phone, kind } = S, c = L.wall, lo = mix(c, SHADE, L.shade), w = r - l, up = Math.max(8, B.t - H * 0.05), mx = (B.l + B.r) / 2;
  if (kind === 'telegraph') { // a stepped tower in red-brown stone with arched windows, a mast on top, and the great pole of wires
    const y1 = B.b + q * 0.5, il = B.l - q * 0.35, ir = B.r + q * 0.35, cw = (ir - il) * 0.24;
    wall(x, L, U, mx - cw, Math.max(4, up - H * 0.04), mx + cw, B.t + 4, c); yield; wall(x, L, U, il, up, ir, g, c); panes(x, S, L, il, up, ir, y1, q * 0.42, q * 0.62, q * 0.8, q * 0.95, { arch: true }); yield;
    wall(x, L, U, l, y1, r, g, mix(c, P, 0.08), 0.03); panes(x, S, L, l, y1 + U * 0.02, r, g - U * 0.02, q * 0.5, q * 0.86, q * 0.88, q * 1.12, { arch: true, bars: 1 }); yield; doorway(x, S, c, true);
    yield; mast(x, S);
  } else if (kind === 'newspaper') { // the press hall: a saw-tooth roof with lit glass, dark brick, and one huge opening on the paper roll
    const y0 = B.b + (phone ? q * 0.9 : U * 0.075), th = phone ? q * 0.62 : U * 0.055, n = Math.max(3, Math.round(w / (phone ? q * 1.25 : U * 0.13))), tw = w / n;
    posts(x, S, y0 - th * 0.2);
    for (let i = 0; i < n; i++) { const tx = l + i * tw; dabs(x, [[tx, y0 + 2], [tx + tw * 0.82, y0 - th], [tx + tw, y0 + 2]], mix(K.teal, K.ink, 0.45), mix(K.teal, P, 0.16), (px) => (px - tx) / tw, -0.5, 4, 8, 3); flat(x, [[tx + tw * 0.83, y0 - th], [tx + tw, y0], [tx + tw * 0.83, y0]], mix(LIT, K.brass, 0.2)); edge(x, [tx, y0], [tx + tw * 0.82, y0 - th], mix(P, K.sky, 0.4), 2.2); }
    yield; wall(x, L, U, l, y0, r, g, c, 0.014); for (let i = 1; i < n; i++) dabs(x, rect(l + i * tw - U * 0.008, y0 + U * 0.03, l + i * tw + U * 0.008, g), mix(lo, K.ink, 0.25), mix(c, P, 0.12), () => 0.5, Math.PI / 2, 3, 6, 2); yield;
    const [zx, , zr] = Z, zy = S.phone ? Z[1] + q * 0.3 : g - zr * 1.15; S.Z = [zx, zy, zr]; // the opening stands on the pavement side
    panes(x, S, L, l, y0 + U * 0.03, zx - zr * 1.25, g - U * 0.14, q * 0.95, q * 0.55, q * 1.12, q * 0.8, { bars: 3 }); if (!phone) box(x, zx - zr * 1.2, g - 6, zx + zr * 1.2, g, mix(K.ink, c, 0.2)); yield;
    dabs(x, rect(zx - zr * 1.18, zy - zr * 1.18, zx + zr * 1.18, phone ? zy + zr * 1.14 : g), mix(c, K.ink, 0.5), mix(c, P, 0.3), () => 0.6, Math.PI / 2, 3, 6, 2); dabs(x, rect(zx - zr * 1.08, zy - zr * 1.08, zx + zr * 1.08, phone ? zy + zr * 1.06 : g - 6), mix(K.ink, K.teal, 0.2), mix(LIT, K.brass, 0.35), (px, py) => 0.25 + 0.6 * (1 - Math.hypot(px - zx, py - zy + zr) / (zr * 2.4)), 0.3, 4, 8, 3);
    doorway(x, S, c); const dw = Math.max(U * 0.1, 34), a0 = S.dx - dw * 1.15, a1 = S.dx + dw * 1.15, ay = g - U * 0.25; // the awning over the door, wet
    for (let i = 0; i < 6; i++) { const sx = a0 + ((a1 - a0) * i) / 6, sw = (a1 - a0) / 6; dabs(x, [[sx, ay - U * 0.04], [sx + sw, ay - U * 0.04], [sx + sw + U * 0.006, ay], [sx + U * 0.006, ay]], i % 2 ? mix(K.ink, K.green, 0.4) : mix(P, K.sky, 0.3), i % 2 ? K.green : P, () => 0.45, 0, 3, 5, 2); }
  } else if (kind === 'hotel') { // twin wings and a stair tower between them, balconies on every floor; one floor waits in the dark
    const t = up, cw = Math.min(w * 0.1, U * 0.075), ph = phone ? q * 0.98 : U * 0.104; S.row = [];
    for (const [a, b] of [[l, mx - cw], [mx + cw, r]]) { wall(x, L, U, a, t + U * 0.03, b, g, c); for (let y = g - U * 0.24 - ph; y > t + U * 0.05; y -= ph) {
      const keep: number[][] = [], near = Math.abs(y + ph / 2 - (phone ? Z[1] : B.b + ph * 0.8)) < ph * 0.5; panes(x, S, L, a, y, b, y + ph * 0.96, q * 0.46, ph * 0.6, q * 0.72, ph * 0.74, near ? { lit: 0 } : {}, keep); if (near) S.row.push(...keep);
      box(x, a - 3, y + ph * 0.93, b + 3, y + ph, mix(K.ink, K.brass, 0.3)); edge(x, [a - 3, y + ph * 0.92], [b + 3, y + ph * 0.92], mix(RIM, K.ink, 0.25), 1.6); } yield; }
    wall(x, L, U, mx - cw, Math.max(4, t - H * 0.04), mx + cw, g, mix(c, K.ox, 0.5)); dabs(x, rect(mx - cw * 0.45, t, mx + cw * 0.45, g - U * 0.22), mix(LIT, K.brass, 0.5), LIT, (_, py) => ((py / ph) % 1), 0.7, 3, 6, 2); for (let y = t; y < g - U * 0.24; y += ph / 2) edge(x, [mx - cw * 0.45, y], [mx + cw * 0.45, y], mix(K.ink, K.teal, 0.2), 1.4);
    panes(x, S, L, l, g - U * 0.18, r, g - U * 0.005, q * 0.8, U * 0.12, q * 1.02, U * 0.13, { bars: 2, lit: 0.6 }); doorway(x, S, K.ox); yield;
  } else if (kind === 'bank') { // low and heavy: a stone front behind fat columns, and the clock far too big for it
    const y0 = B.b + (phone ? q * 0.34 : U * 0.05); posts(x, S, y0); let [zx, zy, zr] = Z;
    if (!phone) { const t0 = Math.max(6, B.t - U * 0.02); zr *= 1.02; zy = t0 + zr * 1.42; wall(x, L, U, zx - zr * 1.3, t0, zx + zr * 1.3, g, c, 0.03); flat(x, [[zx - zr * 1.42, t0], [zx, t0 - zr * 0.42], [zx + zr * 1.42, t0]], mix(c, P, 0.3)); edge(x, [zx - zr * 1.42, t0], [zx, t0 - zr * 0.42], P, 2.5); } else zr = Math.min(W4(S), zr * 1.12);
    wall(x, L, U, l, y0, phone ? r : zx - zr * 1.3, g, c, 0.035); yield; const f0 = phone ? zy + zr * 1.3 : y0 + U * 0.07, fr = phone ? r : zx - zr * 1.34, n = phone ? 5 : Math.round((fr - l) / (U * 0.105)), step = (fr - l) / n, dw = Math.max(U * 0.1, 34);
    dabs(x, rect(l + 6, f0, fr - 4, g), mix(lo, K.ink, 0.45), mix(c, SHADE, 0.5), (_, py) => (py - f0) / (g - f0), Math.PI / 2, 4, 8, 3); box(x, l - 4, f0 - U * 0.018, fr + 2, f0, mix(c, P, 0.4)); edge(x, [l - 4, f0 - U * 0.018], [fr + 2, f0 - U * 0.018], P, 2);
    for (let i = 0; i < n; i++) { const px = l + step * (i + 0.5), cw = Math.min(step * 0.42, U * 0.05); if (Math.abs(px - S.dx) < dw * 0.95) continue; dabs(x, rect(px - cw / 2, f0, px + cw / 2, g), mix(c, SHADE, 0.38), P, (qx) => 1.1 - ((qx - px + cw / 2) / cw) * 1.1, Math.PI / 2, 3, 8, 2.5); box(x, px - cw * 0.68, f0, px + cw * 0.68, f0 + cw * 0.24, mix(c, P, 0.5)); box(x, px - cw * 0.72, g - cw * 0.3, px + cw * 0.72, g, mix(c, P, 0.35)); }
    doorway(x, S, c); clock(x, zx, zy, zr); S.Z = [zx, zy, zr]; yield;
  } else if (kind === 'exchange') { // tall and stepped, pilasters and strips of glass to the top, a clock on the roof, one long balcony
    const il = B.l - q * 0.3, ir = B.r + q * 0.3, y1 = B.b - U * 0.02, cr = U * (phone ? 0.075 : 0.042), cy = B.t - cr * 1.75; clockTower(x, L, U, mx, cr, cy, B.t, c);
    wall(x, L, U, il, B.t - U * 0.02, ir, g, c); yield; wall(x, L, U, l, y1, r, g, c, 0.03); const n = Math.round(w / (q * 0.98)), step = w / n, by = phone ? S.tramT - U * 0.06 : g - U * 0.29;
    for (let i = 0; i < n; i++) { const px = l + step * i; for (const [a, b] of [[y1 + U * 0.055, by - U * 0.19], [by - U * 0.165, by]]) if (b - a > U * 0.05) pane(x, px + step * 0.26, a, step * 0.48, b - a, R() < 0.1, { bars: 1 }); dabs(x, rect(px - step * 0.1, y1 + U * 0.03, px + step * 0.1, g), mix(c, SHADE, 0.3), P, (qx) => 1 - (qx - px + step * 0.1) / (step * 0.2), Math.PI / 2, 3, 8, 2.5); if (i % 4 === 3) yield; }
    panes(x, S, L, l, g - U * 0.21, r, g, q * 0.6, U * 0.14, step, U * 0.155, { bars: 2 }); doorway(x, S, c); S.Z = [(l + r) / 2, by, w / 2]; yield;
  } else { // the shop: a low tiled verandah on timber posts; the shopkeeper's sign is a balance as big as the house
    const y0 = phone ? Z[1] + Z[2] * 1.15 : g - U * 0.33, ey = y0 + U * 0.085; posts(x, S, y0 + 2); S.Z = phone ? [Z[0], y0, Z[2] * 1.05] : [Z[0], y0, Math.min(Z[2] * 1.25, (y0 - B.t) * 0.42)];
    wall(x, L, U, l + U * 0.02, y0, r - U * 0.02, g, c, 0); yield;
    dabs(x, [[l + U * 0.03, y0 - U * 0.012], [r - U * 0.03, y0 - U * 0.012], [r + U * 0.02, ey], [l - U * 0.02, ey]], mix(K.ox, K.ink, 0.35), mix(K.ox, K.brass, 0.4), (_, py) => 1 - (py - y0) / (ey - y0), Math.PI / 2, 4, 7, 3); for (let tx = l; tx < r; tx += U * 0.024) edge(x, [tx + (mx - tx) * 0.02, y0 - U * 0.01], [tx, ey], mix(K.ox, K.ink, 0.55), 1.2); edge(x, [l - U * 0.02, ey], [r + U * 0.02, ey], mix(RIM, P, 0.2), 3); box(x, l, ey, r, ey + U * 0.02, mix(K.ink, c, 0.4)); yield;
    panes(x, S, L, l + U * 0.03, ey + U * 0.03, r - U * 0.03, g - U * 0.01, q * 0.95, U * 0.14, q * 1.25, U * 0.15, { bars: 2, lit: 0.7, frame: mix(K.ox, K.ink, 0.4) }); doorway(x, S, K.ox); yield;
    for (let i = 0, n = Math.max(3, Math.round(w / (U * 0.2))); i <= n; i++) { const px = l + U * 0.01 + ((w - U * 0.02) * i) / n; if (Math.abs(px - S.dx) < U * 0.075) continue; dabs(x, rect(px - U * 0.008, ey, px + U * 0.008, g), mix(K.ox, K.ink, 0.6), mix(K.brass, K.ox, 0.5), (qx) => 1 - (qx - px + U * 0.008) / (U * 0.016), Math.PI / 2, 2, 5, 2); edge(x, [px, ey + U * 0.035], [px + U * 0.03, ey + 2], mix(K.ox, K.ink, 0.5), 3); edge(x, [px, ey + U * 0.035], [px - U * 0.03, ey + 2], mix(K.ox, K.ink, 0.5), 3); }
  }
  yield;
}
const W4 = (S: Stop) => S.W * 0.3;
function clockTower(x: CanvasRenderingContext2D, L: Look, U: number, cx: number, r: number, cy: number, b: number, c: RGB) { wall(x, L, U, cx - r * 1.8, cy - r * 1.6, cx + r * 1.8, b + 3, c); clock(x, cx, cy, r); hands(x, cx, cy, r, 10); }

/** The great telegraph pole by the building: cross-arms with white insulators, and the fan of wires to the tower and down the street. */
const poleAt = (S: Stop) => { const px = S.phone ? S.W * 0.8 : S.Z[0] + S.U * 0.02, t = S.phone ? S.B.b + S.q * 0.35 : S.B.t + S.U * 0.04; return { px, t, aw: S.U * (S.phone ? 0.17 : 0.1), arms: [0, 1, 2, 3].map((i) => t + S.U * (S.phone ? 0.055 : 0.042) * (i + 0.6)) }; };
const wireOf = (S: Stop, i: number): [number[], number[], number] => { const { px, aw, arms } = poleAt(S), a = i % 4, s = i % 2 ? 1 : -1, k = 0.3 + 0.7 * (((i * 5) % 8) / 7), from = [px + s * aw * k, arms[a] - S.U * 0.008];
  const to = s < 0 ? [S.B.l - S.W * 0.55 + ((i * 97) % 11) * S.W * 0.05, S.B.b + S.U * (0.01 + ((i * 37) % 9) * 0.03) * (S.phone ? 1.6 : 1)] : [px + S.W * (0.5 + ((i * 53) % 7) * 0.06), S.B.t - S.U * 0.12 + ((i * 41) % 13) * S.U * 0.05]; return [from, to, S.U * (0.03 + (i % 5) * 0.012)]; };
function mast(x: CanvasRenderingContext2D, S: Stop) {
  const { px, t, aw, arms } = poleAt(S), w = Math.max(5, S.U * 0.014);
  x.strokeStyle = css(mix(K.ink, K.teal, 0.12)); x.lineWidth = 1.5; for (let i = 0; i < 28; i++) { const [a, b, sag] = wireOf(S, i); x.beginPath(); x.moveTo(a[0], a[1]); x.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag, b[0], b[1]); x.stroke(); }
  // two posts and a framed rack of insulators on braces, as India's telegraph poles stood in 1951 (SOURCES.md 10)
  const d = aw * 0.42, y0 = arms[0] - w * 1.3, y1 = arms[3] + w * 1.6, iron = mix(K.ink, K.ox, 0.35), hi = mix(K.brass, P, 0.2);
  for (const s of [-1, 1]) dabs(x, rect(px + s * d - w * 0.42, t - w, px + s * d + w * 0.42, S.g + S.U * 0.02), mix(K.ink, K.ox, 0.3), mix(K.brass, K.ox, 0.45), (qx) => 1 - (qx - px - s * d + w * 0.42) / (w * 0.84), Math.PI / 2, 2, 6, 2);
  for (const s of [-1, 1]) { edge(x, [px + s * aw * 1.04, y1], [px + s * d, y1 + aw * 0.5], iron, w * 0.36); box(x, px + s * aw * 1.06 - w * 0.16, y0, px + s * aw * 1.06 + w * 0.16, y1, iron); }
  box(x, px - aw * 1.06, y1 - w * 0.2, px + aw * 1.06, y1 + w * 0.2, iron); edge(x, [px - d, y1 + aw * 0.5], [px + d, y1 + aw * 0.5], iron, w * 0.36);
  for (const y of arms) { box(x, px - aw * 1.06, y, px + aw * 1.06, y + w * 0.5, iron); edge(x, [px - aw * 1.06, y], [px + aw * 1.06, y], hi, 1.4); for (let k = 0; k < 8; k++) { const ix = px + (k < 4 ? -1 : 1) * aw * (0.3 + 0.233 * (k % 4)); box(x, ix - w * 0.24, y - w * 0.8, ix + w * 0.24, y, P); box(x, ix - w * 0.36, y - w * 0.34, ix + w * 0.36, y - w * 0.14, P); } }
}

/** The stop's one event, behind the people: scrubbed by the arrival (a), alive by the clock (t; 0 = a still frame). */
export function event(x: CanvasRenderingContext2D, S: Stop, slide: number, a: number, t: number) {
  const { U, g, Z: [zx, zy, zr], B, phone } = S; x.save(); x.translate(slide, 0);
  if (S.kind === 'telegraph') { for (let i = 0; i < 7; i++) { const [p, q, sag] = wireOf(S, i * 3 + 1), k = t ? (t * 0.35 + i * 0.29) % 1 : 0.35, u = 1 - k, r = Math.max(3, U * 0.0065); disc(x, u * u * p[0] + 2 * u * k * ((p[0] + q[0]) / 2) + k * k * q[0], u * u * p[1] + 2 * u * k * ((p[1] + q[1]) / 2 + sag) + k * k * q[1], r, K.ox); } } // messages on the wires
  else if (S.kind === 'newspaper') { // the roll turns, its sheet running up over a roller and off to the press
    const L0 = zx - zr * 0.62, L1 = zx + zr * 0.86, Rr = zr * 0.6, cy = zy + zr * 0.36, run = t * 0.55 - slide / (zr * 2.4), top = zy - zr * 1.08, e = zr * 0.2, sh = mix(P, K.celadon, 0.2);
    x.save(); x.beginPath(); x.rect(zx - zr * 1.08, zy - zr * 1.08, zr * 2.16, zr * 2.16); x.clip();
    // the sheet, printed, climbing from the back of the reel to the rollers overhead: columns, headlines and picture blocks running up
    box(x, L0 + zr * 0.1, top, L1 - zr * 0.04, cy, mix(P, K.sky, 0.08)); const pg = zr * 1.2, sw = L1 - L0 - zr * 0.14;
    for (let k = -1; k < 3; k++) { const y = top + k * pg - (((run % 1) + 1) % 1) * pg + pg * 0.5; box(x, L0 + zr * 0.2, y, L1 - zr * 0.14, y + zr * 0.15, K.ink); for (let c = 0; c < 3; c++) { const cx = L0 + zr * 0.2 + (c * sw) / 3.15, cw = sw * 0.25; if (c === (k + 3) % 3) box(x, cx, y + zr * 0.24, cx + cw, y + zr * 0.6, mix(K.teal, K.sky, 0.4)); for (let l = c === (k + 3) % 3 ? 5 : 0; l < 11; l++) box(x, cx, y + zr * (0.25 + l * 0.075), cx + cw * (l % 4 === 3 ? 0.6 : 1), y + zr * (0.275 + l * 0.075), mix(K.ink, P, 0.45)); } edge(x, [L0 + zr * 0.1, y - zr * 0.08], [L1 - zr * 0.04, y - zr * 0.08], mix(K.sky, P, 0.4), 1.5); }
    for (const y of [top + zr * 0.1, top + zr * 0.46]) { box(x, zx - zr * 1.1, y, zx + zr * 1.1, y + zr * 0.13, mix(K.ink, K.teal, 0.35)); box(x, zx - zr * 1.1, y, zx + zr * 1.1, y + zr * 0.035, mix(K.sky, P, 0.3)); }
    // the reel itself, blank newsprint, as thick as a man is tall: its barrel in the light above, in shade below, its wound end to the left
    x.fillStyle = css(mix(K.ink, K.teal, 0.25)); x.beginPath(); x.ellipse((L0 + L1) / 2, cy + Rr * 1.03, (L1 - L0) * 0.6, zr * 0.09, 0, 0, 7); x.fill();
    const body = (y0: number, y1: number, c: RGB) => { x.fillStyle = css(c); x.beginPath(); const s0 = Math.sqrt(Math.max(0, 1 - y0 * y0)), s1 = Math.sqrt(Math.max(0, 1 - y1 * y1)); x.moveTo(L0, cy + y0 * Rr); x.lineTo(L1 + e * s0, cy + y0 * Rr); x.quadraticCurveTo(L1 + e * 1.06, cy + ((y0 + y1) / 2) * Rr, L1 + e * s1, cy + y1 * Rr); x.lineTo(L0, cy + y1 * Rr); x.fill(); };
    body(-1, 1, sh); body(-1, -0.55, P); body(0.3, 1, mix(P, K.sky, 0.32)); body(0.72, 1, mix(K.sky, P, 0.35));
    for (let i = 0; i < 3; i++) { const th = (run * 2 + i * 2.1) % (Math.PI * 2), v = Math.sin(th < 0 ? th + Math.PI * 2 : th); if (Math.cos(th) > 0) edge(x, [L0 + e * 0.2, cy + v * Rr], [L1 + e * Math.sqrt(1 - v * v), cy + v * Rr], mix(K.sky, P, 0.2), Math.max(1.5, zr * 0.02)); }
    x.fillStyle = css(mix(P, K.brass, 0.22)); x.beginPath(); x.ellipse(L0, cy, e, Rr, 0, 0, 7); x.fill(); x.strokeStyle = css(mix(K.brass, SHADE, 0.35)); x.lineWidth = 1.3; for (const k of [0.98, 0.84, 0.7, 0.56, 0.42]) { x.beginPath(); x.ellipse(L0, cy, e * k, Rr * k, 0, 0, 7); x.stroke(); }
    x.fillStyle = css(mix(K.ink, K.ox, 0.3)); x.beginPath(); x.ellipse(L0, cy, e * 0.28, Rr * 0.28, 0, 0, 7); x.fill(); const an = run * 4; edge(x, [L0 - Math.cos(an) * e * 0.2, cy - Math.sin(an) * Rr * 0.2], [L0 + Math.cos(an) * e * 0.2, cy + Math.sin(an) * Rr * 0.2], K.brass, zr * 0.04); edge(x, [zx - zr * 1.1, cy], [L0 - e * 0.2, cy], IRON_HI, zr * 0.09); x.restore(); }
  else if (S.kind === 'hotel') { // the porter is in: the dark floor lights, room by room
    const row = S.row ?? [], n = row.length; row.forEach(([wx, wy, w, h], i) => { if (sm((a - 0.35) / 0.4) * n > i + 0.2) pane(x, wx, wy, w, h, true, { frame: mix(K.ink, K.green, 0.3) }); }); }
  else if (S.kind === 'bank') hands(x, zx, zy, zr, 11.5 + 0.5 * sm(a / 0.75)); // half past eleven to noon
  else if (S.kind === 'exchange') { // the balcony fills with brokers in white; hands go up as the hour strikes
    const h = U * (phone ? 0.2 : 0.138), l = S.l + U * 0.03, w = S.r - S.l - U * 0.06, n = Math.floor(w / (h * 0.4)), y = zy + h * 0.42; x.save(); x.beginPath(); x.rect(S.l - 9, zy - h * 1.4, S.r - S.l + 18, h * 1.4); x.clip();
    for (let i = 0; i < n; i++) { const r = rnd(900 + i * 37), come = cl((a + 0.35 - r() * 0.7) / 0.18), up = r(), bob = t ? Math.sin(t * (2 + up * 2) + i * 1.7) : 0; if (come <= 0) continue; person(x, l + (w * (i + 0.5)) / n + (r() - 0.5) * h * 0.12, y + (1 - sm(come)) * h * 0.5 + bob * h * 0.012, h * (0.94 + r() * 0.12), { kind: i % 5 === 3 ? 'jacket' : 'kurta', cloth: i % 5 === 3 ? '#1B2B25' : i % 3 ? '#E2E8DA' : '#D5DFCE', cloth2: '#13231C', skin: SKIN[i % 4], seed: i, t, face: i % 2 ? 1 : -1, hat: i % 3 === 0 ? 'gandhi' : i % 3 === 1 ? 'topi' : undefined, raise: a > 0.5 && up > 0.5 ? cl((a - 0.5) * 5) * (0.75 + 0.25 * bob) : 0, palm: i % 2 ? 'in' : 'out', fingers: 1 + (i % 4), mouth: up > 0.6 ? 0.6 : 0 }); }
    x.restore(); box(x, S.l - 8, zy, S.r + 8, zy + U * 0.02, mix(P, K.brass, 0.3)); box(x, S.l - 8, zy + U * 0.02, S.r + 8, zy + U * 0.032, mix(K.ink, K.teal, 0.3)); const ry = zy - h * 0.36; edge(x, [S.l - 6, ry], [S.r + 6, ry], K.ink, Math.max(3, U * 0.006)); x.strokeStyle = css(mix(K.ink, K.teal, 0.2)); x.lineWidth = 2; x.beginPath(); for (let px = S.l; px <= S.r; px += h * 0.13) { x.moveTo(px, ry); x.lineTo(px, zy); } x.stroke(); }
  else { // the balance: it comes to rest level as you arrive; the shopkeeper's paper lantern goes up beside the door
    const H2 = zr * 2, top = zy - H2, tilt = 0.24 * (1 - sm(a / 0.8)) * (t ? 1 + 0.1 * Math.sin(t * 1.3) : 1) + (t ? 0.012 * Math.sin(t * 1.1) : 0), c = mix(K.brass, P, 0.12), d = mix(K.brass, K.ink, 0.5), w = Math.max(4, zr * 0.075);
    flat(x, [[zx - zr * 0.42, zy], [zx - zr * 0.12, zy - zr * 0.2], [zx + zr * 0.12, zy - zr * 0.2], [zx + zr * 0.42, zy]], d); edge(x, [zx + w * 0.3, zy - zr * 0.15], [zx + w * 0.3, top], d, w); edge(x, [zx - w * 0.2, zy - zr * 0.15], [zx - w * 0.2, top], c, w * 0.6); const ax = Math.cos(tilt) * zr * 0.92, ay = Math.sin(tilt) * zr * 0.92, by = top + zr * 0.16;
    edge(x, [zx - ax, by - ay + 2], [zx + ax, by + ay + 2], d, w * 1.1); edge(x, [zx - ax, by - ay], [zx + ax, by + ay], c, w * 0.7); disc(x, zx, by, w * 1.1, c); disc(x, zx, top - w * 0.4, w * 0.8, c);
    for (const s of [-1, 1]) { const px = zx + s * ax, py = by + s * ay, py2 = py + zr * 1.02, pw = zr * 0.42; for (const k of [-1, 0, 1]) edge(x, [px, py], [px + k * pw, py2], d, 1.6); x.fillStyle = css(s < 0 ? K.ox : K.green); for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(px + (i - 1) * pw * 0.5, py2 - pw * 0.1, pw * 0.34, Math.PI, 0); x.fill(); } x.fillStyle = css(d); x.beginPath(); x.ellipse(px, py2, pw * 1.12, pw * 0.42, 0, 0, Math.PI); x.fill(); x.fillStyle = css(c); x.beginPath(); x.ellipse(px, py2 - 1, pw * 1.12, pw * 0.13, 0, 0, 7); x.fill(); }
    const dw = Math.max(U * 0.1, 34), lx = S.dx + dw * 1.25, ly = g - U * (0.1 + 0.1 * sm((a - 0.45) / 0.35)), lr = U * 0.022; edge(x, [lx, g - U * 0.245], [lx, ly - lr], K.ink, 1.4); x.fillStyle = css(a > 0.5 ? mix(LIT, P, 0.3) : mix(P, K.brass, 0.3)); x.beginPath(); x.ellipse(lx, ly, lr, lr * 1.25, 0, 0, 7); x.fill(); x.strokeStyle = css(K.ox); x.lineWidth = 1.6; for (const k of [-0.5, 0, 0.5]) { x.beginPath(); x.ellipse(lx, ly + k * lr * 1.2, lr * Math.sqrt(1 - k * k) , lr * 0.16, 0, 0, Math.PI); x.stroke(); } }
  x.restore(); void B;
}

/** An umbrella over someone's head (black cotton, as everybody carried in the rains); a basket carried on the head. */
export function chhatri(x: CanvasRenderingContext2D, X: number, Y: number, h: number, face: number) { const cx = X + face * h * 0.1, cy = Y - h * 0.98, r = h * 0.34; edge(x, [cx, Y - h * 0.62], [cx, cy - r * 0.62], mix(K.brass, K.ink, 0.4), 2); x.fillStyle = css(K.ink); x.beginPath(); x.moveTo(cx - r, cy); x.quadraticCurveTo(cx - r * 0.7, cy - r * 0.78, cx, cy - r * 0.8); x.quadraticCurveTo(cx + r * 0.7, cy - r * 0.78, cx + r, cy); for (let i = 3; i >= 0; i--) x.quadraticCurveTo(cx - r + (i + 0.5) * r * 0.5, cy - r * 0.16, cx - r + i * r * 0.5, cy); x.fill(); x.strokeStyle = css(mix(K.sky, P, 0.35)); x.lineWidth = 1.4; x.beginPath(); x.moveTo(cx - r * 0.9, cy - r * 0.2); x.quadraticCurveTo(cx - r * 0.6, cy - r * 0.72, cx, cy - r * 0.77); x.stroke(); }
export function basket(x: CanvasRenderingContext2D, X: number, Y: number, h: number) { const cy = Y - h * 1.0, r = h * 0.21; x.fillStyle = css(mix(K.brass, K.ink, 0.45)); x.beginPath(); x.moveTo(X - r, cy - r * 0.5); x.lineTo(X + r, cy - r * 0.5); x.lineTo(X + r * 0.72, cy); x.lineTo(X - r * 0.72, cy); x.fill(); x.fillStyle = css(K.green); for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(X - r * 0.66 + i * r * 0.44, cy - r * 0.5, r * 0.3, Math.PI, 0); x.fill(); } edge(x, [X - r, cy - r * 0.5], [X + r, cy - r * 0.5], K.brass, 2); }

/** In front of the tram: the rain; the telegraph boy on his bicycle, faster than the tram (by the ride, so he goes back when you do). */
export function fore(x: CanvasRenderingContext2D, S: Stop, W: number, H: number, ride: number, a: number, t: number) {
  const { U, g } = S;
  if (S.kind === 'newspaper') { x.strokeStyle = css(mix(P, K.sky, 0.25)); x.lineWidth = 1.3; x.globalAlpha = 0.5; x.beginPath(); const n = Math.round((W * H) / 9000); for (let i = 0; i < n; i++) { const r = rnd(i * 71 + 5), sp = 0.9 + r() * 0.5, len = U * (0.03 + r() * 0.03), y = ((r() + t * sp) % 1) * (H + len) - len, px = ((r() * 1.2 - y / H * 0.12 + 1.2) % 1.2) * W; x.moveTo(px, y); x.lineTo(px - len * 0.16, y + len); } x.stroke(); x.globalAlpha = 1; }
  if (S.kind === 'telegraph') { const k = cl((ride - 0.25) / 0.75) * 0.72 + a * 1.6; if (k >= 1.3) return; const h = U * 0.18, X = -h + (W + 2 * h) * k, Y = Math.min(g + U * 0.185, H - 6), r = h * 0.21, bx = X - h * 0.29, fx = X + h * 0.33, an = X / r, c = mix(K.ink, K.teal, 0.1);
    for (const wx of [bx, fx]) { x.strokeStyle = css(c); x.lineWidth = Math.max(2, h * 0.022); x.beginPath(); x.arc(wx, Y - r, r, 0, 7); x.stroke(); x.lineWidth = 1; x.beginPath(); for (let i = 0; i < 6; i++) { const b = an + (i * Math.PI) / 3; x.moveTo(wx, Y - r); x.lineTo(wx + Math.cos(b) * r, Y - r + Math.sin(b) * r); } x.stroke(); }
    const hub = [X - h * 0.01, Y - r * 0.9], seat = [X - h * 0.12, Y - h * 0.44], head = [X + h * 0.24, Y - h * 0.47], bar = [X + h * 0.22, Y - h * 0.56], w = Math.max(2.4, h * 0.026);
    person(x, X - h * 0.1, Y - h * 0.02, h, { kind: 'boy', cloth: '#C9B78A', cloth2: '#7B1F24', skin: SKIN[2], seed: 77, face: 1, pose: 'walk', phase: an * 0.16, gait: 0.75, lean: 0.34, grip: [bar[0], bar[1]], raised: true, t });
    for (const [p, q] of [[[bx, Y - r], hub], [hub, seat], [seat, [bx, Y - r]], [hub, head], [seat, head], [head, [fx, Y - r]], [head, bar]]) edge(x, p, q, K.ox, w); edge(x, [seat[0] - h * 0.05, seat[1] - 2], [seat[0] + h * 0.05, seat[1] - 2], c, w * 1.6); box(x, bx - h * 0.1, Y - h * 0.5, bx + h * 0.1, Y - h * 0.34, mix(K.brass, K.ox, 0.4)); box(x, bx - h * 0.06, Y - h * 0.53, bx + h * 0.05, Y - h * 0.47, P); }
}
