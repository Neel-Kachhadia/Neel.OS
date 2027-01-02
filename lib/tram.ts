// The first screen's tram, drawn once in code for both the baked still (mockups/dalal.html, through window.RINGLIB) and the live scene
// (components/IntroLife): its front and its street side as quads of the painting (TL, TR, BR, BL; the side runs from its far end to the
// near one), so it sits in the street's own perspective. Flat inks, two tones a face, the light coming from the street's end.
// A Bombay double-decker as it ran in 1952 (SOURCES.md, no. 1: Photo Division, 14 February 1952): rounded ends, white half shutters on
// both decks, one white band, BEST on the side, the driver standing at an open front platform, the route number at the front.
type P2 = number[]; type Quad = P2[];
const at = (q: Quad, u: number, v: number): P2 => { const l = (a: P2, b: P2, t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; return l(l(q[0], q[1], u), l(q[3], q[2], u), v); };
const poly = (x: CanvasRenderingContext2D, pts: P2[], c: string) => { x.fillStyle = c; x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath(); x.fill(); };
const T = { ox: '#7B1F24', oxLit: '#8E2B2C', oxDk: '#4F171B', oxDeep: '#331115', lit: '#E2CD8E', litDk: '#C2A661', brass: '#A9853F', rim: '#E9D6A0', ink: '#13231C', deep: '#0D1914', paper: '#D5DFCE', shut: '#C9D3C4', khaki: '#8C7A4E', khakiDk: '#5F5436', skin: '#6B4630' };

/** o.look: the conductor's head, 0 along the tram to 1 toward us. */
export function tramCar(x: CanvasRenderingContext2D, front: Quad, side: Quad, pole: [P2, P2], o: { look?: number; font?: string; board?: string; no?: string } = {}) {
  // the front is rounded: its two outer fifths turn away, drawn darker and a little shorter
  const F = (u: number, v: number) => at(front, u, v), S = (u: number, v: number) => at(side, u, v);
  const f = (pts: P2[], c: string) => poly(x, pts.map(([u, v]) => F(u, v)), c), s = (pts: P2[], c: string) => poly(x, pts.map(([u, v]) => S(u, v)), c);
  const rect = (d: typeof f, u0: number, v0: number, u1: number, v1: number, c: string) => d([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], c);
  const w = Math.hypot(front[1][0] - front[0][0], front[1][1] - front[0][1]), G = 1.085; // the ground, in the body's heights
  const sign = (d: typeof F, t: string, u: number, v: number, h: number, c: string, disp = false) => { const c0 = d(u - 0.08, v), c1 = d(u + 0.08, v), m = d(u, v), su = Math.hypot(c1[0] - c0[0], c1[1] - c0[1]); x.save(); x.transform((c1[0] - c0[0]) / su, (c1[1] - c0[1]) / su, 0, 1, m[0], m[1]); if (d === S) x.scale(0.5, 1); x.fillStyle = c; x.font = `${disp ? 400 : 600} ${h}px ${disp ? "Rozha, 'Rozha Fallback', 'Rozha One', serif" : o.font ?? "Mukta, 'Mukta Fallback', sans-serif"}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 0, h * 0.06); x.restore(); };
  x.save(); x.lineJoin = 'round';
  // its shadow on the street, toward us and away from the light
  poly(x, [S(0, G), F(0, G), F(1, G), [F(1, G)[0] + w * 0.8, F(1, G)[1] + w * 0.24], [F(0, G)[0] + w * 0.62, F(0, G)[1] + w * 0.3]], 'rgba(13,28,28,.55)');
  // truck and wheels
  s([[0.1, 0.96], [0.84, 0.96], [0.82, G - 0.02], [0.12, G - 0.02]], T.ink);
  for (const u of [0.2, 0.34, 0.62, 0.76]) { const c = S(u, 1.03), r = Math.abs(S(u, G)[1] - S(u, 0.975)[1]) / 2; x.fillStyle = T.deep; x.beginPath(); x.ellipse(c[0], c[1], r * 0.5, r, 0, 0, 7); x.fill(); x.strokeStyle = T.brass; x.lineWidth = Math.max(0.8, w * 0.007); x.stroke(); }
  // the side: two decks of windows, white shutters half down, people inside, the white band, the advertisement strip between the decks
  rect(s, 0, 0, 1, 1, T.oxDk);
  const row = (v0: number, v1: number, u1: number, n: number, seed: number) => { const du = u1 / n; for (let i = 0; i < n; i++) { const a = i * du + du * 0.12, b = (i + 1) * du - du * 0.08; rect(s, a, v0, b, v1, (i + seed) % 4 === 2 ? T.litDk : T.lit); rect(s, a, v0, b, v0 + (v1 - v0) * 0.36, T.shut);
    if ((i * 7 + seed) % 3 !== 1) { const m = (a + b) / 2, h = S(m, v0 + (v1 - v0) * 0.66), r = Math.abs(S(b, v0)[0] - S(a, v0)[0]) * 0.26; x.fillStyle = T.oxDeep; x.beginPath(); x.ellipse(h[0], h[1], r, r * 1.3, 0, 0, 7); x.fill(); s([[a + du * 0.12, v1], [m, v0 + (v1 - v0) * 0.74], [b - du * 0.12, v1]], T.oxDeep); } } };
  row(0.09, 0.25, 0.98, 9, 1); rect(s, 0, 0.27, 1, 0.3, T.ox); rect(s, 0.06, 0.315, 0.93, 0.4, T.ink); sign(S, 'EVENING EDITION', 0.55, 0.358, w * 0.1, T.rim, true);
  row(0.46, 0.63, 0.8, 7, 2); rect(s, 0, 0.665, 0.8, 0.69, T.paper); rect(s, 0, 0.71, 0.8, 0.95, T.ox); sign(S, 'BEST', 0.42, 0.83, w * 0.15, T.rim, true);
  // the open platform at the near end, and the conductor on it, one hand on the brass rail
  rect(s, 0.81, 0.44, 1, 0.975, T.oxDeep); rect(s, 0.825, 0.47, 0.88, 0.72, T.litDk);
  { const foot = S(0.9, 0.975), hd = S(0.9, 0.545), X = foot[0], Y = foot[1], k = foot[1] - hd[1], L = (a: P2[], c: string) => poly(x, a.map(([u, v]) => [X + u * k, Y - v * k]), c), look = o.look ?? 0;
    L([[-0.11, 0], [-0.02, 0], [-0.005, 0.46], [-0.12, 0.46]], T.khakiDk); L([[0.03, 0], [0.12, 0], [0.12, 0.46], [-0.005, 0.46]], '#4C4329');
    L([[-0.13, 0.42], [0.13, 0.42], [0.155, 0.74], [0.06, 0.82], [-0.07, 0.82], [-0.155, 0.74]], T.khaki); L([[-0.13, 0.42], [-0.075, 0.42], [-0.09, 0.8], [-0.155, 0.74]], T.rim);
    L([[-0.12, 0.5], [0.11, 0.76], [0.11, 0.79], [-0.12, 0.535]], T.oxDk); L([[-0.2, 0.36], [-0.09, 0.36], [-0.09, 0.5], [-0.2, 0.5]], T.oxDk); // strap and ticket bag
    L([[0.1, 0.78], [0.14, 0.7], [0.29, 0.84], [0.262, 0.885]], T.khaki); x.fillStyle = T.skin; x.beginPath(); x.arc(X + 0.285 * k, Y - 0.88 * k, 0.034 * k, 0, 7); x.fill();
    L([[-0.03, 0.8], [0.03, 0.8], [0.03, 0.86], [-0.03, 0.86]], T.skin); x.beginPath(); x.ellipse(X + (look - 0.5) * 0.03 * k, Y - 0.91 * k, 0.062 * k, 0.078 * k, 0, 0, 7); x.fill();
    L([[-0.075, 0.945], [0.075, 0.945], [0.07, 1.01], [-0.07, 1.01]], T.ink); const pk = (look - 0.35) * 0.16; L([[pk - 0.05, 0.93], [pk + 0.06, 0.93], [pk + 0.05, 0.955], [pk - 0.05, 0.955]], T.ink); }
  { const a = S(0.985, 0.44), b = S(0.985, 0.98); x.strokeStyle = T.rim; x.lineWidth = Math.max(1, w * 0.018); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
  rect(s, 0.8, 0.975, 1.0, 1.03, T.ink); // the step
  // the front, rounded: outer fifths darker. Upper deck
  rect(f, 0, 0, 1, 1, T.ox); f([[0, 0], [0.16, 0], [0.16, 0.44], [0, 0.44]], T.oxLit); f([[0.84, 0], [1, 0], [1, 0.44], [0.84, 0.44]], T.oxDk);
  rect(f, 0, 0.06, 1, 0.27, T.oxDk);
  [[0.035, 0.15], [0.19, 0.48], [0.52, 0.81], [0.85, 0.965]].forEach(([a, b], i) => { rect(f, a, 0.08, b, 0.255, i % 3 ? T.lit : T.litDk); rect(f, a, 0.08, b, 0.145, T.shut); });
  { const h = F(0.68, 0.2), r = w * 0.04; x.fillStyle = T.oxDeep; x.beginPath(); x.ellipse(h[0], h[1], r, r * 1.3, 0, 0, 7); x.fill(); f([[0.61, 0.255], [0.65, 0.218], [0.71, 0.218], [0.75, 0.255]], T.oxDeep); }
  // the destination between the decks
  rect(f, 0.14, 0.305, 0.86, 0.42, T.ink); sign(F, o.board ?? 'MUSEUM', 0.5, 0.363, w * 0.135, T.paper);
  // the open platform below: dark, posts, the driver standing at his brake handle
  rect(f, 0.03, 0.455, 0.97, 0.7, T.oxDeep); rect(f, 0.3, 0.47, 0.7, 0.7, T.litDk);
  { const c = F(0.5, 0.53), k = w * 0.62, L = (a: P2[], col: string) => poly(x, a.map(([u, v]) => [c[0] + u * k, c[1] + v * k]), col); x.save(); x.beginPath(); [F(0.03, 0.44), F(0.97, 0.44), F(0.97, 0.7), F(0.03, 0.7)].forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.clip();
    L([[-0.2, 0.6], [-0.19, 0.16], [-0.07, 0.08], [0.07, 0.08], [0.19, 0.16], [0.2, 0.6]], T.khaki); L([[0.03, 0.08], [0.07, 0.08], [0.19, 0.16], [0.2, 0.6], [0.04, 0.6]], T.khakiDk); x.fillStyle = T.skin; x.beginPath(); x.ellipse(c[0], c[1] - 0.0 * k, 0.07 * k, 0.09 * k, 0, 0, 7); x.fill(); L([[-0.09, -0.03], [0.09, -0.03], [0.085, -0.1], [-0.085, -0.1]], T.ink); L([[-0.075, -0.03], [0.075, -0.03], [0.06, 0], [-0.06, 0]], T.deep); x.restore(); }
  [0.03, 0.27, 0.73, 0.97].forEach((u) => rect(f, u - 0.012, 0.44, u + 0.012, 0.7, T.ox));
  // the dash: the white band's line, headlamp, route number, bumper
  rect(f, 0, 0.695, 1, 0.72, T.paper); f([[0, 0.72], [0.16, 0.72], [0.16, 0.95], [0, 0.95]], T.oxLit); f([[0.84, 0.72], [1, 0.72], [1, 0.95], [0.84, 0.95]], T.oxDk);
  { const c = F(0.5, 0.835), r = w * 0.08; x.fillStyle = T.brass; x.beginPath(); x.arc(c[0], c[1], r * 1.28, 0, 7); x.fill(); x.fillStyle = '#F2E6B8'; x.beginPath(); x.arc(c[0], c[1], r, 0, 7); x.fill(); }
  rect(f, 0.19, 0.755, 0.36, 0.9, T.paper); sign(F, o.no ?? '6', 0.275, 0.828, w * 0.16, T.ink);
  rect(f, -0.03, 0.95, 1.03, 0.995, T.ink); f([[0.1, 0.995], [0.9, 0.995], [0.84, G], [0.16, G]], T.deep);
  poly(x, [F(0, 0.02), F(0.02, 0.02), F(0.02, 0.95), F(0, 0.95)], T.rim);
  // the roof: a shallow curve over both faces, its edge catching the last light
  const roof: P2[] = [S(0, 0.055), S(0, -0.012), F(0, -0.028), F(0.14, -0.05), F(0.5, -0.06), F(0.86, -0.05), F(1.03, -0.015), F(1.03, 0.055), F(-0.02, 0.06)];
  poly(x, roof, T.oxDeep); x.strokeStyle = T.rim; x.lineWidth = Math.max(1, w * 0.012); x.beginPath(); roof.slice(1, 7).forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.stroke();
  // the trolley pole, up to its wire
  x.strokeStyle = T.ink; x.lineWidth = Math.max(1.2, w * 0.016); x.beginPath(); x.moveTo(pole[0][0], pole[0][1]); x.lineTo(pole[1][0], pole[1][1]); x.stroke();
  x.restore();
}

/** Its roll as the page opens: 0.3 s to 1.5 s, slowing to its stop like a tram on a hand brake; 1 = at rest. */
export const rolled = (t: number) => { const p = Math.max(0, Math.min(1, (t - 0.3) / 1.2)); return 1 - (1 - p) ** 3; };
