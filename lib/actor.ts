// The big people of the rooms' events, drawn in our own code: flat cut shapes in two tones with a little paint grain, on a body that
// bends at real joints (the arms and legs reach by two-bone IK, so a hand can hold a live point of the scene and a planted foot stays
// planted). Units: the body's height is 1, feet at 0, u toward the way he faces, v up.
export type XY = [number, number];
export type Pose = { lean?: number; hip?: XY; near?: XY; far?: XY; footN?: XY; footF?: XY; head?: number; gripN?: number; gripF?: number };
export type Dress = {
  skin: string; coat: string; legs: string; shoe?: string; hair?: string;
  /** the garment's hem (0.5 a shirt, 0.44 a jacket, 0.24 a kurta), and what goes with it */
  hem?: number; hat?: 'peaked' | 'felt' | 'cap' | 'topi' | 'round'; hatCol?: string; belt?: string; tie?: string; tash?: boolean; shorts?: boolean; bag?: string; sari?: string; buttons?: string; sleeve?: number; bald?: boolean; specs?: boolean; apron?: string; /** how deep his chest is (1 a heavy man) */ girth?: number; epaulette?: string; tashCol?: string; /** a kurta's narrow band and short open placket; a uniform's standing collar */ placket?: boolean; stand?: string;
};
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** The second tone: the same colour toward ink, one step, no gradient. */
export const dark = (h: string, t = 0.3) => { const a = rgb(h), b = [19, 35, 28]; return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`; };
export const mix = (p: Pose, q: Pose, t: number): Pose => {
  const L = (a = 0, b = 0) => a + (b - a) * t, M = (a: XY, b: XY): XY => [L(a[0], b[0]), L(a[1], b[1])], A = { ...REST, ...p }, B = { ...REST, ...q };
  return { lean: L(A.lean, B.lean), hip: M(A.hip, B.hip), near: M(A.near, B.near), far: M(A.far, B.far), footN: M(A.footN, B.footN), footF: M(A.footF, B.footF), head: L(A.head, B.head), gripN: L(A.gripN, B.gripN), gripF: L(A.gripF, B.gripF) };
};
export const REST: Required<Pose> = { lean: 0, hip: [0, 0.505], near: [0.03, 0.47], far: [0.1, 0.48], footN: [-0.045, 0], footF: [0.07, 0], head: 0, gripN: 0.4, gripF: 0.4 };
// How a body really steps, measured on a CC0 figure in Blender and written down as our own few numbers (SOURCES.md): the hips drop as
// the front heel lands and ride highest over the standing leg; the back heel lifts before the foot leaves; the foot is highest just
// after it has pushed off; the arms swing against the legs, higher in front than behind.
const step = (p: number) => ((p % 1) + 1) % 1, ez = (t: number) => t * t * (3 - 2 * t);
/** A walk by distance: `d` body heights walked; the planted foot sweeps back exactly as far as the body moves. */
export const walk = (d: number, o: Pose = {}): Pose => {
  const S = 0.68, f = (p: number): XY => { const q = step(p); if (q < 0.5) return [0.17 * (1 - 4 * q), q > 0.34 ? 0.052 * ((q - 0.34) / 0.16) ** 2 : 0]; const r = (q - 0.5) * 2; return [-0.17 + 0.34 * ez(r), 0.105 * Math.sin(Math.PI * r ** 0.75) + 0.052 * (1 - r) ** 2]; };
  const n = f(d / S), b = f(d / S + 0.5), hand = (u: number): XY => [0.045 - u * 0.95, 0.47 + (u < 0 ? -u * 0.42 : u * 0.12)], hip = 0.508 - 0.034 * Math.min(1, Math.abs(n[0] - b[0]) / 0.33) ** 2;
  return { lean: 0.075, hip: [0, hip], footN: n, footF: b, near: hand(n[0]), far: hand(b[0]), ...o };
};
/** A run by distance: a shorter time on the ground, the heel kicked up behind, both feet off it between steps, the elbows bent. */
const KICK: [number, number, number][] = [[0, -0.17, 0.05], [0.16, -0.235, 0.17], [0.36, -0.12, 0.25], [0.56, 0.05, 0.19], [0.76, 0.19, 0.1], [0.9, 0.18, 0.04], [1, 0.12, 0]];
export const run = (d: number, o: Pose = {}): Pose => {
  const S = 0.84, f = (p: number): XY => { const q = step(p); if (q < 0.345) return [0.12 - 0.29 * (q / 0.345), q > 0.2 ? 0.05 * ((q - 0.2) / 0.145) ** 2 : 0]; const r = (q - 0.345) / 0.655, k = Math.max(1, KICK.findIndex((a) => a[0] >= r)), [a, b] = [KICK[k - 1], KICK[k]], t = ez((r - a[0]) / (b[0] - a[0])); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
  const q = d / S, n = f(q), b = f(q + 0.5), hand = (p: number): XY => { const w = Math.cos((step(p) - 0.08) * 6.283); return [0.06 - 0.17 * w, 0.57 - 0.05 * w]; };
  return { lean: 0.17, hip: [0, 0.482 + 0.022 * Math.cos((step(q * 2) - 0.85) * 6.283)], footN: n, footF: b, near: hand(q), far: hand(q + 0.5), gripN: 0.9, gripF: 0.9, ...o };
};

let grain: CanvasPattern | null | undefined;
const grainOf = (x: CanvasRenderingContext2D) => {
  if (grain !== undefined) return grain;
  const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d')!; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1500; i++) { g.fillStyle = r() < 0.55 ? 'rgba(19,35,28,.05)' : 'rgba(244,236,205,.05)'; const w = 2 + r() * 9; g.fillRect(r() * 160, r() * 160, r() < 0.3 ? 1.2 : w, r() < 0.3 ? w : 1.1); }
  return (grain = x.createPattern(c, 'repeat'));
};
/** A flat cut shape with grain. */
export function cut(x: CanvasRenderingContext2D, pts: XY[], col: string, g = true) {
  x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fillStyle = col; x.fill(); if (g) { const p = grainOf(x); if (p) { x.fillStyle = p; x.fill(); } }
}

export type Held = { near: XY; far: XY; head: XY };
/** Draws him with his feet at (X, Y), h px tall, facing `face`. `reach`: screen points his hands go to instead of the pose's. */
export function actor(x: CanvasRenderingContext2D, X: number, Y: number, h: number, d: Dress, p0: Pose = {}, o: { face?: number; t?: number; near?: XY; far?: XY; shadow?: number | false; behind?: (at: Held) => void } = {}): Held {
  const p = { ...REST, ...p0 }, face = o.face ?? 1, br = Math.sin((o.t ?? 0) * 1.75) * 0.0035, [hu, hv] = p.hip, cs = Math.cos(p.lean), sn = Math.sin(p.lean);
  const S = ([u, v]: XY): XY => [X + u * h * face, Y - v * h], inv = ([a, b]: XY): XY => [(a - X) / (h * face), (Y - b) / h];
  // the trunk turns about the hips; the breath lifts the shoulders a hair
  const gt = d.girth ?? 0.88, T = (u0: number, v: number): XY => { const u = v < 0.84 ? u0 * gt : u0, dv = v - 0.5 + (v > 0.7 ? br : 0); return [hu + u * cs + dv * sn, hv - u * sn + dv * cs]; };
  const poly = (q: XY[], c: string) => cut(x, q.map(S), c);
  const quad = (a: XY, b: XY, wa: number, wb: number, c: string) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L / 2, ny = (b[0] - a[0]) / L / 2; poly([[a[0] + nx * wa, a[1] + ny * wa], [b[0] + nx * wb, b[1] + ny * wb], [b[0] - nx * wb, b[1] - ny * wb], [a[0] - nx * wa, a[1] - ny * wa]], c); };
  const dot = (c: XY, r: number, col: string) => poly(Array.from({ length: 12 }, (_, i): XY => [c[0] + Math.cos(i / 12 * 6.283) * r, c[1] + Math.sin(i / 12 * 6.283) * r]), col);
  /** the middle joint of a two-bone limb from a to b; side +1 bends one way, -1 the other */
  const ik = (a: XY, b: XY, l1: number, l2: number, side: number): [XY, XY] => { let dx = b[0] - a[0], dy = b[1] - a[1], D = Math.hypot(dx, dy) || 1e-4; const m = (l1 + l2) * 0.998; if (D > m) { dx *= m / D; dy *= m / D; D = m; } const c = (l1 * l1 - l2 * l2 + D * D) / (2 * D), k = Math.sqrt(Math.max(0, l1 * l1 - c * c)) * side; return [[a[0] + dx / D * c - dy / D * k, a[1] + dy / D * c + dx / D * k], [a[0] + dx, a[1] + dy]]; };
  const shoe = d.shoe ?? '#13231C', skin2 = dark(d.skin, 0.28), coat2 = dark(d.coat, 0.3), legs2 = dark(d.legs, 0.34), hem = d.hem ?? 0.44, sl = d.sleeve ?? 1;

  // the light comes from the left in every room, so the shadow lies to the right whichever way he faces: along the ground from both planted feet: two legs, one trunk, a head (after the grey guide: SOURCES.md)
  if (o.shadow !== false) { const w = (o.shadow ?? 0.62) * -(o.face ?? 1), G = (f: XY, k: number, t: number): XY => [f[0] + 0.02 - k * w * (f[1] > 0.02 ? 0.96 : 1), k * 0.105 + t], fa = p.footF, fb = p.footN; x.save(); x.globalAlpha = 0.44; x.beginPath(); for (const q of [[G(fa, 0, -0.012), G(fa, 0, 0.014), G(fa, 0.5, 0.012), G(fa, 0.5, -0.02)], [G(fb, 0, -0.014), G(fb, 0, 0.012), G(fb, 0.5, 0.03), G(fb, 0.5, -0.002)], [G(fb, 0.47, -0.012), G(fa, 0.46, 0.024), G(fa, 0.86, 0.02), G(fb, 0.9, -0.008)], [G(fb, 0.86, -0.004), G(fa, 0.86, 0.014), G(fa, 1.08, 0.012), G(fb, 1.08, -0.004)]] as XY[][]) q.map(S).forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.fillStyle = '#13231C'; x.fill('nonzero'); x.globalAlpha = 0.8; for (const f of [fa, fb]) if (f[1] < 0.012) cut(x, ([[f[0] - 0.052, 0.006], [f[0] + 0.1, 0.006], [f[0] + 0.088, -0.015], [f[0] - 0.078, -0.013]] as XY[]).map(S), '#13231C', false); x.restore(); }

  const leg = (hip: XY, foot: XY, far: boolean) => {
    const an: XY = [foot[0], foot[1] + 0.045], [kn, end] = ik(hip, an, 0.232, 0.232, 1), c = far ? legs2 : d.legs, toe = foot[1] > 0.03 ? -0.5 * foot[1] : 0;
    if (d.shorts) { const sk = far ? skin2 : d.skin; quad(hip, kn, 0.07, 0.054, sk); dot(kn, 0.027, sk); quad(kn, end, 0.053, 0.036, sk); quad([end[0], end[1] + 0.004], [end[0] - 0.002, end[1] - 0.024], 0.036, 0.04, sk); quad(hip, [hip[0] + (kn[0] - hip[0]) * 0.86, hip[1] + (kn[1] - hip[1]) * 0.86], 0.084, 0.082, c); if (!far) quad([hip[0] - 0.028, hip[1]], [hip[0] - 0.026 + (kn[0] - hip[0]) * 0.86, hip[1] + (kn[1] - hip[1]) * 0.86], 0.03, 0.028, legs2); }
    else { quad(hip, kn, 0.106, 0.076, c); dot(kn, 0.0375, c); quad(kn, [end[0], end[1] - 0.012], 0.076, 0.056, c); if (!far) { quad([hip[0] - 0.034, hip[1]], [kn[0] - 0.025, kn[1]], 0.042, 0.032, legs2); quad([kn[0] - 0.025, kn[1] + 0.004], [end[0] - 0.018, end[1] - 0.01], 0.032, 0.022, legs2); poly([[kn[0] - 0.03, kn[1] + 0.012], [kn[0] + 0.026, kn[1] - 0.004], [kn[0] - 0.012, kn[1] - 0.014]], legs2); } quad([end[0] - 0.033, end[1] - 0.004], [end[0] + 0.034, end[1] - 0.006], 0.012, 0.012, far ? dark('#24352D', 0.2) : legs2); }
    poly([[end[0] - 0.032, end[1] - 0.01], [end[0] + 0.022, end[1] - 0.008], [end[0] + 0.05, end[1] - 0.022 + toe], [end[0] + 0.088, end[1] - 0.031 + toe], [end[0] + 0.092, end[1] - 0.045 + toe], [end[0] - 0.036, end[1] - 0.045]], far ? dark('#24352D', 0.1) : shoe); quad([end[0] - 0.035, end[1] - 0.0425], [end[0] + 0.094, end[1] - 0.0425 + toe], 0.007, 0.007, far ? '#4A3B22' : '#7A5E28');
  };
  /** a hand at the end of a forearm: open (0) or closed round something (1); four fingers, a thumb, a knuckle line */
  const hand = (el: XY, w: XY, g: number, far: boolean) => {
    const L = Math.hypot(w[0] - el[0], w[1] - el[1]) || 1, ax = (w[0] - el[0]) / L, ay = (w[1] - el[1]) / L, c = far ? skin2 : d.skin, H = (a: number, b: number): XY => [w[0] + ax * a - ay * b, w[1] + ay * a + ax * b], up = 1;
    if (g > 0.6) { poly([H(-0.008, -0.019), H(0.012, -0.024), H(0.036, -0.02), H(0.043, 0), H(0.038, 0.019), H(0.012, 0.023), H(-0.008, 0.018)], c); poly([H(0.004, 0.02 * up), H(0.018, 0.031 * up), H(0.036, 0.022 * up), H(0.03, 0.006 * up), H(0.01, 0.008 * up)], far ? dark(d.skin, 0.4) : dark(d.skin, 0.14)); for (const b of [-0.01, 0.001]) quad(H(0.028, b), H(0.043, b), 0.003, 0.003, skin2); }
    else { poly([H(-0.008, -0.018), H(0.02, -0.021), H(0.026, 0.019), H(-0.008, 0.018)], c); for (let i = 0; i < 4; i++) { const b = -0.0155 + i * 0.0105, l = [0.052, 0.061, 0.063, 0.055][i] - g * 0.02; quad(H(0.016, b), H(l, b * (1.05 - g * 0.3) - g * 0.012), 0.0098, 0.0075, i % 2 && !far ? dark(d.skin, 0.1) : c); } quad(H(0.002, 0.015), H(0.028, 0.036 - g * 0.012), 0.013, 0.009, c); }
  };
  const arm = (sh: XY, to: XY, g: number, far: boolean) => {
    const [el, w] = ik(sh, to, 0.158, 0.146, -1), c = far ? coat2 : d.coat;
    if (sl < 0.6) { dot(el, 0.021, far ? skin2 : d.skin); quad(sh, el, 0.05, 0.042, far ? skin2 : d.skin); quad(el, w, 0.042, 0.03, far ? skin2 : d.skin); quad(sh, [sh[0] + (el[0] - sh[0]) * 0.72, sh[1] + (el[1] - sh[1]) * 0.72], 0.068, 0.072, c); if (!far) quad([sh[0] - 0.02, sh[1] - 0.02], [sh[0] - 0.02 + (el[0] - sh[0]) * 0.7, sh[1] + (el[1] - sh[1]) * 0.72], 0.022, 0.024, coat2); }
    else { quad(sh, el, 0.07, 0.056, c); dot(el, 0.028, c); quad(el, [el[0] + (w[0] - el[0]) * 0.94, el[1] + (w[1] - el[1]) * 0.94], 0.056, 0.044, c); if (!far) { quad([sh[0] - 0.018, sh[1] - 0.02], [el[0] - 0.014, el[1]], 0.022, 0.02, coat2); quad([el[0], el[1] - 0.014], [w[0], w[1] - 0.009], 0.02, 0.014, coat2); } }
    dot(sh, 0.034, c); hand(el, w, g, far); return w;
  };

  const shN = T(-0.012, 0.785), shF = T(0.045, 0.79), hipN: XY = [hu - 0.022, hv], hipF: XY = [hu + 0.028, hv];
  leg(hipF, p.footF, true);
  const hF = arm(shF, o.far ? inv(o.far) : p.far, p.gripF, true);
  leg(hipN, p.footN, false);
  if (!d.shorts && hem > 0.3) quad([hu - 0.03, hv + 0.005], [hu + 0.04, hv + 0.005], 0.07, 0.07, d.legs);
  // the trunk: front, then the shaded back, cut as one straight-edged shape each
  const E = (u: number, v: number): XY => (v >= 0.5 ? T(u, v) : [hu + u, hv + v - 0.5]), long = hem < 0.35;
  poly([T(-0.03, 0.848), T(0.036, 0.848), T(0.083, 0.806), T(0.1, 0.7), T(0.082, 0.575), E(long ? 0.105 : 0.093, hem), E(long ? -0.1 : -0.082, hem + 0.004), T(-0.07, 0.575), T(-0.09, 0.71), T(-0.076, 0.808)], d.coat);
  poly([T(-0.03, 0.848), T(-0.004, 0.846), T(-0.03, 0.78), T(-0.045, 0.66), T(-0.03, 0.56), E(-0.026, hem + 0.002), E(long ? -0.1 : -0.082, hem + 0.004), T(-0.07, 0.575), T(-0.09, 0.71), T(-0.076, 0.808)], coat2);
  if (d.sari) { poly([T(-0.05, 0.838), T(0.02, 0.846), T(0.1, 0.66), E(0.112, 0.3), E(0.02, 0.28), T(0.03, 0.6)], d.sari); }
  if (d.apron) { poly([T(0.03, 0.74), T(0.096, 0.73), T(0.086, 0.575), E(0.1, 0.33), E(-0.01, 0.325), T(0.0, 0.58)], d.apron); }
  if (d.tie) poly([T(0.056, 0.838), T(0.07, 0.832), T(0.094, 0.69), T(0.083, 0.665), T(0.07, 0.7)], d.tie);
  if (d.belt) { quad(T(-0.074, 0.555), T(0.086, 0.555), 0.026, 0.026, d.belt); quad(T(0.05, 0.555), T(0.07, 0.555), 0.03, 0.03, '#A9853F'); }
  if (d.buttons) for (const v of [0.77, 0.71, 0.65, 0.6]) dot(T(0.078 - Math.abs(v - 0.7) * 0.05, v), 0.0055, d.buttons);
  if (d.bag) { quad(T(-0.03, 0.835), T(0.09, 0.56), 0.012, 0.012, dark(d.bag)); poly([E(-0.12, 0.56), E(-0.01, 0.57), E(0.0, 0.44), E(-0.125, 0.43)], d.bag); poly([E(-0.12, 0.56), E(-0.01, 0.57), E(-0.05, 0.51)], dark(d.bag)); }

  // the head, turned with the trunk and by its own nod: skull, face, ear, brow, eye, nose, moustache, collar
  const hd = p.lean * 0.45 + p.head, hc = Math.cos(hd), hs = Math.sin(hd), nk = T(0.012, 0.845), K = (u: number, v: number): XY => [nk[0] + u * hc + v * hs, nk[1] - u * hs + v * hc];
  quad(K(0.002, -0.015), K(0.01, 0.04), 0.052, 0.05, skin2);
  poly([K(-0.044, 0.05), K(-0.05, 0.085), K(-0.036, 0.122), K(0.002, 0.137), K(0.038, 0.128), K(0.051, 0.1), K(0.05, 0.088), K(0.0655, 0.066), K(0.0605, 0.059), K(0.052, 0.058), K(0.054, 0.046), K(0.05, 0.04), K(0.05, 0.026), K(0.036, 0.013), K(0.008, 0.018), K(-0.02, 0.034)], d.skin);
  poly([K(-0.044, 0.05), K(-0.02, 0.034), K(0.008, 0.018), K(0.036, 0.013), K(0.03, 0.024), K(0.006, 0.034), K(-0.006, 0.055), K(-0.01, 0.08)], skin2);
  if (!d.bald) poly([K(-0.052, 0.05), K(-0.056, 0.09), K(-0.04, 0.128), K(0.002, 0.144), K(0.042, 0.133), K(0.045, 0.115), K(0.014, 0.115), K(-0.004, 0.1), K(-0.008, 0.075), K(-0.026, 0.045)], d.hair ?? '#16302B');
  poly([K(-0.014, 0.084), K(-0.004, 0.088), K(0.001, 0.074), K(-0.005, 0.058), K(-0.014, 0.062)], dark(d.skin, 0.16));
  quad(K(0.026, 0.098), K(0.047, 0.095), 0.007, 0.005, '#13231C'); dot(K(0.0385, 0.082), 0.0052, '#13231C'); quad(K(0.036, 0.04), K(0.052, 0.042), 0.0045, 0.003, dark(d.skin, 0.6));
  if (d.specs) { const r = 0.013; x.strokeStyle = '#13231C'; x.lineWidth = 0.004 * h; const [a, b] = S(K(0.037, 0.082)); x.beginPath(); x.arc(a, b, r * h, 0, 7); x.stroke(); quad(K(-0.006, 0.084), K(0.025, 0.083), 0.004, 0.004, '#13231C'); }
  if (d.tash) poly([K(0.028, 0.05), K(0.053, 0.059), K(0.063, 0.052), K(0.052, 0.046), K(0.034, 0.042)], d.tashCol ?? '#16302B');
  poly([T(-0.036, 0.838), T(-0.024, 0.866), T(0.03, 0.858), T(0.052, 0.836), T(0.04, 0.826), T(-0.004, 0.832)], dark(d.coat, 0.12)); if (d.epaulette) { quad(T(-0.03, 0.822), T(0.026, 0.814), 0.022, 0.026, d.epaulette); dot(T(-0.018, 0.82), 0.006, '#A9853F'); }
  if (d.stand) { quad(T(-0.03, 0.85), T(0.05, 0.836), 0.03, 0.026, d.stand); dot(T(0.034, 0.838), 0.006, '#A9853F'); }
  if (d.placket) { poly([T(0.03, 0.85), T(0.052, 0.838), T(0.088, 0.72), T(0.078, 0.7), T(0.068, 0.72)], dark(d.coat, 0.2)); poly([T(0.044, 0.842), T(0.054, 0.836), T(0.07, 0.79), T(0.06, 0.788)], skin2); for (const v of [0.775, 0.745, 0.715]) dot(T(0.076 + (0.775 - v) * 0.1, v), 0.0045, dark(d.coat, 0.6)); }
  const hat = d.hatCol ?? '#13231C';
  if (d.hat === 'peaked') { poly([K(-0.056, 0.106), K(-0.062, 0.144), K(-0.02, 0.17), K(0.052, 0.166), K(0.07, 0.146), K(0.05, 0.118)], hat); poly([K(-0.056, 0.106), K(-0.058, 0.122), K(0.054, 0.133), K(0.052, 0.116)], dark(hat, 0.45)); poly([K(0.028, 0.114), K(0.054, 0.12), K(0.088, 0.1), K(0.078, 0.095), K(0.05, 0.106)], '#13231C'); dot(K(0.036, 0.142), 0.009, '#A9853F'); }
  if (d.hat === 'felt') { poly([K(-0.05, 0.112), K(-0.046, 0.165), K(-0.01, 0.176), K(0.01, 0.168), K(0.04, 0.172), K(0.05, 0.116)], hat); quad(K(-0.05, 0.12), K(0.05, 0.123), 0.017, 0.017, '#7B1F24'); poly([K(-0.09, 0.106), K(-0.05, 0.116), K(0.05, 0.117), K(0.096, 0.1), K(0.05, 0.103), K(-0.04, 0.1)], dark(hat, 0.2)); }
  if (d.hat === 'cap') poly([K(-0.054, 0.1), K(-0.05, 0.148), K(0.03, 0.158), K(0.052, 0.124), K(0.0, 0.116)], hat);
  // a merchant's round cap, set back so that the short hair shows under it all round
  if (d.hat === 'round') { poly([K(-0.057, 0.116), K(-0.05, 0.15), K(-0.02, 0.172), K(0.016, 0.17), K(0.038, 0.15), K(0.043, 0.128)], hat); poly([K(-0.057, 0.116), K(-0.053, 0.134), K(0.042, 0.138), K(0.043, 0.128)], dark(hat, 0.3)); }
  if (d.hat === 'topi') poly([K(-0.052, 0.104), K(-0.048, 0.168), K(0.04, 0.17), K(0.048, 0.118)], hat);
  const held: Held = { near: [0, 0], far: S(hF), head: S(K(0, 0.07)) };
  if (o.behind) { o.behind(held); if (p.gripF > 0.6) quad([hF[0] - 0.006, hF[1] - 0.012], [hF[0] + 0.022, hF[1] + 0.012], 0.017, 0.012, dark(d.skin, 0.12)); } // (his thumb comes round the front of what he holds)
  held.near = S(arm(shN, o.near ? inv(o.near) : p.near, p.gripN, false));
  return held;
}
/** Eases for flat paper things: quick off the mark, a small overshoot, still. `k`: 0..1 of the move. */
export const ease = (k: number) => { const t = Math.max(0, Math.min(1, k)); return t * t * (3 - 2 * t); };
export const land = (k: number) => { const t = Math.max(0, Math.min(1, k)); return t >= 1 ? 1 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2; };
/** Where `now` is between two moments (ms after `t0` s), 0..1. */
export const part = (now: number, t0: number | undefined, a: number, b: number) => (t0 === undefined ? 0 : Math.max(0, Math.min(1, ((now - t0) * 1000 - a) / (b - a))));
/** Lettering on a painted board, fitted to its width. */
export function letter(x: CanvasRenderingContext2D, s: string, X: number, Y: number, size: number, col: string, max = 1e9, font = "Rozha, 'Rozha Fallback', serif", align: CanvasTextAlign = 'center') {
  x.font = `400 ${size}px ${font}`; const w = x.measureText(s).width; if (w > max) x.font = `400 ${size * max / w}px ${font}`; x.fillStyle = col; x.textAlign = align; x.textBaseline = 'middle'; x.fillText(s, X, Y);
}
