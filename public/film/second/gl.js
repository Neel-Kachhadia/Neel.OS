// "10:31": the picture. One real camera in one real place (metres), drawn as ink: flat inks in two values, brush lines found from depth and
// form, dots only where light turns to shadow. A true mirror of the street in the wet road, shadows at two ranges, rain through the whole
// space, people as one skin, the lamp that shows the inside of things, the cinema frame. Grown from rupee-gl.js. Runs in a worker or a page.
// Everything is a function of the film's time and of what the visitor does. Where things are: map.js. What they look like: set.js, cast.js.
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


  // ---------- shaders ----------
  const N = NAMES.length, SLOPE = `float gy(float z){ return z>12.?.075*((z-12.)-3.*(1.-exp(-(z-12.)/3.))):0.; }`;
  const NOISE = `float h1(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }`;
  // uMir: 1 draws the street upside down below the road, for the wet to mirror
  const V = (skin) => `#version 300 es
precision highp float; layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aU; layout(location=3) in float aM; ${skin ? 'layout(location=4) in vec4 aB; layout(location=5) in vec4 aW; uniform mat4 uB[24];' : ''}
uniform mat4 uVP,uM; uniform float uMir; out vec3 vP,vN,vO; out vec2 vU; flat out int vM; ${SLOPE}
void main(){ vec4 q=vec4(aP,1.); vec3 n=aN; ${skin ? 'mat4 s=uB[int(aB.x)]*aW.x+uB[int(aB.y)]*aW.y+uB[int(aB.z)]*aW.z+uB[int(aB.w)]*aW.w; q=s*q; q/=q.w; n=mat3(s)*n;' : ''} vO=aP; vec4 p=uM*q; vP=p.xyz; vN=mat3(uM)*n; vU=aU; vM=int(aM+.5); if(uMir>.5) p.y=2.*gy(p.z)-p.y; gl_Position=uVP*p; }`;
  const HT = `float ht(){ vec2 p=mat2(.866,.5,-.5,.866)*gl_FragCoord.xy/uGap; p=fract(p)-.5; return length(p)*1.42; }`;
  const F = `#version 300 es
precision highp float; precision highp sampler2DShadow; in vec3 vP,vN,vO; in vec2 vU; flat in int vM; layout(location=0) out vec4 oC; layout(location=1) out vec4 oN;
uniform vec3 uLit[${N}],uSh[${N}],uTS,uTL,uEye,uFogC,uKey; uniform sampler2D uT,uRef; uniform sampler2DShadow uS,uS2; uniform vec4 uStill; uniform float uDim,uUse,uId,uFlag,uGap,uLine,uKeyA,uMir,uGrey,uTime,uWet; uniform vec3 uFog,uHero; uniform vec4 uLampP,uLampD,uPool[4]; uniform vec2 uRes; uniform mat4 uSM,uSM2,uV; ${NOISE} ${SLOPE} ${HT}
float sha(sampler2DShadow s,vec3 q,float o){ float r=0.; for(int i=0;i<4;i++) r+=texture(s,vec3(q.xy+vec2(i%2==0?-o:o,i<2?-o:o),q.z-.0006)); return r*.25; }
bool in01(vec3 q){ return all(greaterThan(q,vec3(.004)))&&all(lessThan(q,vec3(.996))); }
void main(){ if(uMir>.5&&vP.y<gy(vP.z)-.02) discard; vec4 tx=vec4(1); vec2 u=vU; if(uUse>.5){ tx=texture(uT,u); if(tx.a<.5) discard; }
 vec3 n=normalize(vN),e=normalize(uEye-vP); if(dot(n,e)<0.&&uMir<.5) n=-n; float D=distance(uEye,vP);
 // the lamp: shells (flag 3) open where it shines, insides (flag 4) show only there
 float lamp=0.; if(uLampP.w>0.){ vec3 d=vP-uLampP.xyz; float r=length(d); lamp=smoothstep(uLampD.w-.004,uLampD.w,dot(d/r,uLampD.xyz)+(ns(vP.xy*9.+vP.z*7.)-.5)*.006)*step(r,uLampP.w); }
 if(uFlag>2.5&&uFlag<3.5&&lamp>.5) discard; if(uFlag>3.5&&uFlag<4.5&&lamp<.5) discard;
 float nd=dot(n,uKey), sh=1.; vec4 s=uSM*vec4(vP+n*.02,1.); vec3 q=s.xyz*.5+.5; if(in01(q)) sh=sha(uS,q,.5/2048.); else { s=uSM2*vec4(vP+n*.08,1.); q=s.xyz*.5+.5; if(in01(q)) sh=sha(uS2,q,.5/2048.); }
 if(uFlag>5.5&&uFlag<6.5){ nd=dot(n,uHero); sh=1.; } // (flag 6: him. His own light goes with him, whatever shadow he stands in)
 float l=smoothstep(.02,.34,nd)*sh*uKeyA; for(int i=0;i<4;i++){ if(uPool[i].w<=0.) continue; vec3 d=uPool[i].xyz-vP; float r=length(d); l=max(l,smoothstep(1.,.6,r/uPool[i].w)*smoothstep(-.1,.5,dot(n,d/r))); }
 if(uLampP.w>0.&&uFlag<2.5) l=max(l,lamp*step(0.,dot(n,uLampP.xyz-vP)));
 float h=ht(),aa=fwidth(gl_FragCoord.x)/uGap*1.3,k=uFlag>6.5?0.:uFlag>1.5&&uFlag<2.5?1.:smoothstep(h-aa,h+aa,l*1.14);
 vec3 a=uLit[vM],b=uSh[vM]; if(uUse>.5){ a=tx.rgb*uTL; b=tx.rgb*uTS; }
 if(uFlag>3.5&&uFlag<4.5){ a=uLit[vM]; b=uSh[vM]; k=1.; }
 vec3 c=mix(b,a,k); float line=uLine;
 if(uFlag>.5&&uFlag<1.5){ float g=dot(reflect(-uKey,n),e); c=mix(c,uLit[${NAMES.indexOf('LAMP')}],step(.86,g)*step(.4,sh)*.9); } // (flag 1: paint and brass, one hard glint)
 if(uFlag>5.5&&uFlag<6.5){ float g=pow(1.-max(dot(n,e),0.),2.); c=mix(c,uLit[vM]*1.0+(uLit[${NAMES.indexOf('SKY')}]-uLit[vM])*.75,step(.40,g)*step(.30,dot(n,uHero))); } // (and a thin edge of light on that side)
 if(uFlag>4.5&&uFlag<5.5){ // (flag 5: the wet road. Pools mirror the street, broken by rings; between them the setts are only damp)
   float pd=smoothstep(.40,.44,ns(vP.xz*.34+3.)*.62+ns(vP.xz*1.3)*.26+ns(vP.xz*5.)*.1)*uWet; vec2 r=gl_FragCoord.xy/uRes; float w=ns(vec2(vP.x*2.2,vP.z*9.)+uTime*.6)-.5; r.x+=w*.010/(1.+D*.05); r.y+=(ns(vP.xz*3.+uTime*.4)-.5)*.008; vec4 m=texture(uRef,clamp(r,.002,.998));
   float gr=pow(1.-max(dot(e,vec3(0,1,0)),0.),1.6), see=max(pd,step(.30,gr)*.0+smoothstep(.55,.9,gr)*.45*uWet); float on=step(.5,see+(h-.5)*.35*step(see,.98)*step(.02,see)); vec3 rc=mix(m.rgb,uSh[${NAMES.indexOf('TEAL')}],.22); c=mix(c,mix(rc,rc*1.04,k),on*m.a*.9+on*(1.-m.a)*.0); line*=1.-on*.75; }
 if(uDim>0.&&uId<247.5&&uMir<.5){ /* the edge of the stillness, as it crosses: past it the street is dark and still running, behind it clear and stopped */ vec2 sq=vP.xz-uStill.xz; float q=length(sq)+.5*max(vP.y-gy(vP.z),0.)-uStill.w+(ns(vP.xz*2.3+vP.y*2.)-.5)*.16, bw=min(clamp(.035+.020*D,.05,.30),max(fwidth(q),1e-4)*uGap*1.5); if(q>0.) c=mix(c,uSh[${NAMES.indexOf('TEAL')}],.58*uDim); if(q>0.&&q<bw*.45){ c=uLit[${NAMES.indexOf('INK')}]; line=0.; } else if(q<=0.&&q>-bw){ c=uLit[${NAMES.indexOf('LAMP')}]; line=0.; } }
 float f=clamp((D-uFog.x)/(uFog.y-uFog.x),0.,1.)*uFog.z; f=floor(f*5.+smoothstep(h-aa,h+aa,fract(f*5.)))/5.; if(uFlag<1.5||uFlag>4.5) c=mix(c,uFogC,f*(uFlag>5.5&&uFlag<6.5?.4:1.));
 if(uGrey>.5){ float g=dot(uLit[vM],vec3(.35,.5,.15)); g=mix(.34,.80,g)*mix(.42,1.,k); c=vec3(mix(g,.72,f)); }
 vec3 vn=mat3(uV)*n; oC=vec4(c,abs(line)*(1.-f*.8)); oN=vec4(vn.xy*.5+.5,l,float((int(uId)*37+(uLine<0.?0:vM*11))%251)/255.); /* (line below 0: a face. Its small parts are drawn, not outlined one from the other) */ if(uId>249.5) oN.a=1.; }`;
  const SV = (skin) => V(skin).replace(/out vec3 vP,vN,vO;/, 'out vec3 vP,vN,vO;');
  const SF = `#version 300 es
precision highp float; in vec2 vU; uniform sampler2D uT; uniform float uUse; void main(){ if(uUse>.5&&texture(uT,vU).a<.5) discard; }`;
  // flat things in the air (sparks, beams, the dark where things touch the ground). kind 0 flat, 1 beam, 2 contact dark
  const AF = `#version 300 es
precision highp float; in vec3 vP,vN,vO; in vec2 vU; flat in int vM; layout(location=0) out vec4 oC; uniform vec4 uCol; uniform float uKind,uGap; ${NOISE} ${HT}
void main(){ float a=uCol.a,h=ht(); if(uKind>1.5){ vec2 q=vU*2.-1.; float r=length(q)+(ns(vP.xz*14.)-.5)*.16; if(r>1.||h<(r-.55)*2.2) discard; } else if(uKind>.5){ float e=min(vU.x,1.-vU.x)*2.; if(h>smoothstep(0.,.5,e)*(1.-vU.y*.6)*1.1) discard; } oC=vec4(uCol.rgb,a); }`;
  // rain: drops stand where they are in the world and the camera goes through them. Each layer fills a box round the lens, over and over
  const RV = `#version 300 es
precision highp float; layout(location=6) in vec4 aQ; uniform mat4 uVP; uniform vec3 uEye,uRight,uUp,uFwd,uCurD; uniform float uFall,uSize,uLen,uFree,uCur,uWob,uSeed,uSolid,uRun,uPxR; uniform vec3 uBox; uniform vec4 uKeep,uHalt; uniform float uW,uPart; out vec2 vQ; out float vD,vK; flat out float vS; ${SLOPE}
float hh(float n){ return fract(sin(n*12.9898+uSeed*78.233)*43758.5453); }
void main(){ vec2 c=vec2(float(gl_VertexID&1),float((gl_VertexID>>1)&1))*2.-1.; float i=float(gl_InstanceID); vec3 p; float s=uSize,sl=uLen; bool halted=false;
 if(uFree>.5){ p=aQ.xyz; s*=aQ.w; } else { vec3 q=vec3(hh(i),hh(i+.31),hh(i+.67))*uBox; vec3 p0=mod(q-uEye+uBox*.5,uBox)-uBox*.5+uEye; float dh=length(p0.xz-uHalt.xz)+.5*max(p0.y-gy(p0.z),0.)-uHalt.w, wl=uW>0.?uW:min(0.,max(uW,-dh*.3)); /* (stopped where the ring has passed) */ halted=dh<0.&&uW<=0.; q.y-=uFall*wl*(.9+.2*hh(i+.9)); q.x+=uFall*wl*.16; p=mod(q-uEye+uBox*.5,uBox)-uBox*.5+uEye; s*=.7+.6*hh(i+.5); }
 // drops near the visitor's cursor lean away from it
 vec3 d=p-uEye; float al=max(.2,dot(d,uCurD)); vec3 off=d-uCurD*al; float r=length(off)/(.10+.10*al); float g=uCur*exp(-r*r*1.4); p+=(off/max(length(off),.001))*g*(.05+.045*al)+uRight*sin(uWob+i)*g*.02;
 float dist=length(p-uEye); vK=uFree>.5?1.:(uPart>.5&&(halted?uPart<1.5:uPart>1.5))?0.:smoothstep(uBox.x*.5,uBox.x*.42,max(abs(p.x-uEye.x),abs(p.z-uEye.z))); if(uFree<.5&&((p.z>-21.&&p.z<-14.&&p.y<6.4)||p.y<gy(p.z))) vK=0.; if(uFree<.5&&p.x>uKeep.x&&p.x<uKeep.y&&p.z>uKeep.z&&p.z<uKeep.w&&p.y<4.2) vK=0.;
 vec3 dn=normalize(vec3(-.16,1.,.0)); if(uSolid>2.5){ s*=1.42; p+=normalize(p-uEye)*.02; } else if(uSolid>1.5){} else if(uSolid>.5){ s=min(s,dist*.0105); if(uFree<.5&&dist<.55) vK=0.; } else { sl=(.012+(halted?0.:uRun)*.235*(.7+.6*hh(i+.21)))/max(s,.0001); s=clamp(s,dist*uPxR*.55,dist*uPxR*1.15); sl=max(sl*uSize/s,1.); } vec3 sd=normalize(cross(dn,uFwd)); vec3 la=uSolid>.5?normalize(cross(uFwd,sd)):dn; p+=sd*c.x*s+la*c.y*s*sl; vQ=c; vD=dist; vS=hh(i+.11); gl_Position=vK>.01?uVP*vec4(p,1.):vec4(2,2,2,1); }`;
  const RF = `#version 300 es
precision highp float; in vec2 vQ; in float vD,vK; flat in float vS; layout(location=0) out vec4 oC; uniform float uGap,uSolid,uA; uniform vec3 uInk,uPale,uHi; ${HT}
void main(){ vec2 q=vQ; if(uSolid>2.5){ if(length(q)>1.) discard; oC=vec4(uInk*.62,1); } else if(uSolid>1.5){ if(length(q)>1.) discard; vec3 c=uPale; if(length(q-vec2(-.25,.3))>1.05) c=mix(uPale,uInk,.42); if(distance(q,vec2(-.34,.36))<.26) c=uHi; oC=vec4(c,1); } else if(uSolid>.5){ // a drop you can see into: ink edge, the street upside down in it, one light
   float r=length(vec2(q.x,q.y>0.?q.y*(.93-.05*(1.-abs(q.x))):q.y)); if(r>1.) discard; vec3 c=q.y>.06+.2*q.x*q.x?uInk*1.5:uPale; if(r>.80) c=uInk; if(distance(q,vec2(-.36,.34))<.19) c=uHi; oC=vec4(c,1); }
 else { float t=1.-abs(q.x); float ta=smoothstep(1.,.2,abs(q.y)); if(t*ta<.2) discard; oC=vec4(vS>.35?uPale:uHi,uA); } }`;
  const QV = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0,1); }`;
  const PF = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D uC,uN,uD; uniform vec2 uR,uNF; uniform float uPx,uBoil,uInkAmt,uGap,uFade,uBar,uBarT,uOut,uGrey,uCrack,uLineK; uniform vec3 uInk,uFadeC,uShake; uniform vec4 uRing,uDrop,uDropB,uBead; uniform vec2 uRing2; ${NOISE}
float halfw(float y,float H){ float s=y/H; return y<0.?1.:mix(1.,.34,smoothstep(0.,1.,s)); }
vec2 inDrop(vec2 q,float H){ return vec2(q.x/halfw(q.y,H),q.y>0.?q.y/H:q.y); }
float ld(vec2 u){ float z=texture(uD,u).r*2.-1.; return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x)); }
void main(){ vec2 px=gl_FragCoord.xy, dl=vec2(0); float gk=1., dr=0.; bool dp=uDrop.z>0.,bp=uBead.z>0.; vec2 bl=vec2(9);
 if(bp){ bl=inDrop((px-uBead.xy*uR)/(uBead.z*uR.y)*vec2(1.+uBead.w,1.-uBead.w),1.22); float br=length(bl); if(br<1.){ px=uR*vec2(.5,.52)-bl*(.46+.42*br*br)*min(uR.x,uR.y)*.80; gk=1.5; } } /* (a drop in the scene: the street and his face hang in it upside down) */
 if(dp){ vec2 q=(px-uDrop.xy*uR)/(uDrop.z*uR.y); q*=vec2(1.-uDropB.z,1.+uDropB.z); dl=inDrop(q,1.28+uDropB.y*.5); dr=length(dl); float a=uDropB.x, m=uDrop.w; vec2 s=dl*(.50+.36*dr*dr)*min(uR.x,uR.y)*.62; vec2 S=uR*.5+mat2(cos(a),sin(a),-sin(a),cos(a))*s; vec2 p2=mix(S,px,m*m); gk=clamp(length(p2-px)>0.?mix(1.7,1.,m):1.,1.,3.); px=p2; }
 vec2 w=vec2(ns(px/(38.*uPx)+uBoil*7.3),ns(px/(38.*uPx)+31.+uBoil*5.1))-.5; vec2 u=(px+w*2.2*uPx)/uR+uShake.xy; vec4 c=texture(uC,u),n=texture(uN,u); float d=ld(u);
 float th=mix(.72,1.38,ns(px/(64.*uPx)+uBoil*3.))*clamp(4.4/d+.52,.72,4.6)*uPx*uLineK*gk, k=0.,cr=0.;
 for(int i=0;i<12;i++){ float a=float(i)*.5236; vec2 v=vec2(cos(a),sin(a))/uR, q=u+v*th; vec4 m=texture(uN,q); float e=ld(q), wt=max(c.a,texture(uC,q).a), g=abs(e-d)/min(e,d), on=max(step(.0025,abs(m.a-n.a))*step(.004,g+step(2.,th/uPx)*.004+.0035),step(.07,g)); k+=on*step(.05,wt); vec4 z=texture(uN,u+v*th*.5); cr+=step(.46,distance(z.xy,n.xy))*step(abs(z.a-n.a),.002)*step(.05,c.a); }
 float edge=smoothstep(.5,3.2,k)*mix(1.,.55,smoothstep(12.,60.,d)), cre=smoothstep(1.5,5.,cr)*.9*smoothstep(26.,9.,d); vec3 col=c.rgb; vec3 li=mix(uInk,vec3(.12),uGrey);
 col=mix(col,li,cre*uInkAmt*(1.-edge)); col=mix(col,li,edge*uInkAmt);
 float bar=max(step(px.y,uR.y*uBar)*step(.0001,uBar),step(uR.y*(1.-uBarT),px.y)*step(.0001,uBarT)); col=mix(col,vec3(.043,.086,.075),bar*(n.a<.999?1.:1.-uOut));
 // the visitor's ring: twenty hanging drops, the lit ones are the time left
 if(uRing.z>0.){ vec2 q=(px-uRing.xy)/uRing.z; float a=fract(atan(q.x,q.y)/6.28318-uRing2.y), ci=(floor(a*20.)+.5)/20., an=(ci+uRing2.y)*6.28318, on=step(ci,uRing.w), rr=mix(.082,.112,on)*uRing2.x; vec2 l=(q-vec2(sin(an),cos(an)))/rr; float d=length(l), e=1.5/(rr*uRing.z); if(d<1.34) col=vec3(.043,.086,.075); if(d<1.){ col=on>.5?(l.y<.1?vec3(.957,.875,.627):vec3(.663,.522,.247)):(l.y<.1?vec3(.835,.875,.808):vec3(.243,.478,.502)); if(distance(l,vec2(-.32,.38))<.24) col=vec3(.957,.94,.86); } }
 if(dp){ vec2 f=gl_FragCoord.xy; float hr=uDrop.z*uR.y, aa=1.4/hr; vec3 blk=vec3(.043,.075,.066), pale=vec3(.835,.875,.808), lamp=vec3(.957,.875,.627), deep=vec3(.086,.208,.227); float m=uDrop.w, keep=1.-smoothstep(.25,.7,m);
  float an=atan(dl.x,dl.y); // 0 up, right positive
  if(dr<1.){ col=mix(col,deep*.8,keep*smoothstep(.885-aa,.885+aa,dr+.03*sin(an*3.+1.))); float up=smoothstep(.55,.35,abs(an+.95)); col=mix(col,lamp,keep*step(abs(dr-.80),.052*up)); col=mix(col,pale,keep*step(distance(dl,vec2(-.30,.66)),.05)); float lo=smoothstep(.95,.5,abs(abs(an)-2.6)); col=mix(col,pale,keep*step(abs(dr-.925),.030*lo)); }
  else { col=blk; vec2 g=(f-uR*vec2(.5,.0))/uR.y; float top=uDrop.y+uDrop.z*0.+.0; float wy=.955+.02*g.x*g.x+uDropB.w, th2=.0045; float hang=(1.28+uDropB.y*.5)*hr/uR.y+uDrop.y;
   // the wire it hangs from, other drops along it, each with its own small light
   float line2=abs(g.y-(hang-.004+.10*g.x*g.x+uDropB.w)); if(line2<th2) col=mix(vec3(.25,.33,.31),vec3(.60,.55,.40),step(g.y,hang+.10*g.x*g.x+uDropB.w)*0.+step(0.,g.y-(hang-.004+.10*g.x*g.x+uDropB.w)));
   for(int i=0;i<9;i++){ float fi=float(i), gx=(fi-4.)*.21+.07*sin(fi*9.1); if(abs(gx)<uDrop.z*.55) continue; float r=.010+.014*fract(sin(fi*17.3)*91.7), ty=hang+.10*gx*gx+uDropB.w-.004; vec2 q=(g-vec2(gx,ty-r*1.25))/r; vec2 l=inDrop(q,1.3); float d=length(l); if(d<1.){ col=l.y<-.1?pale*.62:deep; if(d>.80) col=blk*1.6; if(distance(l,vec2(-.3,.3))<.24) col=lamp; } }
   // what falls past us once it lets go
   float sp=smoothstep(.02,.6,uDropB.w); if(sp>0.){ float cx=floor(f.x/(uR.y*.021)), h=h1(vec2(cx,3.)); float ln=fract(g.y*.7-uDropB.w*(1.2+h)+h*7.); float xx=abs(fract(f.x/(uR.y*.021))-.5); if(h>.55&&ln<.30*sp&&xx<.05+.05*h) col=mix(col,pale,.55*sp); } }
  float rim=smoothstep(aa*1.6,0.,abs(dr-1.)-.006); col=mix(col,pale,rim*keep); }
 if(bp){ float br=length(bl), aa=1.6/(uBead.z*uR.y), an=atan(bl.x,bl.y); vec3 blk=vec3(.043,.075,.066); if(br<1.+aa){ col=mix(col,blk,smoothstep(.90-aa,.90+aa,br)*(1.-smoothstep(1.,1.+aa,br))); col=mix(col,vec3(.957,.875,.627),step(abs(br-.77),.055*smoothstep(.6,.3,abs(an+.9)))); col=mix(col,vec3(.835,.875,.808),step(distance(bl,vec2(.42,-.52)),.07)); } }
 col=mix(col,uFadeC,uFade); o=vec4(col,1); }`;

  // ---------- the machine ----------
  function Film(canvas, opt) {
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.lab, failIfMajorPerformanceCaveat: !opt.lab }); if (!gl) throw new Error('no webgl2');
    let W = 1, H = 1, rw = 1, rh = 1, scale = opt.scale || 1, dead = false; const phone = () => W < H;
    // all seven programs are handed to the driver at once, unasked how they went: it compiles them side by side while the street is being built (asking would wait). First use collects them
    gl.getExtension('KHR_parallel_shader_compile'); const P = {}, making = {}; for (const [k, v, f] of [['main', V(0), F], ['mainS', V(1), F], ['post', QV, PF], ['sh', SV(0), SF], ['shS', SV(1), SF], ['air', V(0), AF], ['rain', RV, RF]]) { const p = gl.createProgram(), o = [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].map(([t, c]) => { const q = gl.createShader(t); gl.shaderSource(q, c); gl.compileShader(q); gl.attachShader(p, q); return q; }); gl.linkProgram(p); making[k] = [p, o]; }
    const need = (k) => { if (P[k]) return P[k]; const [p, o] = making[k]; if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(k + ': ' + (o.map((q) => gl.getShaderInfoLog(q)).join('') || gl.getProgramInfoLog(p))); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let a = 0; a < n; a++) { const b = gl.getActiveUniform(p, a).name.replace('[0]', ''); u[b] = gl.getUniformLocation(p, b); } return (P[k] = { p, u }); }, empty = gl.createVertexArray();
    const upload = (g, dyn) => { const o = { vao: gl.createVertexArray(), vb: gl.createBuffer(), ib: gl.createBuffer(), n: g.i.length, bones: 0 }; gl.bindVertexArray(o.vao); gl.bindBuffer(gl.ARRAY_BUFFER, o.vb); gl.bufferData(gl.ARRAY_BUFFER, g.v instanceof Float32Array ? g.v : new Float32Array(g.v), dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.i instanceof Uint32Array ? g.i : new Uint32Array(g.i), dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); [[0, 3, 0], [1, 3, 12], [2, 2, 24], [3, 1, 32]].forEach(([l, n, off]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 36, off); });
      if (g.skin) { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, g.skin, gl.STATIC_DRAW); gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 4, gl.UNSIGNED_BYTE, false, 8, 0); gl.enableVertexAttribArray(5); gl.vertexAttribPointer(5, 4, gl.UNSIGNED_BYTE, true, 8, 4); o.bones = 1; } gl.bindVertexArray(null); return o; };
    const refill = (o, g) => { gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, o.vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.v), gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(g.i), gl.DYNAMIC_DRAW); o.n = g.i.length; };
    /** Drops standing at given places: [x, y, z, size, ...]. */
    const swarm = (arr) => { const vao = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(6); gl.vertexAttribPointer(6, 4, gl.FLOAT, false, 16, 0); gl.vertexAttribDivisor(6, 1); gl.bindVertexArray(null); return { vao, b, n: arr.length / 4, set(a) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.DYNAMIC_DRAW); this.n = a.length / 4; } }; };
    const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    const tex = (src, rep) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const w = rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t; };
    const fb = gl.createFramebuffer(), cfb = gl.createFramebuffer(), rfb = gl.createFramebuffer(), sfb = [gl.createFramebuffer(), gl.createFramebuffer()], tC = gl.createTexture(), tN = gl.createTexture(), tD = gl.createTexture(), tR = gl.createTexture(), rD = gl.createRenderbuffer(), tS = [gl.createTexture(), gl.createTexture()], SMAP = opt.low ? 1024 : 2048;
    const store = (t, i, f, ty, w, h, fl) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, f, ty, null); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, fl); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); };
    sfb.forEach((b, i) => { store(tS[i], gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, SMAP, SMAP, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tS[i], 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); });
    let mw = 2, mh = 2;
    function size(w, h, s) { W = w; H = h; if (s) scale = s; canvas.width = w; canvas.height = h; rw = max(2, floor(w * scale)); rh = max(2, floor(h * scale)); store(tC, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, rw, rh, gl.LINEAR); store(tN, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, rw, rh, gl.NEAREST); store(tD, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, rw, rh, gl.NEAREST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); [[gl.COLOR_ATTACHMENT0, tC], [gl.COLOR_ATTACHMENT1, tN], [gl.DEPTH_ATTACHMENT, tD]].forEach(([a, t]) => gl.framebufferTexture2D(gl.FRAMEBUFFER, a, gl.TEXTURE_2D, t, 0)); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.bindFramebuffer(gl.FRAMEBUFFER, cfb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tC, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tD, 0);
      const q = opt.low ? 0.4 : 0.6; mw = max(2, floor(rw * q)); mh = max(2, floor(rh * q)); store(tR, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, mw, mh, gl.LINEAR); gl.bindFramebuffer(gl.FRAMEBUFFER, rfb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tR, 0); gl.bindRenderbuffer(gl.RENDERBUFFER, rD); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, mw, mh); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rD); }
    const white = tex(sheet(2, 2, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 2, 2); })), noref = tex(sheet(2, 2, () => {}));

    let list = [], air = [], drops = [];
    const R = { gl, Geo, upload, refill, tex, sheet, swarm, phone, low: opt.low, get W() { return W; }, get H() { return H; },
      /** o: id, tex, flag (1 paint, 2 its own light, 3 shell, 4 inside, 5 wet road), line, bones, far (left out of the mirror), noCast, tl, ts */
      draw(mesh, m = I4, o = {}) { list.push([mesh, m, o]); }, air(mesh, m, colr, a, kind = 0) { air.push([mesh, m, colr, a, kind]); }, drops(sw, o) { drops.push([sw, o]); } };
    const bindT = (n, t) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); };
    let last = null; const same = {};
    /** One frame. scene(R, T) says what is drawn and returns: cam [eye x y z, look x y z, lens, roll], w, key, grade, fog, sky... */
    function frame(T, scene, live = {}) { const j = scene.join && scene.join(T, phone()); if (!j) return one(T, scene, live); const [x, tall] = j; for (const q of [0, 1]) { const a = j[2] ? q : 1 - q, lo = a ? x : 0, hi = a ? 1 : x; if (hi - lo > 0.0005) one(T, scene, { ...live, part: q, clip: tall ? [0, lo, 1, hi] : [lo, 0, hi, 1] }); } }
    function one(T, scene, live) {
      if (dead) return; list = []; air = []; drops = []; R.W_ = W; const env = Object.assign({ near: 0.08, far: 260, fog: [16, 110, 0.8], fogC: 'CEL', sky: 'PAPER', ink: 'INK', inkAmt: 1, keyA: 1, key: [-0.8, 0.56, 0.2], shR: 9, rain: 1, w: 0, bar: 0, pools: [], tex: ['PAPER', 'SKY'], grade: grade(), wet: 1, lineK: 1, shake: [0, 0] }, null);
      R.env = env; scene(R, T, env, live); const K = env.cam, fov = K[6] * PI / 180, view = look(K.slice(0, 3), K.slice(3, 6), (K[7] || 0) * PI / 180), proj = persp(fov, W / H, env.near, env.far), vp = mul(proj, view), eye = K.slice(0, 3), key = unit(env.key); last = { eye, vp, fov, view };
      const fwd = unit(sub(K.slice(3, 6), eye)), foc = env.shAt || add(eye, fwd, env.shR * 0.85), lm = [env.shR, 52].map((r, i) => { const f = i ? [0, 0, 6] : foc, st = 2 * r / SMAP * 4, lv = look(add([0, 0, 0], key, 1), [0, 0, 0]), q = at(lv, f), s = [Math.round(q[0] / st) * st, Math.round(q[1] / st) * st]; return mul(ortho(r, -140, 140), mul(T_(-s[0], -s[1], -q[2]), lv)); });
      const drawAll = (pn, setU, filter) => { let cur = null; for (const [mesh, m, q] of list) { if (!filter(q)) continue; const p = need(mesh.bones ? pn + 'S' : pn); if (p !== cur) { gl.useProgram(p.p); setU(p.u); cur = p; } const u = p.u; gl.uniformMatrix4fv(u.uM, false, m); gl.uniform1f(u.uUse, q.tex ? 1 : 0); bindT(0, q.tex || white); if (mesh.bones) gl.uniformMatrix4fv(u.uB, false, q.bones); if (u.uId) { gl.uniform1f(u.uId, q.id ?? 1); gl.uniform1f(u.uFlag, q.flag || 0); gl.uniform1f(u.uLine, q.line ?? 1); gl.uniform3f(u.uTL, ...(q.tl || [1, 1, 1])); gl.uniform3f(u.uTS, ...(q.ts || ts)); } gl.bindVertexArray(mesh.vao); gl.drawElements(gl.TRIANGLES, mesh.n, gl.UNSIGNED_INT, 0); } };
      const ts = rgb(env.tex[1]).map((v, i) => v / rgb(env.tex[0])[i]), px = rh / 900 * (W < H ? 0.92 : 1), po = new Float32Array(16); env.pools.slice(0, 4).forEach((q, i) => po.set(q, i * 4));
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.disable(gl.CULL_FACE);
      sfb.forEach((b, i) => { gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.viewport(0, 0, SMAP, SMAP); gl.clear(gl.DEPTH_BUFFER_BIT); drawAll('sh', (u) => { gl.uniformMatrix4fv(u.uVP, false, lm[i]); gl.uniform1f(u.uMir, 0); gl.uniform1i(u.uT, 0); }, (q) => !q.noCast && q.flag !== 4 && q.flag !== 5 && !(i === 0 && q.farCast)); });
      const L = env.lamp, common = (mir, w, h) => (u) => { gl.uniform3fv(u.uLit, env.grade.lit); gl.uniform3fv(u.uSh, env.grade.sh); gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniformMatrix4fv(u.uV, false, view); gl.uniformMatrix4fv(u.uSM, false, lm[0]); gl.uniformMatrix4fv(u.uSM2, false, lm[1]); gl.uniform1i(u.uT, 0); gl.uniform1i(u.uS, 1); gl.uniform1i(u.uS2, 2); gl.uniform1i(u.uRef, 3); bindT(1, tS[0]); bindT(2, tS[1]); bindT(3, mir ? noref : tR); gl.uniform1f(u.uMir, mir); gl.uniform1f(u.uGrey, env.grey ? 1 : 0); gl.uniform1f(u.uWet, env.wet); gl.uniform1f(u.uTime, env.w); gl.uniform3f(u.uKey, ...key); gl.uniform3f(u.uHero, ...unit(env.hero || env.key)); gl.uniform1f(u.uKeyA, env.keyA); gl.uniform4f(u.uStill, ...(env.halt || [0, 0, 0, 0])); gl.uniform1f(u.uDim, env.halt ? env.dim || 0 : 0); gl.uniform3f(u.uEye, ...eye); gl.uniform3f(u.uFog, ...env.fog); gl.uniform3f(u.uFogC, ...rgb(env.fogC)); gl.uniform1f(u.uGap, 6.4 * px * (env.gapK || 1) * (mir ? mh / rh : 1)); gl.uniform2f(u.uRes, w, h); gl.uniform4fv(u.uPool, po); gl.uniform4f(u.uLampP, ...(L ? [...L.p, L.r] : [0, 0, 0, 0])); gl.uniform4f(u.uLampD, ...(L ? [...unit(sub(L.to, L.p)), cos(L.a)] : [0, 1, 0, 1])); };
      const sky = rgb(env.sky); gl.bindFramebuffer(gl.FRAMEBUFFER, rfb); gl.viewport(0, 0, mw, mh); gl.clearColor(...sky, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); if (env.wet > 0) drawAll('main', common(1, mw, mh), (q) => q.flag !== 5 && q.flag !== 4 && !q.far);
      const clip = (w, h, m) => { const q = live.clip; if (!q) return; gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.round(q[0] * w) - m, Math.round(q[1] * h) - m, Math.round(q[2] * w) - Math.round(q[0] * w) + 2 * m, Math.round(q[3] * h) - Math.round(q[1] * h) + 2 * m); }; /* (one side of a join: scene.js) */
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, rw, rh); clip(rw, rh, 32); gl.clearBufferfv(gl.COLOR, 0, [...(env.grey ? [0.8, 0.8, 0.8] : sky), 0]); gl.clearBufferfv(gl.COLOR, 1, [0.5, 0.5, 0, 0]); gl.clearBufferfi(gl.DEPTH_STENCIL, 0, 1, 0); drawAll('main', common(0, rw, rh), () => true);
      gl.bindFramebuffer(gl.FRAMEBUFFER, cfb); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.depthMask(false);
      if (air.length) { const p = need('air'); gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.uVP, false, vp); gl.uniform1f(p.u.uMir, 0); gl.uniform1f(p.u.uGap, 6.4 * px); for (const [mesh, m, cl, a, kd] of air) { gl.uniformMatrix4fv(p.u.uM, false, m); gl.uniform4f(p.u.uCol, ...cl, a); gl.uniform1f(p.u.uKind, kd); gl.bindVertexArray(mesh.vao); gl.drawElements(gl.TRIANGLES, mesh.n, gl.UNSIGNED_INT, 0); } }
      { const p = need('rain'), u = p.u, ri = [view[0], view[4], view[8]], up = [view[1], view[5], view[9]]; gl.useProgram(p.p); gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniform3f(u.uEye, ...eye); gl.uniform3f(u.uRight, ...ri); gl.uniform3f(u.uUp, ...up); gl.uniform3f(u.uFwd, ...fwd); gl.uniform1f(u.uGap, 6.4 * px); gl.uniform3f(u.uInk, ...rgb(env.grey ? '#222222' : 'DEEP')); gl.uniform3f(u.uPale, ...rgb(env.grey ? '#dddddd' : 'PAPER')); gl.uniform3f(u.uHi, ...rgb(env.grey ? '#ffffff' : 'LAMP')); gl.uniform4f(u.uKeep, ...(env.keep || [0, 0, 0, 0]));
        const c = live.cursor, t = Math.tan(fov / 2), cd = c ? unit(add(add(fwd, ri, (c[0] * 2 - 1) * t * W / H), up, (1 - c[1] * 2) * t)) : [0, 1, 0]; gl.uniform3f(u.uCurD, ...cd); gl.uniform1f(u.uCur, c ? c[2] : 0); gl.uniform1f(u.uWob, live.wob || 0);
        const go = (n, o) => { gl.uniform1f(u.uCur, c && !(o.solid > 1) ? c[2] : 0); /* (words don't lean) */ gl.uniform1f(u.uFree, o.free ? 1 : 0); gl.uniform1f(u.uSolid, +o.solid || 0); gl.uniform1f(u.uSize, o.s); gl.uniform1f(u.uLen, o.l); gl.uniform1f(u.uA, o.a ?? 1); gl.uniform3f(u.uBox, ...(o.box || [1, 1, 1])); gl.uniform1f(u.uFall, o.fall ?? 8.5); gl.uniform1f(u.uW, env.rainW ?? env.w); gl.uniform4f(u.uHalt, ...(env.halt || [0, 0, 0, env.w < 0 ? -1e4 : 1e4])); gl.uniform1f(u.uPart, o.part || 0); gl.uniform1f(u.uSeed, o.seed || 1); gl.uniform1f(u.uRun, env.run ?? 1); gl.uniform1f(u.uPxR, 2 * t / (900 * px / px)); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); };
        if (env.rain > 0) { gl.bindVertexArray(empty); const q = env.rain * (opt.low ? 0.55 : 1), run = env.run ?? 1; go(floor(4600 * q), { s: 0.006, box: [46, 26, 46], a: 0.5, seed: 1 }); go(floor(1500 * q), { s: 0.004, box: [16, 12, 16], a: 0.62, seed: 2 }); if (run > 0.06) go(floor(150 * q), { s: 0.002, box: [5, 4, 5], a: 0.5, seed: 3, part: 1 }); if (run <= 0.06 || (env.halt && env.halt[3] > 0)) { gl.depthMask(true); const part = run > 0.06 ? 2 : 0; go(floor(1500 * q), { s: 0.03, l: 1, box: [16, 12, 16], solid: 1, seed: 2, part }); go(floor(230 * q), { s: 0.0075, l: 1, box: [5, 4, 5], solid: 1, seed: 3, part }); } }
        for (const [sw, o] of drops) { if (o.solid > 1) gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ZERO); /* (no ink lines of the street through a word) */ gl.depthMask(true); gl.bindVertexArray(sw.vao); go(sw.n, { free: 1, solid: 1, s: 0.01, l: 1.9, ...o }); } }
      gl.depthMask(true); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); clip(W, H, 0); gl.disable(gl.DEPTH_TEST); const p = need('post'), u = p.u; gl.useProgram(p.p); [['uC', tC], ['uN', tN], ['uD', tD]].forEach(([n, x], i) => { gl.uniform1i(u[n], i); bindT(i, x); }); const pp = H / 900 * (W < H ? 0.92 : 1);
      gl.uniform2f(u.uR, W, H); gl.uniform2f(u.uNF, env.near, env.far); gl.uniform1f(u.uPx, pp); gl.uniform1f(u.uGap, 6.4 * pp); gl.uniform1f(u.uBoil, live.calm ? 0 : floor(T * 8) % 5); gl.uniform1f(u.uInkAmt, env.inkAmt); gl.uniform1f(u.uLineK, env.lineK); gl.uniform3f(u.uInk, ...rgb(env.ink)); gl.uniform4f(u.uDrop, ...(env.drop || [0, 0, 0, 0])); gl.uniform4f(u.uDropB, ...(env.dropB || [0, 0, 0, 0])); gl.uniform4f(u.uBead, ...(env.bead || [0, 0, 0, 0])); gl.uniform1f(u.uFade, env.fade || 0); gl.uniform3f(u.uFadeC, ...rgb(env.fadeC || 'BLACK')); gl.uniform1f(u.uBar, env.bar); gl.uniform1f(u.uBarT, env.barT ?? env.bar); gl.uniform1f(u.uOut, env.out ?? 1); gl.uniform1f(u.uGrey, env.grey ? 1 : 0); gl.uniform3f(u.uShake, env.shake[0], env.shake[1], 0); const g = env.ring; gl.uniform4f(u.uRing, ...(g ? [g[0] * W, (1 - g[1]) * H, g[2] * min(W, H), g[3]] : [0, 0, 0, 0])); gl.uniform2f(u.uRing2, g ? g[4] ?? 1 : 0, g ? g[5] || 0 : 0); gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); gl.disable(gl.SCISSOR_TEST);
      R.count = list.reduce((a, q) => a + q[0].n / 3, 0); R.calls = list.length; }
    const where = (p) => { const m = last.vp, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [((m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w * 0.5 + 0.5), (0.5 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w * 0.5), w]; };
    return { R, frame, size, where, gl, need, lose() { dead = true; const e = gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); } };
  }
  const T_ = T;
  root.Ink = { Film, keys, steps, Geo, Mt, INKS, rgb, grade, gradeMix, sheet, stroke, line, fillp, dots, seed, rr, hash, clamp, mix, inv, ease, mixv, add, sub, mul, dot, cross, len, unit, at, dir, T, S, RX, RY, RZ, M, I4, PI, TAU, col };
})(typeof self !== 'undefined' ? self : globalThis);
