// The street on a festival's day: Makar Sankranti's kites over the roofs, Republic Day's flag. Fetched only on the day (IntroLife), so an
// ordinary visit never loads it. Everything hangs behind the houses or stands on the pavement: nothing crosses a name, a sign or a number.
// Movement is worked out from the time alone, so it is the same at 30, 60 and 144 pictures a second.
import { cut, type XY } from './actor';
import { engine } from './engine';
import { decked, type Festival } from './festivals';
import { folk, people, stand } from './person';
import type { Painted } from './street';

type X2 = CanvasRenderingContext2D;
const INK = '#13231C', RED = '#8E2A26', REDS = '#6B1C20', YEL = '#CFA24A', YELS = '#A97F33', PAP = '#D9DFC8', GRN = '#2C6B4C';
/** Wandering between -1 and 1: no beat to it, as a sine would have. */
const rough = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };
const wander = (t: number, k: number) => { const i = Math.floor(t), f = t - i, s = f * f * f * (f * (f * 6 - 15) + 10); return rough(i, k) * (1 - s) + rough(i + 1, k) * s; };
const pin = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** The street's own brush over a flat shape: short strokes, lighter and darker, that lie in the cloth or paper and move with it. `at`: from
 *  the shape's own measure (0..1 across and down) to the page; `along`: which way the strokes run. */
function strokes(x: X2, n: number, at: (u: number, v: number) => XY | null, len: number, w: number, k: number, al = 1) {
  for (const [side, col] of [[0, `rgba(19,35,28,${0.17 * al})`], [1, `rgba(244,236,205,${0.2 * al})`]] as const) { x.beginPath(); for (let i = side; i < n; i += 2) { const u = (rough(i, k) + 1) / 2, v = (rough(i, k + 1) + 1) / 2, a = at(u, v), b = at(u + len * (0.6 + 0.4 * rough(i, k + 2)), v + len * 0.3 * rough(i, k + 3)); if (a && b) { x.moveTo(...a); x.lineTo(...b); } } x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.stroke(); }
}
/** Where a kite is at t, in its own piece of sky (0..1 across and down). Restless: it pulls sideways, now and then dips and is hauled
 *  back. Steady: it holds its ground. */
function flight(t: number, k: number, wild: number): XY {
  const beat = 7.3 - wild * 2, n = Math.floor(t / beat), f = (t / beat - n) * beat, dip = rough(n, k + 9) > -0.2 ? wild * (f < 0.55 ? (f / 0.55) ** 2 : Math.max(0, 1 - (f - 0.55) / 1.9) ** 2) : 0;
  return [0.5 + wander(t * (0.16 + wild * 0.14), k) * (0.16 + wild * 0.3), 0.4 + wander(t * (0.2 + wild * 0.12), k + 3) * (0.1 + wild * 0.2) + dip * 0.34];
}
/** A patang: thin paper on a straight spine and a bent bow, a small paper fin at its foot. `a`: how far it leans. */
function patang(x: X2, X: number, Y: number, s: number, a: number, face: string, back: string, patch: string) {
  const c = Math.cos(a), d = Math.sin(a), q = (u: number, v: number): XY => [X + (u * c - v * d) * s, Y + (u * d + v * c) * s], big = s > 26;
  const arc = (from: XY, mid: XY, to: XY) => Array.from({ length: 7 }, (_, i) => { const t = i / 6, e = 1 - t; return q(e * e * from[0] + 2 * e * t * mid[0] + t * t * to[0], e * e * from[1] + 2 * e * t * mid[1] + t * t * to[1]); });
  const bow = arc([-0.5, 0.02], [0, -0.62], [0.5, 0.02]);
  cut(x, [q(0, 0.46), q(-0.12, 0.64), q(0.12, 0.64)], patch, big);
  cut(x, [q(0, -0.54), q(0.5, 0.02), q(0, 0.5)], back, big); cut(x, [q(0, -0.54), q(0, 0.5), q(-0.5, 0.02)], face, big);
  cut(x, [q(0, -0.54), q(0.2, -0.315), q(0, -0.2), q(-0.2, -0.315)], patch, big);
  if (s > 16) strokes(x, Math.min(110, Math.round(s * 1.5)), (u, v) => { const a = u - 0.5, b = v * 1.02 - 0.53; return Math.abs(a) < (b < 0.02 ? (b + 0.52) * 0.9 : (0.49 - b) * 1.02) - 0.02 ? q(a, b) : null; }, 0.11, Math.max(1, s * 0.035), 70);
  x.strokeStyle = INK; x.globalAlpha *= 0.62; x.lineWidth = Math.max(0.7, s * 0.022); x.beginPath(); x.moveTo(...q(0, -0.54)); x.lineTo(...q(0, 0.5)); x.stroke(); x.beginPath(); bow.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.stroke(); x.globalAlpha /= 0.62;
}
/** Its line down to the hand that flies it: a shallow belly to leeward, and not one even stroke, as a thread catches the light only here and there. */
function thread(x: X2, a: XY, b: XY, t: number, k: number, w: number) {
  const belly = Math.hypot(a[0] - b[0], a[1] - b[1]) * (0.07 + 0.03 * wander(t * 0.5, k + 20)), mx = (a[0] + b[0]) / 2 + belly * 0.6, my = (a[1] + b[1]) / 2 + belly, at = (u: number): XY => { const e = 1 - u; return [e * e * a[0] + 2 * e * u * mx + u * u * b[0], e * e * a[1] + 2 * e * u * my + u * u * b[1]]; };
  x.save(); x.strokeStyle = INK; x.lineWidth = w; const al = x.globalAlpha;
  for (let i = 0; i < 14; i++) { x.globalAlpha = al * (0.28 + 0.3 * Math.abs(rough(i, k + 40))); x.beginPath(); x.moveTo(...at(i / 14)); x.lineTo(...at((i + 0.94) / 14)); x.stroke(); }
  x.restore();
}
/** One kite in its box of sky, tied to a hand (or to something behind the roofs). */
function kite(x: X2, box: number[], s: number, hand: XY, t: number, k: number, wild: number, col: [string, string, string], w = 1) {
  const at = (u: number): XY => { const [a, b] = flight(u, k, wild); return [box[0] + pin(a, 0, 1) * (box[2] - box[0]), box[1] + pin(b, 0, 1) * (box[3] - box[1])]; }, p = at(t), q = at(t - 0.12);
  const lean = pin(((p[0] - q[0]) / s) * 1.5 + 0.1 * wander(t * 0.9, k + 30) + (hand[0] - p[0]) / Math.max(80, Math.abs(hand[1] - p[1])) * -0.3, -0.62, 0.62);
  thread(x, [p[0], p[1]], hand, t, k, w); patang(x, p[0], p[1], s, lean, ...col);
}

/** The national flag, 3 : 2, saffron on top, the navy wheel of 24 spokes on the white. Cloth on the wind: folds run from the staff to the
 *  free edge, unevenly, and the edge droops when the wind drops. (X, Y): the top of the cloth at the staff; w its length. */
export function flag(x: X2, X: number, Y: number, w: number, t: number, k = 1) {
  const h = (w * 2) / 3, N = 16, blow = 0.72 + 0.28 * wander(t * 0.23, k), run = (u: number) => wander(u * 2.3 - t * 0.95 + 50, k + 5) * 0.62 + wander(u * 4.1 - t * 1.5 + 90, k + 6) * 0.25;
  const off = (u: number) => h * (0.2 * Math.pow(u, 0.85) * (run(u) - run(0) * (1 - u)) + 0.16 * u * u * (1.15 - blow)), px = (u: number) => X + w * u * (0.93 + 0.05 * blow), p = (u: number, v: number): XY => [px(u), Y + h * v + off(u)];
  const band = (a: number, b: number, col: string) => { const r: XY[] = []; for (let i = 0; i <= N; i++) r.push(p(i / N, a)); for (let i = N; i >= 0; i--) r.push(p(i / N, b)); cut(x, r, col, w > 40); };
  band(0, 1 / 3 + 0.004, '#CC7431'); band(1 / 3, 2 / 3 + 0.004, '#DDE0CC'); band(2 / 3, 1, '#22603C');
  if (w > 24) strokes(x, Math.min(300, Math.round((w * h) / 16)), (u, v) => (u < 0.01 || u > 0.99 || v < 0.03 || v > 0.97 ? null : p(u, v)), 0.07, Math.max(1, w * 0.018), 80);
  // the wheel, lying in the cloth
  const r = h * 0.154, sl = (off(0.5 + 0.06) - off(0.5 - 0.06)) / (px(0.56) - px(0.44)), [cx, cy] = p(0.5, 0.5);
  x.save(); x.transform(0.97, sl, 0, 1, cx, cy); x.strokeStyle = x.fillStyle = '#1F3263'; x.lineWidth = Math.max(0.6, r * 0.1); x.beginPath(); x.arc(0, 0, r * 0.93, 0, 7); x.stroke(); x.lineWidth = Math.max(0.25, r * 0.036); x.beginPath(); for (let i = 0; i < 24; i++) { const a = (i * Math.PI) / 12; x.moveTo(0, 0); x.lineTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9); } x.stroke(); x.beginPath(); x.arc(0, 0, r * 0.14, 0, 7); x.fill(); x.restore();
  // its folds: flat shade where the cloth turns away from the light, a flat light where it turns to it
  for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N, s = (off(b) - off(a)) / (w / N); if (Math.abs(s) < 0.07) continue; x.beginPath(); [p(a, 0), p(b, 0), p(b, 1), p(a, 1)].forEach((q, j) => (j ? x.lineTo(...q) : x.moveTo(...q))); x.fillStyle = s > 0 ? `rgba(19,35,28,${s > 0.17 ? 0.26 : 0.15})` : `rgba(244,236,205,${s < -0.17 ? 0.2 : 0.11})`; x.fill(); }
}
/** A staff from a roof up to its brass ball, with the flag flying from the top. */
function mast(x: X2, X: number, foot: number, top: number, w: number, t: number, k: number) {
  const lw = Math.max(1.6, w * 0.035); x.fillStyle = INK; x.fillRect(X - lw / 2, top, lw, foot - top); x.fillStyle = '#C9C7A8'; x.fillRect(X - lw / 2, top, lw * 0.38, foot - top);
  x.fillStyle = '#A9853F'; x.beginPath(); x.arc(X, top, lw * 1.05, 0, 7); x.fill(); flag(x, X + lw / 2, top + lw * 2, w, t, k);
}

// ---------- at the stops ----------
/** The open sky either side of the stop's sign: [left, right, the roof under it], px, where the tram has arrived. */
function skies(P: Painted) {
  const { B } = P.stop, W = P.W, on = P.row.filter((b) => b.r > 0 && b.l < W), L = on.filter((b) => b.r <= P.dest.l + 2), R = on.filter((b) => b.l >= P.dest.r - 2), lim = Math.min(B.l, P.dest.t < B.b ? P.dest.l : B.l) - 14, rim = Math.max(B.r, P.dest.t < B.b ? P.dest.r : B.r) + 14;
  return { wide: W >= 700, left: L[0], right: R[0], lim, rim };
}
const KIDS: { face: number; cloth: string }[] = [{ face: 1, cloth: '#E2E8DA' }, { face: -1, cloth: '#3F6E86' }];
/** Two boys behind a parapet: one flies the kite, the other holds the reel. Returns the flying hand. */
function roofBoys(x: X2, X: number, roof: number, h: number): XY {
  const w = folk('street')?.boy; if (!w) return [X, roof - h * 0.5]; const foot = roof + h * 0.34;
  stand(x, w, 'h', X + h * 0.62, foot, h * 0.94, { face: KIDS[1].face, col: { shirt: KIDS[1].cloth }, shadow: false, hold: ({ near: [a, b] }) => { x.fillStyle = '#7A5236'; x.fillRect(a - h * 0.1, b - h * 0.02, h * 0.2, h * 0.035); x.fillStyle = PAP; x.fillRect(a - h * 0.05, b - h * 0.05, h * 0.1, h * 0.09); } });
  return stand(x, w, 'h', X, foot, h, { face: KIDS[0].face, col: { shirt: KIDS[0].cloth }, shadow: false }).near;
}
function kites(x: X2, P: Painted, slide: number, t: number) {
  const { W, H, U } = P, S = skies(P), wire = P.pole![1];
  if (P.dest.kind === 'newspaper') return; // (in the rain nobody flies a paper kite)
  if (!S.wide) { const roof = Math.min(P.dest.t, P.stop.B.t); kite(x, [W * 0.1 + slide, 20, W * 0.34 + slide, Math.max(30, roof - 34)], 30, [W * 0.3 + slide, roof + 60], t, 4, 0.45, [RED, REDS, YEL]); return; }
  if (S.left) { const s = U * 0.075, h = U * 0.085, hand = roofBoys(x, Math.max(Math.max(12, S.left.l) + h, Math.min(S.left.r, S.lim) - h * 2.3) + slide, S.left.t, h), low = S.left.t - h * 1.5, top = Math.min(wire + s * 0.6, Math.max(H * 0.05, low - s)); kite(x, [36 + slide, top, Math.max(120, P.pole![0] - s * 0.6) + slide, Math.max(top + 10, low)], s, hand, t, 4, 0.8, [RED, REDS, YEL]); }
  if (S.right) { const l = P.dest.kind === 'shop' ? W * 0.89 : S.rim + U * 0.04; /* (clear of the shop's scales) */ kite(x, [l + slide, wire + U * 0.03, Math.min(W - 30, l + U * 0.3) + slide, Math.max(H * 0.15, S.right.t - U * 0.26)], U * 0.055, [Math.min(W - 40, S.right.l + U * 0.16) + slide, S.right.t + 20], t, 11, 0.25, [YEL, YELS, GRN]); }
}
/** The flag on a roof beside the stop's sign. It flies from sunrise to sunset: where the stop is after dark, the building has its lights
 *  out instead (bulbs). Clear of the wire and of the tram's pole. */
function flags(x: X2, P: Painted, slide: number, t: number) {
  const { W, U } = P, S = skies(P), [wx, wire, px, py] = P.pole!; if (P.dest.kind === 'hotel') return;
  if (!S.wide) { // (its foot goes down behind the stop's own roof; the shop's roof is too low for that, so there it stands on the house behind)
    const k = P.dest.kind, w = Math.min(U * 0.15, (wire - 22) * 1.3), X = W * (k === 'telegraph' ? 0.115 : k === 'exchange' ? 0.14 : 0.07);
    if (k === 'shop') { const at = W * 0.05, b = P.far.find(([bx, bw]) => bx < at - 4 && bx + bw > at + 4); if (b) mast(x, at + slide * 0.45, P.g - b[2] + 2, P.g - b[2] - w * 2.1, Math.min(w, P.stop.B.l - at - 10), t, 2); return; }
    mast(x, X + slide, P.dest.t + U * 0.13, 14, w, t, 2); return;
  }
  const b = S.left; if (!b) return; const top = wire + 12, room = (b.t - top) * 1.1, l = Math.max(24, b.l + 10), edgeAt = (y: number) => wx + ((px - wx) * (y - wire)) / (py - wire) + 12;
  const near = Math.min(U * 0.17, room, wx - 10 - l), X2 = Math.max(l, edgeAt(top + U * 0.12)), past = Math.min(U * 0.17, room, S.lim - X2), [X, w] = near >= past * 0.8 ? [Math.min(Math.max(l, W * 0.06), wx - 10 - near), near] : [Math.min(X2, b.r - 14), past];
  if (w > 34) mast(x, X + slide, b.t + 8, Math.max(top, b.t - w * 1.9), w, t, 2);
}
/** Republic Day after dark: a row of bulbs along the building's edges, as public buildings were lit up. Flat dots of paint, unevenly set. */
function bulbs(x: X2, P: Painted, slide: number) {
  const { dest: d, U } = P, B = P.stop.B, gap = U * 0.024, r = Math.max(1.5, U * 0.0042), dot = (X: number, Y: number, i: number) => { if (X > B.l - 8 && X < B.r + 8 && Y > B.t - 8 && Y < B.b + 8) return; const a = X + slide, b = Y + rough(i, 61) * r * 0.5; x.fillStyle = INK; x.beginPath(); x.arc(a, b - r * 0.5, r * 1.25, 0, 7); x.fill(); x.fillStyle = i % 9 === 4 ? '#E2CD8E' : '#F0DFAE'; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };
  const n = Math.round((d.r - d.l) / gap); for (let i = 0; i <= n; i++) dot(d.l + ((d.r - d.l) * i) / n, d.t + U * 0.03, i); const m = Math.floor((P.g - U * 0.3 - d.t) / gap); for (let i = 2; i < m; i++) { dot(d.l + U * 0.006, d.t + U * 0.03 + i * gap, i + 100); dot(d.r - U * 0.006, d.t + U * 0.03 + i * gap, i + 200); }
}
/** At the stop, a mother and her child, who has a small paper flag in hand (not out in the rain). */
function family(x: X2, P: Painted, slide: number, t: number) {
  if (P.dest.kind === 'hotel') bulbs(x, P, slide);
  const c = folk('street'); if (!c || P.W < 700 || P.dest.kind === 'newspaper') return; const h = P.U * 0.155, X = Math.min(P.W - h * 1.1, P.dest.r - h * 0.5) + slide, y = P.g + P.U * 0.022;
  stand(x, c.sari, 's', X - h * 0.36, y, h, { face: 1 });
  stand(x, c.boy, 'h', X, y, h * 0.7, { face: 1, col: { shirt: '#E2E8DA' }, hold: ({ near: [a, b] }) => { const s = h * 0.3; x.fillStyle = '#7A5236'; x.fillRect(a - 0.8, b - s * 1.35, 1.7, s * 1.55); flag(x, a + 0.8, b - s * 1.35, s, t, 7); } });
}

// ---------- the first screen ----------
// Its painting is a still until the first move of the mouse, so the day is drawn on a sheet of its own over it, in the painting's own px
// and under its own camera (.cam). It rests while the first screen is out of sight, and stands still when motion is reduced.
type Spot = { red: number[]; yel: number[]; far: number[]; hands: XY[]; s: number; mast: number[]; mast2: number[] };
const SPOT: Record<'desktop' | 'phone', Spot> = {
  desktop: { red: [772, 190, 888, 330], yel: [768, 160, 902, 236], far: [782, 392, 850, 440], hands: [[908, 416], [746, 440], [812, 560]], s: 50, mast: [906, 416, 262, 84], mast2: [864, 516, 448, 36] },
  phone: { red: [152, 317, 198, 358], yel: [142, 277, 204, 303], far: [156, 369, 180, 382], hands: [[212, 386], [146, 393], [170, 455]], s: 25, mast: [210, 385, 306, 40], mast2: [186, 424, 391, 16] },
};
function first(f: Festival[]) {
  const stage = document.querySelector<HTMLElement>('[data-stage="intro"]'), cam = stage?.querySelector<HTMLElement>('.cam'), v = engine.stages.find((s) => s.scene === 'intro')?.manifest?.variants; if (!stage || !cam) return () => {};
  const c = document.createElement('canvas'); c.className = 'festive'; c.setAttribute('aria-hidden', 'true'); c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; cam.prepend(c);
  const x = c.getContext('2d')!; let raf = 0, seen = true;
  const calm = () => document.documentElement.classList.contains('rm') || matchMedia('(prefers-reduced-motion: reduce)').matches || engine.tier === 'lite';
  const draw = (now: number) => {
    const w = stage.clientWidth, h = stage.clientHeight, d = Math.min(devicePixelRatio || 1, 2), port = matchMedia('(max-aspect-ratio: 1/1)').matches, S = SPOT[port ? 'phone' : 'desktop'], [cx, cy, cw, ch] = v?.[port ? 'phone' : 'desktop'].crop ?? (port ? [0, 224, 390, 330] : [0, 0, 1440, 900]);
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    const k = Math.max(w / cw, h / ch), sx = parseFloat(stage.style.getPropertyValue('--sx')) || 0, t = calm() ? 7 : now / 1000;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.setTransform(d * k, 0, 0, d * k, d * (w / 2 - (cx + cw / 2) * k - sx), d * (h / 2 - (cy + ch / 2) * k));
    for (const { id } of f) {
      if (id === 'sankranti') { kite(x, S.far, S.s * 0.24, S.hands[2], t, 21, 0.2, [PAP, '#AEB79E', RED], 0.5 / k); kite(x, S.yel, S.s * 0.62, S.hands[1], t, 11, 0.2, [YEL, YELS, GRN], 0.8 / k); kite(x, S.red, S.s, S.hands[0], t, 4, 0.9, [RED, REDS, YEL], 1 / k); }
      if (id === 'republic') { const [a, b] = [S.mast2, S.mast]; for (const [i, m] of [a, b].entries()) { x.save(); x.translate(m[0], 0); x.scale(-1, 1); mast(x, 0, m[1], m[2], m[3], t, 3 + i); x.restore(); } }
    }
  };
  const tick = (now: number) => { raf = 0; draw(now); if (seen && !document.hidden && !calm()) raf = requestAnimationFrame(tick); }, wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }); io.observe(stage); addEventListener('resize', wake); document.addEventListener('visibilitychange', wake); const off = engine.onTier(wake); wake();
  return () => { cancelAnimationFrame(raf); raf = -1; io.disconnect(); removeEventListener('resize', wake); document.removeEventListener('visibilitychange', wake); off(); c.remove(); };
}

/** The line on the paper by the tram: there on the street (the first screen and the stops), folded away inside the rooms. */
function paper(f: Festival[]) {
  const p = document.querySelector<HTMLElement>('.blind'); if (!p) return () => {};
  const s = document.createElement('span'); s.className = 'blind-today'; s.textContent = f.map((q) => q.line).join(' '); p.prepend(s);
  const street = () => { const on = scrollY < innerHeight * 0.6 || [...document.querySelectorAll<HTMLElement>('section[data-iris]')].some((e) => { const r = e.getBoundingClientRect(); return r.top < innerHeight * 0.5 && r.bottom > innerHeight && !(parseFloat(e.style.getPropertyValue('--iris')) > 0.02); }); p.toggleAttribute('data-today', on); };
  // (after a jump the room opens a frame later than the scroll: the sections themselves say when)
  const eye = new MutationObserver(street); document.querySelectorAll('section[data-iris]').forEach((e) => eye.observe(e, { attributes: true, attributeFilter: ['style'] }));
  street(); addEventListener('scroll', street, { passive: true }); return () => { eye.disconnect(); removeEventListener('scroll', street); s.remove(); p.removeAttribute('data-today'); };
}

/** Hangs out the day's street; the returned function takes it all down. */
export function hang(f: Festival[]) {
  const has = (id: Festival['id']) => f.some((q) => q.id === id); people('street').catch(() => {});
  decked.on = { sky: (x, P, s, t) => { if (has('sankranti')) kites(x, P, s, t || 7); if (has('republic')) flags(x, P, s, t || 7); }, pavement: (x, P, s, t) => { if (has('republic')) family(x, P, s, t || 7); } };
  const down = [first(f), paper(f)]; return () => { decked.on = null; down.forEach((d) => d()); };
}
