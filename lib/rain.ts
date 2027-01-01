// The monsoon at the newspaper's stop: one wind for everything (rain in three distances, the awning's fringe, the umbrellas), a wet
// street that gives back the lit doors and the red tram, puddles with rings, water off the awning. Still (t = 0): the wet street, no
// falling rain. What the period photographs showed is in SOURCES.md.
import { css, edge, K, LIT, mix, rnd as roll, type RGB } from './brush';
import type { Stop } from './arrivals';

const rnd = (n: number) => roll((n * 7919 + 131) * 15485863 % 2147483629); // (neighbouring seeds must not fall side by side)
const P = K.paper, TAU = Math.PI * 2, sm = (v: number) => v * v * (3 - 2 * v);
/** The wind, 0 (steady) to 1 (the top of a gust): a gust about every seven seconds, quick to come and slower to go. */
export const gust = (t: number) => { if (!t) return 0.25; const q = (t % 7.3) / 7.3; return 0.12 + 0.88 * (q < 0.16 ? sm(q / 0.16) : q < 0.55 ? 1 - sm((q - 0.16) / 0.39) : 0) * (0.7 + 0.3 * Math.sin(Math.floor(t / 7.3) * 2.4)); };
/** How far the rain goes to the left for each px it falls. */
const slant = (t: number) => 0.12 + 0.2 * gust(t);
/** The awning over the pavement: its ends, its front edge. Everybody waiting stands under it. */
export const awning = (S: Stop) => { const dw = Math.max(S.U * 0.1, 34), l = S.phone ? Math.max(S.l + 6, S.dx - S.W * 0.86) : Math.max(S.l + S.U * 0.02, S.dx - S.U * 0.56), r = S.dx + dw * (S.phone ? 1.25 : 1.5); return { l, r, y: S.g - S.U * 0.2, h: S.U * 0.046 }; };

// ---- falling rain: two seamless sheets of fine broken streaks, drawn once, and a few long drops close to us
const sheets: Record<string, HTMLCanvasElement> = {};
function sheet(near: boolean, dpr: number) {
  const id = `${near}${dpr}`, n = 256; if (sheets[id]) return sheets[id];
  const c = document.createElement('canvas'); c.width = c.height = n * dpr; const x = c.getContext('2d')!, r = rnd(near ? 41 : 17); x.scale(dpr, dpr); x.lineCap = 'round';
  for (let i = 0; i < (near ? 46 : 120); i++) { const px = r() * n, py = r() * n, L = near ? 16 + r() * 20 : 6 + r() * 9; x.strokeStyle = css(mix(P, K.sky, near ? 0.1 + r() * 0.25 : 0.3)); x.globalAlpha = near ? 0.35 + r() * 0.35 : 0.3 + r() * 0.3; x.lineWidth = near ? 1.1 : 0.8;
    for (const dy of [0, -n]) { x.beginPath(); x.moveTo(px, py + dy); x.lineTo(px, py + dy + L * 0.6); if (near) { x.moveTo(px, py + dy + L * 0.75); x.lineTo(px, py + dy + L); } x.stroke(); } }
  return (sheets[id] = c);
}
function fall(x: CanvasRenderingContext2D, W: number, H: number, t: number, near: boolean, size: number, alpha: number) {
  const dpr = Math.min(2, Math.max(1, Math.round(x.getTransform().a || 1))), p = x.createPattern(sheet(near, dpr), 'repeat'); if (!p) return;
  const k = slant(t), y = (t * (near ? 1150 : 620)) % (256 * size); // the sheet leans with the wind and slides down its own lean
  p.setTransform(new DOMMatrix([size / dpr, 0, (-k * size) / dpr, size / dpr, -k * y, y])); x.save(); x.globalAlpha *= alpha; x.fillStyle = p; x.fillRect(0, 0, W, H); x.restore();
}

// ---- the ground. Puddles lie in the road and by the kerb; they move with the street
const POOLS = [[-0.62, 0.55, 0.2], [-0.3, 0.32, 0.13], [0.16, 0.66, 0.27], [0.55, 0.34, 0.17], [-0.95, 0.7, 0.2], [0.95, 0.72, 0.24]]; // across (x U, from the door), down the road (0 the kerb .. 1 its near edge), how wide
const pool = (x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, i: number) => { const ry = rx * 0.14; x.beginPath(); for (let k = 0; k <= 22; k++) { const a = (k / 22) * TAU, q = 1 + 0.13 * Math.sin(a * 3 + i * 2) + 0.08 * Math.sin(a * 5 + i); x[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q); } x.closePath(); };
/** A light given back by the wet ground: broken level strokes under it, wider and fainter as they come toward us, trembling. */
function mirror(x: CanvasRenderingContext2D, cx: number, w: number, y0: number, y1: number, c: RGB, a: number, t: number, s: number) {
  const r = rnd(s), n = Math.max(4, Math.round((y1 - y0) / 6)); x.fillStyle = css(c);
  for (let i = 0; i < n; i++) { const u = (i + 0.3 + r() * 0.4) / n, q = w * (0.55 + r() * 0.5), o = (r() - 0.5) * w * 0.3 + (t ? Math.sin(t * (1.6 + r()) + i * 1.3) * w * 0.05 : 0), gap = r(); if (gap < 0.16) continue; x.globalAlpha = a * (1 - u * 0.75) * (0.6 + r() * 0.4); x.fillRect(cx - q / 2 + o, y0 + (y1 - y0) * u, q, 2.2 + 2.4 * u); }
  x.globalAlpha = 1;
}
/** Behind everybody: the grey rain far off, the wet pavement and road with what they give back, the dry patch under the awning. */
export function wet(x: CanvasRenderingContext2D, S: Stop, W: number, H: number, slide: number, t: number, tram: { l: number; r: number; y: number }, board: number[]) {
  const { U, g } = S, A = awning(S), kerb = g + U * 0.05;
  if (t) { x.save(); x.beginPath(); x.rect(0, 0, W, g); x.rect(board[0], board[1], board[2] - board[0], board[3] - board[1]); x.clip('evenodd'); fall(x, W, g, t, false, 1, 0.75); x.restore(); }
  x.save(); x.beginPath(); x.rect(0, g, W, H - g); x.clip();
  x.fillStyle = css(mix(K.ink, K.teal, 0.35)); x.globalAlpha = 0.42; x.fillRect(0, g, W, H - g); x.globalAlpha = 1;
  // under the awning the stone is dry: lighter, its edge broken where drops splash in
  { const r = rnd(8), y1 = g + U * 0.036, L = A.l + slide, R = A.r + slide; x.fillStyle = css(mix(K.brass, P, 0.5)); x.beginPath(); x.moveTo(L, g); x.lineTo(R, g); for (let i = 26; i >= 0; i--) x.lineTo(L + ((R - L) * i) / 26 + (r() - 0.5) * 6, y1 - r() * U * 0.011); x.closePath(); x.fill(); }
  x.restore(); bundle(x, S.dx + slide - Math.max(U * 0.1, 34) * 0.9, g + U * 0.012, U); x.save(); x.beginPath(); x.rect(0, g, W, H - g); x.clip();
  // the doors' light and the press hall's opening, then the red tram and its cream band
  mirror(x, S.dx + slide, Math.max(U * 0.1, 34), g + U * 0.04, H, LIT, 0.9, t, 3); if (!S.phone) mirror(x, S.Z[0] + slide, S.Z[2] * 1.5, kerb, H, mix(LIT, K.brass, 0.25), 0.62, t, 5);
  for (let i = 0; i < 5; i++) mirror(x, slide + S.dx + (i - 2.3) * U * 0.37 + (i > 2 ? U * 0.3 : 0), U * 0.035, kerb, H, mix(LIT, P, 0.3), 0.6, t, 20 + i);
  const tw = tram.r - tram.l; mirror(x, tram.l + tw * 0.48, tw * 0.98, tram.y, H, mix(K.ox, P, 0.1), 1, t, 9); mirror(x, tram.l + tw * 0.48, tw * 0.9, tram.y + (H - tram.y) * 0.5, H, mix(P, K.ox, 0.25), 0.45, t, 12);
  // the kerb's wet edge, the gutter running under it
  edge(x, [0, kerb], [W, kerb], mix(P, K.sky, 0.25), 2.2); edge(x, [0, kerb + U * 0.01], [W, kerb + U * 0.01], mix(K.sky, P, 0.15), Math.max(3, U * 0.009)); if (t) { x.strokeStyle = css(mix(P, K.sky, 0.15)); x.lineWidth = 1.3; x.beginPath(); for (let i = 0; i < 16; i++) { const px = (((i * 0.137 * W - t * U * 0.22 + slide) % W) + W) % W; x.moveTo(px, kerb + U * 0.009); x.lineTo(px + U * 0.025, kerb + U * 0.009); } x.stroke(); }
  // puddles: the sky in them, a dark near lip, the tram's red where it stands over one, rings spreading
  POOLS.forEach(([u, v, w], i) => { const cx = S.dx + u * U * 1.15 + slide, cy = kerb + (H - kerb) * v, rx = w * U * 0.62; if (cx + rx < 0 || cx - rx > W) return;
    pool(x, cx, cy + 2, rx * 1.02, i); x.fillStyle = css(mix(K.ink, K.teal, 0.3)); x.fill(); pool(x, cx, cy, rx, i); x.fillStyle = css(mix(K.sky, P, 0.3)); x.fill(); x.save(); pool(x, cx, cy, rx, i); x.clip();
    if (cx + rx > tram.l && cx - rx < tram.r) mirror(x, (tram.l + tram.r) / 2, tw, cy - rx * 0.16, cy + rx * 0.1, K.ox, 1, t, 31 + i); mirror(x, S.dx + slide, U * 0.1, cy - rx * 0.2, cy + rx * 0.2, LIT, 0.95, t, 40 + i);
    if (t) for (let j = 0; j < (S.phone ? 3 : 5); j++) { const q = t * 1.15 + j * 0.37 + i * 0.21, r = rnd(Math.floor(q) * 31 + j * 7 + i * 101), f = q % 1, a = r() * TAU, d = Math.sqrt(r()) * 0.8; x.strokeStyle = css(P); x.globalAlpha = 1 - f; x.lineWidth = 1.2; x.beginPath(); x.ellipse(cx + Math.cos(a) * rx * d, cy + Math.sin(a) * rx * 0.12 * d, 2 + f * U * 0.03, 0.6 + f * U * 0.007, 0, 0, TAU); x.stroke(); x.globalAlpha = 1; }
    x.restore(); });
  x.restore();
}
/** The evening's papers on a crate by the door, under an oilcloth: nothing printed gets wet. */
function bundle(x: CanvasRenderingContext2D, X: number, y: number, u: number) { const q = (pts: number[][], c: RGB) => { x.fillStyle = css(c); x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(X + a * u, y - b * u) : x.moveTo(X + a * u, y - b * u))); x.fill(); };
  q([[-0.04, 0], [0.04, 0], [0.04, 0.03], [-0.04, 0.03]], mix(K.brass, K.ink, 0.5)); for (let i = 0; i < 4; i++) q([[-0.034, 0.031 + i * 0.006], [0.036, 0.031 + i * 0.006], [0.036, 0.035 + i * 0.006], [-0.034, 0.035 + i * 0.006]], P); q([[-0.045, 0.036], [-0.036, 0.06], [0.034, 0.062], [0.046, 0.034], [0.02, 0.042], [-0.012, 0.033]], mix(K.teal, K.ink, 0.45)); q([[-0.036, 0.06], [0.034, 0.062], [0.02, 0.05], [-0.02, 0.048]], mix(K.teal, K.sky, 0.5)); }
/** The awning itself (over whoever waits under it is the wall; the cloth is in front of them): stripes, a fringe the gusts lift, and the
 *  water it throws off: drops along the front, a steady pour from its low corner into the gutter. */
export function cover(x: CanvasRenderingContext2D, S: Stop, slide: number, t: number) {
  const { U, g } = S, A = awning(S), L = A.l + slide, R = A.r + slide, G = gust(t), sag = U * 0.012, n = Math.round((R - L) / (U * 0.042)), w = (R - L) / n, k = slant(t), y = (u: number) => A.y + sag * (1 - u); // the left corner hangs lowest
  const dark = mix(K.ink, K.green, 0.45), lite = mix(P, K.sky, 0.28);
  for (const u of [0.02, 0.98]) edge(x, [L + (R - L) * u, y(u)], [L + (R - L) * u, g], mix(K.ink, K.brass, 0.2), Math.max(2.5, U * 0.006));
  for (let i = 0; i < n; i++) { const a = L + i * w, b = a + w, ya = y(i / n), yb = y((i + 1) / n); x.fillStyle = css(i % 2 ? dark : lite); x.beginPath(); x.moveTo(a + U * 0.014, ya - A.h); x.lineTo(b + U * 0.014, yb - A.h); x.lineTo(b, yb); x.lineTo(a, ya); x.fill();
    const f = U * 0.016, s = t ? (G * 0.9 + 0.25 * Math.sin(t * 5 + i * 0.9) * G) * f : 0; x.fillStyle = css(i % 2 ? mix(dark, K.ink, 0.3) : mix(lite, K.teal, 0.22)); x.beginPath(); x.moveTo(a, ya); x.lineTo(b, yb); x.lineTo(b - s, yb + f - s * 0.4); x.quadraticCurveTo((a + b) / 2 - s, yb + f * 1.9 - s * 0.6, a - s, ya + f - s * 0.4); x.fill(); }
  edge(x, [L + U * 0.014, y(0) - A.h], [R + U * 0.014, y(1) - A.h], mix(P, K.sky, 0.1), 2.4);
  const foot = g + U * 0.038, c = mix(P, K.sky, 0.12); x.lineCap = 'round';
  x.strokeStyle = css(c); x.lineWidth = 1.5; x.beginPath(); for (let i = 1; i < n; i++) { const q = t ? (t * (1.5 + (i % 3) * 0.2) + i * 0.377) % 1 : 2, yy = y(i / n) + U * 0.03, d = q * q * (foot - yy); if (q < 1) { const px = L + i * w - d * k * 0.5; x.moveTo(px, yy + d); x.lineTo(px - 1, yy + d + U * (0.008 + 0.02 * q)); } } x.stroke();
  { const x0 = L - 1, y0 = y(0) + U * 0.016, y1 = g + U * 0.058, d = (y1 - y0) * k * 0.45; x.strokeStyle = css(c); for (const [o, lw] of [[0, U * 0.0075], [U * 0.006, U * 0.0035]]) { x.lineWidth = lw; x.beginPath(); x.moveTo(x0 + o, y0); x.quadraticCurveTo(x0 + o - d * 0.3, y0 + (y1 - y0) * 0.5, x0 + o - d + (t ? Math.sin(t * 21 + o) * 1.2 : 0), y1); x.stroke(); } crown(x, x0 - d, y1, U * 0.03, t ? (t * 2.6) % 1 : 0.4); if (t) crown(x, x0 - d, y1, U * 0.022, (t * 2.6 + 0.5) % 1); }
}
/** A splash: a small crown of drops thrown up and falling back, f from 0 to 1. */
function crown(x: CanvasRenderingContext2D, cx: number, cy: number, r: number, f: number) { x.strokeStyle = css(mix(P, K.sky, 0.08)); x.globalAlpha = 1 - f * f; x.lineWidth = Math.max(1, r * 0.09); x.beginPath(); for (let i = -2; i <= 2; i++) { const px = cx + i * r * 0.34 * (0.4 + f), py = cy - r * (1 - Math.abs(i) * 0.18) * 4 * f * (1 - f) * 0.8; x.moveTo(px, py); x.lineTo(px + i * r * 0.07, py - r * 0.2 * (1 - f)); } x.stroke(); x.globalAlpha = 1; }
/** In front of everything: fine broken streaks, splashes on the road, and a few long drops close to us. The signboard stays clean. */
export function shower(x: CanvasRenderingContext2D, S: Stop, W: number, H: number, t: number, board: number[]) {
  if (!t) return; const { U, g } = S, phone = S.phone, k = slant(t);
  for (let i = 0; i < (phone ? 9 : 22); i++) { const q = t * 2.1 + i * 0.317, r = rnd(Math.floor(q) * 53 + i * 19), px = r() * W, py = g + U * 0.06 + r() * (H - g - U * 0.07); crown(x, px, py, U * (0.014 + 0.016 * ((py - g) / (H - g))), q % 1); }
  x.save(); x.beginPath(); x.rect(0, 0, W, H); x.rect(board[0], board[1], board[2] - board[0], board[3] - board[1]); x.clip('evenodd'); fall(x, W, H, t, true, 1.15, 0.62);
  x.strokeStyle = css(mix(P, K.sky, 0.08)); x.lineCap = 'round'; for (let i = 0; i < (phone ? 5 : 13); i++) { const r = rnd(i * 71 + 5), L = H * (0.1 + r() * 0.09), v = 1.5 + r() * 0.5, q = t * v + r(), rr = rnd(Math.floor(q) * 17 + i * 3), y = (q % 1) * (H + L) - L, px = rr() * (W + H * k) - y * k; x.globalAlpha = 0.34; x.lineWidth = 2; x.beginPath(); x.moveTo(px, y); x.lineTo(px - L * k, y + L); x.stroke(); }
  x.restore();
}
/** A black cotton umbrella held at `hand`, leaning into the wind; drops run off its edge. */
export function umbrella(x: CanvasRenderingContext2D, hand: number[], h: number, face: number, t: number, i = 0) {
  const G = gust(t ? t + i * 0.13 : 0), r = h * 0.37; x.save(); x.translate(hand[0], hand[1]); x.rotate(0.07 + 0.2 * G); // into the rain, which comes from the right
  const top = -h * 0.5, c = mix(K.brass, K.ink, 0.4); edge(x, [0, h * 0.05], [0, top], c, Math.max(1.6, h * 0.015)); const rim = top + r * 0.62, off = -face * h * 0.05;
  x.translate(off * 0.4, 0); x.fillStyle = css(mix(K.ink, K.teal, 0.12)); x.beginPath(); x.moveTo(-r, rim); x.bezierCurveTo(-r * 0.86, top - r * 0.02, -r * 0.35, top - r * 0.12, 0, top - r * 0.12); x.bezierCurveTo(r * 0.35, top - r * 0.12, r * 0.86, top - r * 0.02, r, rim); for (let j = 3; j >= 0; j--) { const a = -r + (j + 0.5) * r * 0.5; x.quadraticCurveTo(a, rim - r * 0.2, a - r * 0.25, rim); } x.fill();
  // the light's side: one cut shape, and the ribs
  x.fillStyle = css(mix(K.teal, K.sky, 0.45)); x.beginPath(); x.moveTo(-r * 0.9, rim - r * 0.16); x.bezierCurveTo(-r * 0.76, top + r * 0.04, -r * 0.34, top - r * 0.07, -r * 0.04, top - r * 0.08); x.bezierCurveTo(-r * 0.3, top + r * 0.05, -r * 0.5, top + r * 0.2, -r * 0.55, rim - r * 0.14); x.closePath(); x.fill(); edge(x, [0, top - r * 0.12], [0, top - r * 0.26], c, Math.max(1.4, h * 0.012));
  if (t) { x.strokeStyle = css(mix(P, K.sky, 0.1)); x.lineWidth = 1.3; x.beginPath(); for (let j = 0; j < 5; j++) { const q = (t * 1.8 + j * 0.31 + i * 0.17) % 1, px = -r + j * r * 0.5, yy = rim + q * q * h * 0.8; x.moveTo(px, yy); x.lineTo(px - 1, yy + h * 0.035); } x.stroke(); }
  x.restore();
}
