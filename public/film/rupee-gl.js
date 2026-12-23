// "The Runaway Rupee": the picture. One real camera in one 3D world drawn as ink: flat inks in two values, brush lines found from depth
// and form, dots only where light turns to shadow. Runs in a worker (so the site loading behind it can't make it stutter) or on the page.
// Everything is a function of the film's own time: the coin's and the camera's paths are worked out once (240 steps a second) and looked
// up after that, so it is the same at 144, 60 or 30 frames a second and any moment can be shot on its own. Centimetres and seconds.
// Player: rupee.js. The places after the counter: rupee-shots.js, fetched while the counter plays. Plan: PROGRESS.md.
(function (root) {
  'use strict';
  const PI = Math.PI, TAU = PI * 2, { sin, cos, abs, min, max, sqrt, hypot, floor, atan2, exp } = Math;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t, inv = (a, b, v) => clamp((v - a) / (b - a));
  const ease = (a, b, v) => { const t = inv(a, b, v); return t * t * (3 - 2 * t); }, hash = (i, k = 1) => { const x = sin(i * 127.1 + k * 311.7) * 43758.5453; return x - floor(x); };
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = (a) => hypot(a[0], a[1], a[2]), unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const mixv = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  /** A path through moments: keys([[time, a, b...], ...]) gives t => [a, b...], smooth through every one, at rest at the ends. */
  const keys = (K) => { const n = K.length, m = K[0].length - 1, tan = K.map((k, i) => K[0].slice(1).map((_, j) => (i && i < n - 1 ? (K[i + 1][j + 1] - K[i - 1][j + 1]) / (K[i + 1][0] - K[i - 1][0]) : 0)));
    return (t) => { if (t <= K[0][0]) return K[0].slice(1); if (t >= K[n - 1][0]) return K[n - 1].slice(1); let i = 0; while (K[i + 1][0] < t) i++; const d = K[i + 1][0] - K[i][0], u = (t - K[i][0]) / d, a = u * u * u, b = u * u, o = []; for (let j = 0; j < m; j++) o.push((2 * a - 3 * b + 1) * K[i][j + 1] + (a - 2 * b + u) * d * tan[i][j] + (3 * b - 2 * a) * K[i + 1][j + 1] + (a - b) * d * tan[i + 1][j]); return o; }; };
  /** Straight lines between moments, for steady speeds. */
  const steps = (K) => (t) => { if (t <= K[0][0]) return K[0].slice(1); for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixv(K[i - 1].slice(1), K[i].slice(1), inv(K[i - 1][0], K[i][0], t)); return K[K.length - 1].slice(1); };
  // ---------- matrices (column major) ----------
  const I4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  const mul = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  const T = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1], S = (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1];
  const RX = (a) => { const c = cos(a), s = sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; }, RY = (a) => { const c = cos(a), s = sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; }, RZ = (a) => { const c = cos(a), s = sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; };
  const M = (...m) => m.reduce(mul), at = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]], dir = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2], m[1] * p[0] + m[5] * p[1] + m[9] * p[2], m[2] * p[0] + m[6] * p[1] + m[10] * p[2]];
  const persp = (f, a, n, r) => { const t = 1 / Math.tan(f / 2); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]; };
  const ortho = (s, n, f) => [1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1];
  const look = (e, c, roll = 0) => { const z = unit(sub(e, c)), u0 = abs(z[1]) > 0.999 ? [0, 0, -1] : [0, 1, 0], x0 = unit(cross(u0, z)), y0 = cross(z, x0), x = add(x0.map((v) => v * cos(roll)), y0, sin(roll)), y = cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]; };
  // ---------- inks (scripts/film_kit.py) ----------
  const INKS = { INK: '#13231C', DEEP: '#16353A', TEAL: '#1F4B55', SKY: '#3E7A80', GREEN: '#175C39', OX: '#7B1F24', BRASS: '#A9853F', LIT: '#D9C48B', LAMP: '#F4DFA0', DUSK: '#B56A40', CEL: '#C3D1BC', PAPER: '#D5DFCE',
    STONE: '#D0AE6C', UMBER: '#7F6536', TILE: '#7C3A33', TILE2: '#64302E', BAND: '#C98A55', SKIN: '#96603C', SKIN2: '#5B3526', MID: '#2C5F67', LEAF: '#2F6B4F', BLACK: '#0B1613' };
  const NAMES = Object.keys(INKS), Mt = Object.fromEntries(NAMES.map((n, i) => [n, i])), rgb = (h) => { h = INKS[h] || h; return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); };
  // a colour in shadow becomes another ink, never the same one made darker (ink-style)
  const SHADE = { INK: 'INK', DEEP: 'INK', TEAL: 'DEEP', SKY: 'TEAL', GREEN: 'INK', OX: 'TILE2', BRASS: 'UMBER', LIT: 'BRASS', LAMP: 'STONE', DUSK: 'TILE', CEL: 'SKY', PAPER: 'SKY', STONE: 'UMBER', UMBER: 'INK', TILE: 'TILE2', TILE2: 'INK', BAND: 'DUSK', SKIN: 'SKIN2', SKIN2: 'INK', MID: 'DEEP', LEAF: 'GREEN', BLACK: 'BLACK' };
  /** The inks of a place: which ink each colour is in the light and in the shadow there. */
  const grade = (lit = {}, shade = {}) => ({ lit: NAMES.flatMap((n) => rgb(lit[n] || n)), sh: NAMES.flatMap((n) => rgb(shade[n] || SHADE[lit[n] || n] || SHADE[n])) });
  const gradeMix = (a, b, t) => ({ lit: mixv(a.lit, b.lit, t), sh: mixv(a.sh, b.sh, t) });

  // ---------- shapes: x y z, normal, u v, ink ----------
  class Geo {
    constructor() { this.v = []; this.i = []; this.m = I4; this.stack = []; }
    push(m) { this.stack.push(this.m); this.m = mul(this.m, m); return this; } pop() { this.m = this.stack.pop(); return this; }
    vert(p, n, uv, k) { const q = at(this.m, p), o = unit(dir(this.m, n)); this.v.push(q[0], q[1], q[2], o[0], o[1], o[2], uv[0], uv[1], Mt[k] ?? 0); return this.v.length / 9 - 1; }
    quad(a, b, c, d, k, uv = [[0, 1], [1, 1], [1, 0], [0, 0]]) { const n = cross(sub(b, a), sub(d, a)), i = [a, b, c, d].map((p, j) => this.vert(p, n, uv[j], k)); this.i.push(i[0], i[1], i[2], i[0], i[2], i[3]); return this; }
    box(x0, y0, z0, x1, y1, z1, k, top = k) {
      const u = (w, h) => [[0, 0], [w, 0], [w, h], [0, h]], X = (x1 - x0) / 100, Y = (y1 - y0) / 100, Z = (z1 - z0) / 100;
      this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], k, u(X, Y)); this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], k, u(X, Y));
      this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], k, u(Z, Y)); this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], k, u(Z, Y));
      this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], top, u(X, Z)); return this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], k, u(X, Z)); }
    /** A skin over rings of points (each the same count); inks: one name or one per ring. Smooth. */
    loft(rings, k, closed = true, capA = false, capB = false) {
      const m = rings[0].length, base = this.v.length / 9, C = rings.map((r) => r.reduce((a, p) => add(a, p, 1 / m), [0, 0, 0]));
      rings.forEach((r, j) => r.forEach((p, i) => { const a = r[(i + 1) % m], b = r[(i + m - 1) % m], up = rings[min(rings.length - 1, j + 1)][i], dn = rings[max(0, j - 1)][i]; let n = cross(closed || (i && i < m - 1) ? sub(a, b) : i ? sub(p, b) : sub(a, p), sub(up, dn)); if (closed && dot(n, sub(p, C[j])) < 0) n = n.map((v) => -v); this.vert(p, n, [i / m, j / (rings.length - 1)], Array.isArray(k) ? k[j] : k); }));
      for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < (closed ? m : m - 1); i++) { const a = base + j * m + i, b = base + j * m + (i + 1) % m; this.i.push(a, b, b + m, a, b + m, a + m); }
      for (const [on, j] of [[capA, 0], [capB, rings.length - 1]]) if (on) { const n = unit(sub(C[j], C[j ? j - 1 : 1])), kk = typeof on === 'string' ? on : Array.isArray(k) ? k[j] : k, c = this.vert(C[j], n, [0.5, 0.5], kk), f = rings[j].map((p, i) => this.vert(p, n, [0.5 + 0.5 * cos(i / m * TAU), 0.5 + 0.5 * sin(i / m * TAU)], kk)); f.forEach((a, i) => this.i.push(c, a, f[(i + 1) % m])); }
      return this;
    }
    /** Turned about the y axis: profile [[radius, height, ink?], ...]. Hard corners: repeat a point. */
    lathe(prof, seg, k, capA, capB) { return this.loft(prof.map(([r, y]) => Array.from({ length: seg }, (_, i) => [r * cos(i / seg * TAU), y, r * sin(i / seg * TAU)])), prof.map((p) => p[2] || k), true, capA, capB); }
    tube(pts, r, seg, k) { return this.loft(pts.map((p, j) => { const d = unit(sub(pts[min(pts.length - 1, j + 1)], pts[max(0, j - 1)])), x = unit(cross(abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], d)), y = cross(d, x), q = Array.isArray(r) ? r[j] : r; return Array.from({ length: seg }, (_, i) => add(add(p, x, q * cos(i / seg * TAU)), y, q * sin(i / seg * TAU))); }), k, true, true, true); }
    ring(R, r, seg, sides, k) { const rows = Array.from({ length: seg + 1 }, (_, j) => { const a = j / seg * TAU; return Array.from({ length: sides }, (_, i) => { const b = i / sides * TAU, q = R + r * cos(b); return [r * sin(b), q * cos(a), q * sin(a)]; }); }); return this.loft(rows, k); }
    /** A flat shape with thickness, outline in x y (no crossings), from z0 to z1. */
    slab(poly, z0, z1, k, side = k) {
      const area = poly.reduce((s, p, i) => { const q = poly[(i + 1) % poly.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0), P = area < 0 ? poly.slice().reverse() : poly, idx = P.map((_, i) => i), tri = [];
      const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      for (let guard = 0; idx.length > 2 && guard < 4000; guard++) { const n = idx.length, i = guard % n, a = P[idx[(i + n - 1) % n]], b = P[idx[i]], c = P[idx[(i + 1) % n]]; if (cr(a, b, c) <= 0) continue; if (idx.some((q) => { const p = P[q]; return p !== a && p !== b && p !== c && cr(a, b, p) >= 0 && cr(b, c, p) >= 0 && cr(c, a, p) >= 0; })) continue; tri.push([idx[(i + n - 1) % n], idx[i], idx[(i + 1) % n]]); idx.splice(i, 1); guard = -1; }
      for (const [z, n] of [[z1, 1], [z0, -1]]) { const f = P.map((p) => this.vert([p[0], p[1], z], [0, 0, n], [p[0] / 100, p[1] / 100], k)); tri.forEach((t) => this.i.push(f[t[0]], f[t[1]], f[t[2]])); }
      P.forEach((p, i) => { const q = P[(i + 1) % P.length]; this.quad([p[0], p[1], z1], [p[0], p[1], z0], [q[0], q[1], z0], [q[0], q[1], z1], side); }); return this; }
    /** An upright card (a cut-out picture), its foot's middle at the origin. */
    card(w, h, x = 0) { return this.quad([-w / 2 + x, 0, 0], [w / 2 + x, 0, 0], [w / 2 + x, h, 0], [-w / 2 + x, h, 0], 'PAPER'); }
  }

  // ---------- drawing on a sheet (textures): a brush, dots ----------
  const sheet = (w, h, f) => { const c = root.OffscreenCanvas ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }), x = c.getContext('2d'); f(x, w, h); return c; };
  const col = (k) => INKS[k] || k; let seedN = 1; const rnd = () => hash(seedN++, 5.7), rr = (a, b) => a + (b - a) * rnd(), seed = (n) => { seedN = n * 977; };
  /** One brush stroke through points: swells, tapers, and is never quite even. */
  function stroke(x, pts, w, k, t0 = 0.18, t1 = 0.18) {
    let L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const all = L[L.length - 1] || 1, l = [], r = [];
    pts.forEach((p, i) => { const a = pts[max(0, i - 1)], b = pts[min(pts.length - 1, i + 1)], D = hypot(b[0] - a[0], b[1] - a[1]) || 1, t = L[i] / all, h = w / 2 * (0.15 + 0.85 * sqrt(min(1, t0 ? t / t0 : 1, t1 ? (1 - t) / t1 : 1))) * rr(0.86, 1.14); l.push([p[0] - (b[1] - a[1]) / D * h, p[1] + (b[0] - a[0]) / D * h]); r.push([p[0] + (b[1] - a[1]) / D * h, p[1] - (b[0] - a[0]) / D * h]); });
    x.fillStyle = col(k); x.beginPath(); l.concat(r.reverse()).forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath(); x.fill(); }
  const line = (x, x0, y0, x1, y1, w, k, t0, t1, wob = 0.012) => { const n = max(3, floor(hypot(x1 - x0, y1 - y0) / 34)), d = hypot(x1 - x0, y1 - y0) * wob; stroke(x, Array.from({ length: n + 1 }, (_, i) => [mix(x0, x1, i / n) + (i % n ? rr(-d, d) * (abs(y1 - y0) > abs(x1 - x0)) : 0), mix(y0, y1, i / n) + (i % n ? rr(-d, d) * (abs(x1 - x0) >= abs(y1 - y0)) : 0)]), w, k, t0, t1); };
  const fillp = (x, pts, k) => { x.fillStyle = col(k); x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath(); x.fill(); };
  const dots = (x, x0, y0, w, h, gap, k, size) => { x.fillStyle = col(k); const c = cos(PI / 6), s = sin(PI / 6), n = floor(hypot(w, h) / gap) + 2; for (let i = -n; i < n; i++) for (let j = -n; j < n; j++) { const px = x0 + w / 2 + (i * c - j * s) * gap, py = y0 + h / 2 + (i * s + j * c) * gap, r = size(inv(x0, x0 + w, px), inv(y0, y0 + h, py)); if (r > 0.3 && px > x0 && px < x0 + w && py > y0 && py < y0 + h) { x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); } } };

  // The coin's face: twelve bars round the rim and two leaves from the middle. Invented; no country's, no value on it. The leaves lie
  // where the hands of the clock on the hero's tower lie (a long one just before twelve, a short one just before four): the coin is
  // that clock from the first frame.
  const LONG = -0.075, SHORT = 1.93;
  function coinFace(x, w, back) {
    const c = w / 2, R = c * 0.985, P = (a, r) => [c + sin(a) * r * R, c - cos(a) * r * R]; seed(back ? 9 : 3);
    const disc = (r, k, ox = 0, oy = 0) => { x.fillStyle = col(k); x.beginPath(); for (let i = 0; i < 90; i++) { const a = i / 90 * TAU, q = P(a, r * (1 + rr(-0.0025, 0.0025))); x.lineTo(q[0] + ox, q[1] + oy); } x.fill(); };
    disc(1, 'INK'); disc(0.975, 'LAMP'); disc(0.875, 'BRASS', c * 0.008, c * 0.008); disc(0.865, 'INK'); disc(0.85, 'LIT');
    const sh = c * 0.016; // raised shapes: their shadow, their ink, their light
    const raised = (pts) => { fillp(x, pts.map(([a, b]) => [a + sh * 1.5, b + sh * 1.5]), 'UMBER'); x.lineJoin = 'round'; x.strokeStyle = col('INK'); x.lineWidth = c * 0.024; x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath(); x.stroke(); fillp(x, pts, 'LAMP'); };
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, d = i % 3 ? 0.032 : 0.05, r0 = i % 3 ? 0.71 : 0.67; raised([P(a - d, 0.79), P(a + d, 0.79), P(a + d * 1.15, r0), P(a - d * 1.15, r0)]); }
    if (back) { for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = i % 2 ? 0.34 : 0.5; raised([P(a - 0.1, 0.16), P(a, r), P(a + 0.1, 0.16)]); } x.fillStyle = col('OX'); disc(0.15, 'INK'); disc(0.125, 'LAMP'); return; }
    const leaf = (a, l, wd) => { const e = [], f = []; for (let i = 0; i <= 14; i++) { const t = i / 14, q = wd * sin(PI * t ** 0.72) * (1 - t * 0.25), r = 0.05 + t * l, s = P(a, r), n = [cos(a), sin(a)]; e.push([s[0] + n[0] * q * R, s[1] + n[1] * q * R]); f.push([s[0] - n[0] * q * R, s[1] - n[1] * q * R]); } raised(e.concat(f.reverse())); stroke(x, [P(a, 0.08), P(a, 0.05 + l * 0.5), P(a, 0.05 + l * 0.93)], c * 0.022, 'INK', 0.05, 0.5); for (let i = 2; i < 7; i++) { const r = 0.05 + l * i / 8, q = wd * 0.72 * sin(PI * (i / 8) ** 0.72); for (const s of [-1, 1]) stroke(x, [P(a, r), P(a + s * q / (r + l * 0.12), r + l * 0.1)], c * 0.012, 'INK', 0.02, 0.6); } };
    leaf(SHORT, 0.42, 0.1); leaf(LONG, 0.6, 0.085); disc(0.085, 'INK'); disc(0.062, 'LAMP');
  }
  // The clock it becomes (the hero painting's: public/scenes/intro).
  function clockFace(x, w) { const c = w / 2, R = c * 0.985, P = (a, r) => [c + sin(a) * r * R, c - cos(a) * r * R]; seed(5); const d = (r, k) => { x.fillStyle = k; x.beginPath(); x.arc(c, c, r * R, 0, TAU); x.fill(); };
    d(1, '#A9853F'); d(0.86, '#CAD9D0'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; stroke(x, [P(a, 0.8), P(a, 0.75), P(a, 0.69)], c * 0.05, '#24392F', 0, 0); } stroke(x, [P(SHORT, -0.02), P(SHORT, 0.3), P(SHORT, 0.55)], c * 0.085, '#1E332A', 0, 0.1); stroke(x, [P(LONG, -0.02), P(LONG, 0.4), P(LONG, 0.64)], c * 0.06, '#1E332A', 0, 0.2); d(0.05, '#1E332A'); }

  // ---------- shaders ----------
  const V = `#version 300 es
precision highp float; layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aU; layout(location=3) in float aM;
uniform mat4 uVP,uM; out vec3 vP,vN; out vec2 vU; flat out int vM; void main(){ vec4 p=uM*vec4(aP,1.); vP=p.xyz; vN=mat3(uM)*aN; vU=aU; vM=int(aM+.5); gl_Position=uVP*p; }`;
  const NOISE = `float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }`;
  const F = `#version 300 es
precision highp float; precision highp sampler2DShadow; in vec3 vP,vN; in vec2 vU; flat in int vM; layout(location=0) out vec4 oC; layout(location=1) out vec4 oN;
uniform vec3 uLit[${NAMES.length}],uSh[${NAMES.length}],uTS,uTL,uEye,uFogC; uniform sampler2D uT; uniform sampler2DShadow uS; uniform float uUse,uId,uFlag,uGap,uLine,uKeyA,uSoft,uOff; uniform vec4 uKey,uSpot,uFog,uPool[6]; uniform vec2 uCone; uniform mat4 uSM,uV; ${NOISE}
float ht(){ vec2 p=mat2(.866,.5,-.5,.866)*gl_FragCoord.xy/uGap; p=fract(p)-.5; return length(p)*1.42; }
void main(){ vec4 tx=vec4(1); vec2 u=vU; if(uUse>.5){ tx=texture(uT,u); if(tx.a<.5) discard; }
 vec3 n=normalize(vN),e=normalize(uEye-vP); if(dot(n,e)<0.) n=-n;
 vec3 L=uKey.w>.5?normalize(uKey.xyz-vP):normalize(uKey.xyz); float nd=dot(n,L); vec4 s=uSM*vec4(vP+n*uOff,1.); vec3 q=s.xyz/s.w*.5+.5; float sh=1.;
 if(all(greaterThan(q,vec3(0)))&&all(lessThan(q,vec3(1)))){ sh=0.; float o=uSoft; for(int i=0;i<4;i++) sh+=texture(uS,vec3(q.xy+vec2(i%2==0?-o:o,i<2?-o:o),q.z-.0009)); sh*=.25; }
 float l=smoothstep(.02,.5,nd)*sh*uKeyA; if(uCone.x>0.){ float c=dot(-L,normalize(uSpot.xyz)); l*=smoothstep(uCone.x,uCone.y,c); }
 for(int i=0;i<6;i++){ if(uPool[i].w<=0.) continue; vec3 d=uPool[i].xyz-vP; float r=length(d); l=max(l,smoothstep(1.,.62,r/uPool[i].w)*smoothstep(-.1,.5,dot(n,d/r))); }
 if(uFlag>3.5) l=max(l*.9,smoothstep(-.35,.75,dot(n,normalize(L*.55+e)))); // (flag 4, the coin: it always finds the light)
 float h=ht(),aa=fwidth(gl_FragCoord.x)/uGap*1.3, k=uFlag>1.5&&uFlag<3.5?1.:smoothstep(h-aa,h+aa,l*1.12); // (flag 2: its own light)
 vec3 a=uLit[vM],b=uSh[vM]; if(uUse>.5){ a=tx.rgb*uTL; b=tx.rgb*uTS; } vec3 c=mix(b,a,k);
 if(uFlag>3.5||(uFlag>.5&&uFlag<1.5)){ vec3 r=reflect(-L,n); float g=dot(r,e); c=mix(c,uLit[${NAMES.indexOf('LAMP')}],step(.80,g)*.85); } // (flag 1: metal, one hard glint)
 float f=clamp((distance(uEye,vP)-uFog.x)/(uFog.y-uFog.x),0.,1.)*uFog.z; f=floor(f*4.+smoothstep(h-aa,h+aa,fract(f*4.)))/4.; if(uFlag<1.5) c=mix(c,uFogC,f);
 vec3 vn=mat3(uV)*n; oC=vec4(c,uLine*(1.-f*.7)); oN=vec4(vn.xy*.5+.5,l,uId/255.); }`;
  const SV = `#version 300 es
precision highp float; layout(location=0) in vec3 aP; layout(location=2) in vec2 aU; uniform mat4 uVP,uM; out vec2 vU; void main(){ vU=aU; gl_Position=uVP*uM*vec4(aP,1.); }`;
  const SF = `#version 300 es
precision highp float; in vec2 vU; uniform sampler2D uT; uniform float uUse; void main(){ if(uUse>.5&&texture(uT,vU).a<.5) discard; }`;
  // light in the air and marks on it: flat, cut edges, never a glow. kind 0 a beam, 1 a coin's streak, 2 a spot of light on a wire
  const AF = `#version 300 es
precision highp float; in vec3 vP,vN; in vec2 vU; flat in int vM; layout(location=0) out vec4 oC; uniform vec4 uCol; uniform float uKind,uGap; ${NOISE}
void main(){ vec2 p=mat2(.866,.5,-.5,.866)*gl_FragCoord.xy/uGap; float h=length(fract(p)-.5)*1.42, a=uCol.a;
 if(uKind<.5){ float e=min(vU.x,1.-vU.x)*2., d=smoothstep(0.,.35,e)*(1.-vU.y*.55); a*=.45*step(.12,e)+.55*step(h,d); } else if(uKind<1.5){ float e=abs(vU.y-.5)*2., n=ns(vec2(vU.x*26.,vU.y*7.)); if(e>1.05-n*.3||n<vU.x*.5-.05) discard; } oC=vec4(uCol.rgb,a); }`;
  const QV = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0,1); }`;
  const PF = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D uC,uN,uD,uA,uB; uniform vec2 uR; uniform vec2 uNF; uniform float uPx,uBoil,uRim,uInkAmt,uGap,uFade; uniform vec3 uInk,uRimC,uGlowC,uFadeC; uniform vec4 uGlow,uDisc; uniform vec2 uDiscM; ${NOISE}
float ld(vec2 u){ float z=texture(uD,u).r*2.-1.; return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x)); }
vec4 face(vec2 d,float r){ vec2 q=d/r; if(dot(q,q)>1.) return vec4(0); vec2 u=vec2(q.x*.4925+.5,.5-q.y*.4925); vec4 a=texture(uA,u),b=texture(uB,u); vec2 p=mat2(.866,.5,-.5,.866)*gl_FragCoord.xy/(uGap*1.6); float h=length(fract(p)-.5)*1.42; return vec4(mix(a.rgb,b.rgb,smoothstep(h-.04,h+.04,uDiscM.x*1.1-.05)),1); }
void main(){ vec2 px=gl_FragCoord.xy; 
 if(uDisc.z>0.){ vec2 d=px-uDisc.xy; float r=uDisc.z, e=length(d)-r; vec4 f=face(d,r); f.rgb=mix(f.rgb,uInk,smoothstep(-3.*uPx,-1.*uPx,e)*(1.-uDiscM.x)); float a=smoothstep(.8,-.8,e)*uDiscM.y; o=vec4(f.rgb*a,a); return; }
 vec2 w=vec2(ns(px/(38.*uPx)+uBoil*7.3),ns(px/(38.*uPx)+31.+uBoil*5.1))-.5; vec2 u=(px+w*2.6*uPx)/uR; vec4 c=texture(uC,u),n=texture(uN,u); float d=ld(u);
 float th=mix(.75,1.35,ns(px/(70.*uPx)+uBoil*3.))*clamp(56./d+.62,.8,4.4)*uPx, k=0.,cr=0.,near=0.; 
 for(int i=0;i<12;i++){ float a=float(i)*.5236; vec2 v=vec2(cos(a),sin(a))/uR, q=u+v*th; vec4 m=texture(uN,q); float e=ld(q), wt=max(c.a,texture(uC,q).a), g=abs(e-d)/min(e,d), on=max(step(.0025,abs(m.a-n.a)),step(.07,g)); k+=on*step(.05,wt); near+=on*step(d,e); vec4 z=texture(uN,u+v*th*.5); cr+=step(.42,distance(z.xy,n.xy))*step(abs(z.a-n.a),.002)*step(.05,c.a); }
 float edge=smoothstep(.5,3.2,k), cre=smoothstep(1.,4.,cr)*.92; vec3 col=c.rgb; vec3 li=uInk; float side=near/max(k,1.);
 if(uRim>0.&&side>.5&&n.b>.32) { li=mix(uInk,uRimC,uRim); edge*=step(.34,ns(px/(24.*uPx))); }
 col=mix(col,uInk,cre*uInkAmt*(1.-edge)); col=mix(col,li,edge*uInkAmt);
 if(uGlow.w>0.){ float r=length(px-uGlow.xy)/uGlow.z; vec2 p=mat2(.866,.5,-.5,.866)*px/uGap; float h=length(fract(p)-.5)*1.42; float g=(1.-r)*uGlow.w; if(abs(n.a-1.)>.002&&h<g*.62) col=mix(col,uGlowC,.85); }
 col=mix(col,uFadeC,uFade); o=vec4(col,1); }`;

  // ---------- the machine ----------
  function Film(canvas, opt, post) {
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.lab, failIfMajorPerformanceCaveat: !opt.lab }); if (!gl) throw new Error('no webgl2');
    const phone = () => W < H; let W = 1, H = 1, rw = 1, rh = 1, scale = opt.scale || 1, dead = false;
    const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(o)); } gl.linkProgram(p); const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[a] = gl.getUniformLocation(p, a); } return { p, u }; };
    const P = { main: prog(V, F), sh: prog(SV, SF), air: prog(V, AF), post: prog(QV, PF) }, empty = gl.createVertexArray();
    const upload = (g, dyn) => { const o = { vao: gl.createVertexArray(), vb: gl.createBuffer(), ib: gl.createBuffer(), n: g.i.length }; gl.bindVertexArray(o.vao); gl.bindBuffer(gl.ARRAY_BUFFER, o.vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.v), dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(g.i), dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); [[0, 3, 0], [1, 3, 12], [2, 2, 24], [3, 1, 32]].forEach(([l, n, off]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 36, off); }); gl.bindVertexArray(null); return o; };
    const refill = (o, g) => { gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, o.vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.v), gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(g.i), gl.DYNAMIC_DRAW); o.n = g.i.length; };
    const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    const tex = (src, rep) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const w = rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t; };
    // buffers: the drawing (colour + line weight, form + light + which thing), its depth, the light's view
    const fb = gl.createFramebuffer(), sfb = gl.createFramebuffer(), cfb = gl.createFramebuffer(), tC = gl.createTexture(), tN = gl.createTexture(), tD = gl.createTexture(), tS = gl.createTexture(), SMAP = opt.low ? 1024 : 2048;
    const store = (t, i, f, ty, w, h, fl) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, f, ty, null); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, fl); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); };
    store(tS, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, SMAP, SMAP, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.bindFramebuffer(gl.FRAMEBUFFER, sfb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tS, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    function size(w, h, s) { W = w; H = h; if (s) scale = s; canvas.width = w; canvas.height = h; rw = max(2, floor(w * scale)); rh = max(2, floor(h * scale)); store(tC, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, rw, rh, gl.LINEAR); store(tN, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, rw, rh, gl.NEAREST); store(tD, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, rw, rh, gl.NEAREST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); [[gl.COLOR_ATTACHMENT0, tC], [gl.COLOR_ATTACHMENT1, tN], [gl.DEPTH_ATTACHMENT, tD]].forEach(([a, t]) => gl.framebufferTexture2D(gl.FRAMEBUFFER, a, gl.TEXTURE_2D, t, 0)); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.bindFramebuffer(gl.FRAMEBUFFER, cfb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tC, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tD, 0); }

    // ---------- the coin ----------
    const CR = 2.4, CT = 0.19, coinG = new Geo(); { const seg = 56, rim = []; for (let i = 0; i < seg; i++) rim.push([cos(i / seg * TAU) * CR, sin(i / seg * TAU) * CR]);
      for (const s of [1, -1]) { const c = coinG.vert([s * CT, 0, 0], [s, 0, 0], [0.5, 0.5], 'LAMP'), f = rim.map(([y, z]) => coinG.vert([s * CT, y, z], [s, 0, 0], [0.5 + (s > 0 ? -z : z) / CR * 0.4925, 0.5 - y / CR * 0.4925], 'LAMP')); f.forEach((a, i) => coinG.i.push(c, a, f[(i + 1) % seg])); } }
    const edgeG = new Geo(); edgeG.push(RZ(-PI / 2)).lathe([[CR, -CT], [CR, CT]], 56, 'STONE').pop(); edgeG.push(RZ(-PI / 2)); for (let i = 0; i < 56; i += 2) { const a = i / 56 * TAU, b = a + 0.045, p = (q, y) => [cos(q) * (CR + 0.015), y, sin(q) * (CR + 0.015)]; edgeG.quad(p(a, -CT * 0.8), p(b, -CT * 0.8), p(b, CT * 0.8), p(a, CT * 0.8), 'UMBER'); } edgeG.pop();
    const coin = upload(coinG), edge = upload(edgeG), faceN = opt.low ? 512 : 1024, tFace = tex(sheet(faceN, faceN, (x, w) => coinFace(x, w))), tClock = tex(sheet(faceN, faceN, clockFace)), tBack = tex(sheet(faceN / 2, faceN / 2, (x, w) => coinFace(x, w, true))), white = tex(sheet(2, 2, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 2, 2); }));

    // ---------- what is drawn this frame ----------
    let list = [], air = [];
    const R = { gl, Geo, upload, refill, tex, sheet, CR, phone, get W() { return W; }, get H() { return H; }, img: {}, words: true,
      draw(mesh, m = I4, o = {}) { list.push([mesh, m, o]); }, air(mesh, m, colr, a, kind = 0) { air.push([mesh, m, colr, a, kind]); } };
    const shots = [], add_ = (s) => { shots.push(s); shots.sort((a, b) => a.t0 - b.t0); if (s.build) s.build(R); baked = null; };
    const shotAt = (t) => { let s = shots[0]; for (const q of shots) if (t >= q.t0) s = q; return s; };

    // ---------- the paths, worked out once ----------
    const HZ = 240, END = 32; let baked = null, bakedP = null;
    function bake() {
      const n = END * HZ + 2, C = new Float32Array(n * 7), K = new Float32Array(n * 8), ph = phone(), dt = 1 / HZ; let cur = null, pos, vel, lk, lv, phi = 0, psi = 0, lean = 0, rate = 0; bakedP = ph;
      for (let i = 0; i < n; i++) { const t = i * dt, s = shotAt(t), a = s.coin(t), b = s.coin(min(t + dt, s.t1 + 0.2)), v = sub(b.p, a.p).map((q) => q / dt), sp = hypot(v[0], v[2]);
        // rolling: turned by the way it has gone; heading and lean from its path. a.psi / a.lean / a.phi take over where given
        if (s !== cur) { psi = sp > 1 ? atan2(v[0], v[2]) : psi; }
        if (sp > 4) { let d = atan2(v[0], v[2]) - psi; d = atan2(sin(d), cos(d)); if (abs(d) > PI / 2) d = d - Math.sign(d) * PI; const w = d * min(1, 14 * dt) / dt; psi += w * dt; const want = clamp(Math.atan(-w * sp / (CR * 620)) * 0.55, -0.49, 0.49); lean += (want - lean) * min(1, 9 * dt); } else lean += (0 - lean) * min(1, 6 * dt);
        if (!a.air) rate = sp / CR; phi += (a.rate ?? rate) * dt;
        const sc = a.s || 1, j = i * 7; C[j] = a.p[0]; C[j + 1] = a.p[1]; C[j + 2] = a.p[2]; C[j + 3] = a.psi ?? psi; C[j + 4] = (a.lean ?? lean) + (a.wob || 0); C[j + 5] = a.phi ?? phi; C[j + 6] = sc; if (!a.free) { const le = C[j + 4]; C[j + 1] += CR * sc * (cos(le) - 1) + CT * sc * abs(sin(le)); } if (a.psi !== undefined) psi = a.psi; if (a.phi !== undefined) phi = a.phi;
        // the camera: a body on a spring, late by about a fifth of a second, past it by about a tenth; its aim settles first
        const g = s.cam(t, ph, a, v), f = s.cam(min(t + dt, s.t1 + 0.2), ph, b, v), gv = sub(f.p, g.p).map((q) => q / dt), lvv = sub(f.l, g.l).map((q) => q / dt);
        if (s !== cur) { cur = s; pos = g.p.slice(); vel = gv.slice(); lk = g.l.slice(); lv = lvv.slice(); }
        const wp = g.w || 6.5, wl = g.wl || 9, zp = 0.62, zl = 0.8, ff = g.ff ?? 0.84; for (let q = 0; q < 3; q++) { vel[q] += (wp * wp * (g.p[q] - pos[q]) + 2 * zp * wp * (gv[q] * ff - vel[q])) * dt; pos[q] += vel[q] * dt; lv[q] += (wl * wl * (g.l[q] - lk[q]) + 2 * zl * wl * (lvv[q] * 0.92 - lv[q])) * dt; lk[q] += lv[q] * dt; }
        if (pos[1] < (g.floor ?? 1.6)) pos[1] = g.floor ?? 1.6; const m = i * 8; K[m] = pos[0]; K[m + 1] = pos[1]; K[m + 2] = pos[2]; K[m + 3] = lk[0]; K[m + 4] = lk[1]; K[m + 5] = lk[2]; K[m + 6] = g.f; K[m + 7] = g.r || 0; }
      baked = { C, K }; }
    const pick = (A, n, t, s) => { const f = clamp(t, 0, END) * HZ, i = floor(f), k = f - i, o = [], e = shotAt((i + 1) / HZ) === s ? k : 0; for (let j = 0; j < n; j++) o.push(A[i * n + j] + (A[(i + 1) * n + j] - A[i * n + j]) * e); return o; };
    const coinOf = (t) => { if (!baked || bakedP !== phone()) bake(); const c = pick(baked.C, 7, t, shotAt(t)); return { p: [c[0], c[1], c[2]], psi: c[3], lean: c[4], phi: c[5], s: c[6] }; };
    const coinM = (c, lift = 0) => M(T(c.p[0], c.p[1] + lift, c.p[2]), RY(c.psi), RZ(c.lean), RX(c.phi), S(c.s));
    R.coin = coinOf; R.coinM = coinM; R.coinMesh = coin; R.coinBack = tBack;

    const ribbon = upload(new Geo(), true);
    /** Where the coin has just been: a dry brush stroke, only when it goes fast. */
    function streak(t, s, amt, eye) { if (amt <= 0) return; const g = new Geo(), n = 16, now = coinOf(t), v0 = len(sub(now.p, coinOf(max(s.t0, t - 0.01)).p)) / 0.01, slow = min(1, (s.trail || 9) * now.s / max(1, v0 * 0.15)); for (const [o, w, dt, lag] of [[0.72, 0.17, 0.0062, 0.012], [0.05, 0.26, 0.0085, 0.02], [-0.66, 0.2, 0.0072, 0.012]]) { let prev = null; for (let i = 0; i <= n; i++) { const q = max(s.t0, t - (lag + i * dt) * slow), c = coinOf(q), nx = coinOf(max(s.t0, q - 0.004)), d = sub(c.p, nx.p), side = unit(cross(unit(d), unit(sub(eye, c.p)))), up = side[1] < 0 ? -1 : 1, k = CR * c.s, h = k * w * (1 - i / n) * min(1, i / 2 + 0.3), m = add(c.p, [0, 1, 0], o * k), a = add(m, side, h * up), b = add(m, side, -h * up); if (prev && len(d) > 0.1) g.quad(prev[0], prev[1], b, a, 'LAMP', [[(i - 1) / n, 0], [(i - 1) / n, 1], [i / n, 1], [i / n, 0]]); prev = [a, b]; } } refill(ribbon, g); if (ribbon.n) R.air(ribbon, I4, rgb('LAMP'), 0.9 * amt, 1); }

    const setGrade = (u, g) => { gl.uniform3fv(u.uLit, g.lit); gl.uniform3fv(u.uSh, g.sh); };
    const bindT = (u, unitN, t) => { gl.activeTexture(gl.TEXTURE0 + unitN); gl.bindTexture(gl.TEXTURE_2D, t); };
    let disc = null, spin = 0, last = null;
    /** One frame of the film at time t. `o.spin`: turns added to the coin while it waits, spinning, for the next place. */
    function frame(t, o = {}) {
      if (dead) return; if (!baked || bakedP !== phone()) bake(); const s = shotAt(t); if (s.use) s.use(R); list = []; air = []; const c = coinOf(t); if (o.spin) c.psi += o.spin;
      const k = pick(baked.K, 8, t, s), D = (o.calm ? 0 : 0.12), sh = s.shake && !o.calm ? s.shake(t) : [0, 0]; let eye = [k[0] + D * sin(t * TAU * 0.31), k[1] + D * 0.7 * sin(t * TAU * 0.47 + 1), k[2]], aim = [k[3], k[4], k[5]];
      const fov = k[6] * PI / 180, env = Object.assign({ near: 1, far: 1600, fog: [9999, 10000, 0], fogC: 'INK', sky: 'INK', rim: 0, ink: 'INK', inkAmt: 1, rimC: 'LAMP', glow: 0, glowR: 0.2, glowC: 'LIT', key: { dir: [0.3, 1, 0.2] }, keyA: 1, pools: [], streak: 0, tex: ['PAPER', 'SKY'], grade: s.grade, coinSh: 0.8, coin: true }, s.env(t, c, o));
      disc = env.disc ? env.disc(W, H, o.clock) : null;
      if (!disc || disc.under) {
        const view = M([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, sh[0], sh[1], 0, 1], look(eye, aim, k[7] * PI / 180)), proj = persp(fov, W / H, env.near, env.far), vp = mul(proj, view); last = { eye, vp, fov, c };
        R.eye = eye; R.aim = aim; R.t = t; s.draw(t, R, c, env);
        if (env.coin) { const m = coinM(c), lit = env.coinLit ?? 1; R.draw(coin, m, { tex: tFace, id: 255, flag: 4, line: 1, tl: [lit, lit, lit], ts: rgb('LIT').map((v, i) => v / rgb('LAMP')[i] * env.coinSh) }); R.draw(edge, m, { id: 255, flag: 4, line: 1 }); streak(t, s, env.streak, eye); }
        // the light's view of it
        const key = env.key, foc = key.at || c.p; let lp, lm; if (key.pos) { lp = [...key.pos, 1]; lm = mul(persp(key.fov || 0.6, 1, key.near || 20, key.far || 400), look(key.pos, key.to)); } else { const d = unit(key.dir), r = key.r || 140, st = 2 * r / SMAP * 4, f = foc.map((v) => Math.round(v / st) * st); lp = [...d, 0]; lm = mul(ortho(r, 1, 1400), look(add(f, d, 700), f)); }
        gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.bindFramebuffer(gl.FRAMEBUFFER, sfb); gl.viewport(0, 0, SMAP, SMAP); gl.clear(gl.DEPTH_BUFFER_BIT); let p = P.sh; gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.uVP, false, lm); gl.uniform1i(p.u.uT, 0);
        for (const [mesh, m, q] of list) { if (q.noCast) continue; gl.uniformMatrix4fv(p.u.uM, false, m); gl.uniform1f(p.u.uUse, q.tex ? 1 : 0); bindT(p.u, 0, q.tex || white); gl.bindVertexArray(mesh.vao); gl.drawElements(gl.TRIANGLES, mesh.n, gl.UNSIGNED_INT, 0); }
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, rw, rh); const sky = rgb(env.sky); gl.clearBufferfv(gl.COLOR, 0, [...sky, 0]); gl.clearBufferfv(gl.COLOR, 1, [0.5, 0.5, 0, 0]); gl.clearBufferfi(gl.DEPTH_STENCIL, 0, 1, 0);
        p = P.main; const u = p.u, px = rh / 900 * (W < H ? 1.05 : 1); gl.useProgram(p.p); setGrade(u, env.grade); gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniformMatrix4fv(u.uV, false, view); gl.uniformMatrix4fv(u.uSM, false, lm); gl.uniform1i(u.uT, 0); gl.uniform1i(u.uS, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tS);
        gl.uniform4f(u.uKey, ...lp); gl.uniform4f(u.uSpot, ...(key.pos ? unit(sub(key.to, key.pos)) : [0, -1, 0]), 0); gl.uniform2f(u.uCone, ...(key.cone ? [cos(key.cone[1]), cos(key.cone[0])] : [0, 0])); gl.uniform1f(u.uKeyA, env.keyA); gl.uniform1f(u.uSoft, (key.soft ?? 1.2) / SMAP); gl.uniform1f(u.uOff, key.off ?? 0.25); gl.uniform3f(u.uEye, ...eye); gl.uniform4f(u.uFog, ...env.fog, 0); gl.uniform3f(u.uFogC, ...rgb(env.fogC)); gl.uniform1f(u.uGap, 7.6 * px);
        const po = new Float32Array(24); env.pools.slice(0, 6).forEach((q, i) => po.set(q, i * 4)); gl.uniform4fv(u.uPool, po); const tl = [1, 1, 1], ts = rgb(env.tex[1]).map((v, i) => v / rgb(env.tex[0])[i]);
        for (const [mesh, m, q] of list) { gl.uniformMatrix4fv(u.uM, false, m); gl.uniform1f(u.uUse, q.tex ? 1 : 0); gl.uniform1f(u.uId, q.id ?? 1); gl.uniform1f(u.uFlag, q.flag || 0); gl.uniform1f(u.uLine, q.line ?? 1); gl.uniform3f(u.uTL, ...(q.tl || tl)); gl.uniform3f(u.uTS, ...(q.ts || ts)); bindT(u, 0, q.tex || white); gl.bindVertexArray(mesh.vao); gl.drawElements(gl.TRIANGLES, mesh.n, gl.UNSIGNED_INT, 0); }
        if (air.length) { gl.bindFramebuffer(gl.FRAMEBUFFER, cfb); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.depthMask(false); p = P.air; gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.uVP, false, vp); gl.uniform1f(p.u.uGap, 7.6 * px); for (const [mesh, m, cl, a, kd] of air) { gl.uniformMatrix4fv(p.u.uM, false, m); gl.uniform4f(p.u.uCol, ...cl, a); gl.uniform1f(p.u.uKind, kd); gl.bindVertexArray(mesh.vao); gl.drawElements(gl.TRIANGLES, mesh.n, gl.UNSIGNED_INT, 0); } gl.depthMask(true); gl.disable(gl.BLEND); }
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); const p = P.post, u = p.u, px = H / 900 * (W < H ? 1.05 : 1); gl.useProgram(p.p); [['uC', tC], ['uN', tN], ['uD', tD], ['uA', tFace], ['uB', tClock]].forEach(([n, x], i) => { gl.uniform1i(u[n], i); bindT(u, i, x); });
      gl.uniform2f(u.uR, W, H); gl.uniform2f(u.uNF, env.near, env.far); gl.uniform1f(u.uPx, px); gl.uniform1f(u.uGap, 7.6 * px); gl.uniform1f(u.uBoil, o.calm ? 0 : floor(t * 8) % 5); gl.uniform1f(u.uRim, env.rim); gl.uniform1f(u.uInkAmt, env.inkAmt); gl.uniform3f(u.uInk, ...rgb(env.ink)); gl.uniform3f(u.uRimC, ...rgb(env.rimC)); gl.uniform3f(u.uGlowC, ...rgb(env.glowC)); gl.uniform1f(u.uFade, env.fade || 0); gl.uniform3f(u.uFadeC, ...rgb(env.fadeC || 'INK'));
      if (disc && !disc.under) { gl.uniform4f(u.uDisc, disc.x, H - disc.y, disc.r, 0); gl.uniform2f(u.uDiscM, disc.m, disc.a); } else gl.uniform4f(u.uDisc, 0, 0, 0, 0);
      const q = env.glow > 0 ? where(c.p) : null; gl.uniform4f(u.uGlow, q ? q[0] : 0, q ? H - q[1] : 0, env.glowR * H, q ? env.glow : 0); gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); }
    /** Where a point of the world is on screen (px from the top left), after a frame. */
    const where = (p) => { const m = last.vp, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [((m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w * 0.5 + 0.5) * W, (0.5 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w * 0.5) * H, w]; };
    R.where = where;
    // every program and buffer touched once, unseen, so no place's first frame is a slow one
    const warm = (one) => { coinOf(0); for (const s of one ? [one] : shots.slice(1)) { const w = W, h = H; gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, 1, 1); frame((s.t0 + s.t1) / 2); gl.disable(gl.SCISSOR_TEST); } };
    return { warm, R, add: add_, frame, size, coinOf, where, shotAt, shots, END, gl, camOf: (t) => { if (!baked || bakedP !== phone()) bake(); return pick(baked.K, 8, t, shotAt(t)); }, lose() { dead = true; const e = gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); } };
  }
  root.Rupee = { Film, keys, steps, Geo, Mt, INKS, rgb, grade, gradeMix, sheet, stroke, line, fillp, dots, seed, rr, hash, clamp, mix, inv, ease, mixv, add, sub, mul, dot, cross, len, unit, at, dir, T, S, RX, RY, RZ, M, I4, PI, TAU, col };
})(typeof self !== 'undefined' ? self : globalThis);
