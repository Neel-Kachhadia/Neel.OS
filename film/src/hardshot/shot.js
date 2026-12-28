// The hard shot, 2.5 seconds, one take. The clerk is painted; everything the story depends on is drawn here:
// the brass stamp, the drop, the ledger page and the gap between them, the rain, the dust, the shadow, the camera.
(() => {
const FPS = 24, N = 60, STOP = 28, INK = '#1a1210';
// which drawing is on screen, and for how many frames: 31 drawings in 60 frames
const SHEET = [['A1', 3], ['A2', 2], ['A3', 1], ['K0', 1], ['K1', 3], ['K2', 3], ['G1', 2], ['G2', 1], ['B1', 1], ['B2', 2], ['B3', 2], ['B4', 3], ['C0', 1], ['C1', 1], ['D0', 1], ['D1', 1], ['L1', 2], ['L2', 2], ['E0', 1], ['E1', 2], ['E2', 2], ['E3', 2], ['H1', 2], ['H2', 2], ['F1', 2], ['F2', 3], ['I1', 2], ['I2', 2], ['J1', 2], ['J2', 3], ['J3', 3]];
const at = (f) => { let a = 0; for (const [n, d] of SHEET) { if (f < a + d) return n; a += d; } return SHEET[SHEET.length - 1][0]; };
const SET = {
  wide: { W: 1920, H: 1080, pw: 1536, ph: 1024, s: 0.84, ox: 398, fy: 992, top: 699, cam: [[0, 768, 574, 1.03], [10, 768, 578, 1.03], [23, 756, 566, 1.045], [28, 790, 596, 1.06], [46, 792, 596, 1.065], [60, 782, 590, 1.05]] },
  tall: { W: 1080, H: 1920, pw: 1024, ph: 1536, s: 0.98, ox: -84, fy: 1243, top: 898, cam: [[0, 478, 742, 1.1], [10, 478, 748, 1.1], [23, 470, 716, 1.11], [28, 490, 806, 1.13], [46, 492, 806, 1.135], [60, 486, 790, 1.12]] },
};
const WALL = { 1536: 548, 1024: 866 };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const io = (t) => t * t * (3 - 2 * t), hard = (t) => t < 0.8 ? 0.9 * (t / 0.8) ** 2.2 : 0.9 + 0.1 * io((t - 0.8) / 0.2);
function camera(S, f) { const k = S.cam; let i = 1; while (i < k.length - 1 && f > k[i][0]) i++; const t = clamp((f - k[i - 1][0]) / (k[i][0] - k[i - 1][0])), e = k[i][0] === STOP ? hard(t) : io(t), v = k[i - 1].map((a, j) => a + (k[i][j] - a) * e);
  let sx = 0, sy = 0; const d = f - STOP; if (d >= 0 && d < 9) { const a = 9 * (1 - d / 9) ** 1.6; sx = a * 0.45 * Math.sin(d * 2.9 + 0.6); sy = a * Math.cos(d * 2.6); }        // only the camera shakes
  const base = Math.max(S.W / S.pw, S.H / S.ph), z = v[3] * base, hw = S.W / 2 / z, hh = S.H / 2 / z; return { x: clamp(v[1] + sx, hw, S.pw - hw), y: clamp(v[2] + sy, hh, S.ph - hh), z }; }
const poly = (c, p, fill, w = 0) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fillStyle = fill; c.fill(); if (w) { c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); } };

function stampHead(c, r) {                       // hung on the lower end of the painted rod, turned with it
  const a = Math.atan2(r[3] - r[1], r[2] - r[0]) - Math.PI / 2; c.save(); c.translate(r[2], r[3]); c.rotate(a);
  poly(c, [[-19, -20], [19, -20], [23, -2], [-23, -2]], '#4a2417', 3); poly(c, [[7, -18], [17, -18], [21, -3], [9, -3]], '#2c140e');
  const g = [[-46, -3], [46, -3], [48, 3], [48, 26], [44, 30], [-44, 30], [-48, 26], [-48, 3]]; poly(c, g, '#c18a33', 3.4);
  poly(c, [[12, -1], [45, -1], [46.5, 4], [46.5, 25], [43, 28.5], [6, 28.5]], '#7d4d1c'); poly(c, [[-40, 0], [-31, 0], [-33, 28], [-42, 28]], '#ffe0a0'); poly(c, [[-26, 0], [-23, 0], [-25, 28], [-28, 28]], '#e6b65e');
  c.strokeStyle = '#5a3413'; c.lineWidth = 2; c.beginPath(); c.moveTo(-47, 5); c.lineTo(47, 5); c.stroke(); poly(c, [[-42, 30], [42, 30], [40, 36], [-40, 36]], '#9c1f1a', 2.6); c.restore();
}
function ledger(c, S, f) {                       // the thick red cloth ledger, open, seen almost from the side; a page lifts in the gust of the stop
  const x = S.ox + 817 * S.s, y = S.top, d = f - STOP, w = d < 0 ? 0 : Math.exp(-d / 13) * Math.abs(Math.cos(d * 0.36)) * clamp(d / 2 + 0.3);
  c.fillStyle = 'rgba(12,8,8,.5)'; c.beginPath(); c.ellipse(x + 10, y + 5, 142, 6, 0, 0, 7); c.fill();
  poly(c, [[x - 130, y + 2], [x + 132, y + 2], [x + 132, y - 7], [x - 130, y - 7]], '#a5231b', 2.6); poly(c, [[x + 6, y + 0.7], [x + 130.6, y + 0.7], [x + 130.6, y - 5.6], [x + 6, y - 5.6]], '#76150f'); poly(c, [[x - 128, y - 6], [x + 4, y - 6], [x + 4, y - 4.4], [x - 128, y - 4.4]], '#e8604a');
  const side = (s, lift) => { const E = x + s * 122, h = 29; c.beginPath(); c.moveTo(x, y - 7); c.lineTo(x, y - h + 3); c.bezierCurveTo(x + s * 18, y - h - 8, x + s * 60, y - h - 6, x + s * 104, y - h + 4 - lift); c.lineTo(E, y - 8); c.closePath(); c.fillStyle = s < 0 ? '#ecd9ac' : '#c6ae7f'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke();
    c.save(); c.clip(); for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(x, y - h + 3 + i * 3.6); c.bezierCurveTo(x + s * 24, y - h - 5 + i * 3.8, x + s * 64, y - h - 3 + i * 3.7, x + s * (106 + i * 3.4), y - h + 5 + i * 3.4); c.strokeStyle = 'rgba(96,62,30,.5)'; c.lineWidth = 1.1; c.stroke(); } if (s > 0) { c.fillStyle = 'rgba(70,34,30,.25)'; c.fillRect(x, y - 16, 130, 10); } c.restore(); };
  side(-1, 0); side(1, 0); c.fillStyle = '#8f1c15'; c.fillRect(x + 72, y - 24, 5, 40); c.strokeStyle = INK; c.lineWidth = 1.4; c.strokeRect(x + 72, y - 24, 5, 40);
  if (d >= 0) for (let i = 4; i >= 0; i--) { const q = clamp((d - i * 0.7) / 3), v = q * Math.exp(-Math.max(0, d - 4 - i) / (7 + i * 2)) * (1 + 0.18 * Math.sin(d * 0.9 + i)), a = v * (1.5 - i * 0.24), L = 74; if (v < 0.03) continue; const x0 = x + 44, y0 = y - 34, x1 = x0 + L * Math.cos(a), y1 = y0 + 8 * (1 - v) - L * Math.sin(a), mx = x0 + L * 0.55 * Math.cos(a * 0.45), my = y0 - L * 0.55 * Math.sin(a * 0.45) - 5; const dx = 15 * v, dy = -8 * v; c.beginPath(); c.moveTo(x0, y0 + 1); c.quadraticCurveTo(mx, my, x1, y1); c.lineTo(x1 + dx, y1 + dy); c.quadraticCurveTo(mx + dx, my + dy, x0 + dx, y0 + dy); c.closePath(); c.fillStyle = i % 2 ? '#e6d2a2' : '#f7e9c3'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.7; c.stroke(); }
}
function rain(c, S, f, back) { c.lineCap = 'round'; const n = back ? 130 : 60; for (let i = 0; i < n; i++) { const L = back ? 26 : 52, v = back ? 30 : 58, x = rnd(i + (back ? 0 : 500)) * (S.pw + 200) - 60, y = ((rnd(i * 3 + (back ? 7 : 900)) * (WALL[S.pw] + 160) + f * v) % (WALL[S.pw] + 160)) - 100; c.beginPath(); c.moveTo(x - y * 0.16, y); c.lineTo(x - (y + L) * 0.16, y + L); c.strokeStyle = back ? 'rgba(190,215,220,.22)' : 'rgba(225,238,238,.34)'; c.lineWidth = back ? 1.1 : 1.8; c.stroke(); } }
function waterDrop(c, x, y, r, st = 1) { c.beginPath(); c.moveTo(x, y - r * 1.7 * st); c.bezierCurveTo(x + r * 0.5, y - r * 0.7, x + r, y - r * 0.1, x + r, y + r * 0.25); c.arc(x, y + r * 0.25, r, 0, Math.PI); c.bezierCurveTo(x - r, y - r * 0.1, x - r * 0.5, y - r * 0.7, x, y - r * 1.7 * st); c.closePath(); c.fillStyle = '#8fc3cd'; c.fill(); c.strokeStyle = '#12333c'; c.lineWidth = Math.max(1.4, r * 0.2); c.stroke(); c.beginPath(); c.ellipse(x - r * 0.35, y + r * 0.1, r * 0.2, r * 0.38, 0.2, 0, 7); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.arc(x, y + r * 0.25, r * 0.72, 0.3, 1.5); c.strokeStyle = '#d9f1f2'; c.lineWidth = r * 0.16; c.stroke(); }
const X = 760, Y = 478, PAGE = 588;
function bead(c, x, y, v, r = 6) { c.lineCap = 'round'; for (const [k, a, w] of [[v * 0.5, 0.3, 2.2], [v * 0.24, 0.6, 3.6]]) { c.beginPath(); c.moveTo(x, y - k); c.lineTo(x, y); c.strokeStyle = `rgba(206,232,236,${a})`; c.lineWidth = w; c.stroke(); } c.beginPath(); c.ellipse(x, y, r * 0.86, r * 1.12, 0, 0, 7); c.fillStyle = '#a9d2d9'; c.fill(); c.strokeStyle = '#16343d'; c.lineWidth = 1.5; c.stroke(); c.beginPath(); c.arc(x - r * 0.28, y - r * 0.3, r * 0.27, 0, 7); c.fillStyle = '#fff'; c.fill(); }
function dropBehind(c, S, f) {                   // body units. A first drip taps the open page while he gets ready; the second meets his wrist
  if (f >= 2 && f <= 5) bead(c, X, [40, 220, 405, 566][f - 2], 170, 5);
  if (f >= 6 && f <= 11) { const d = f - 6; for (let i = 0; i < 5; i++) { const a = -Math.PI * (0.18 + 0.16 * i), q = (12 + rnd(i + 33) * 15) * (1 - Math.exp(-(d + 1) / 2)); c.beginPath(); c.arc(X + Math.cos(a) * q * 1.2, PAGE + Math.sin(a) * q + d * d * 0.8, 2 - d * 0.22, 0, 7); c.fillStyle = 'rgba(205,232,236,.9)'; c.fill(); } }
  if (f >= 25 && f < STOP) bead(c, X, [20, 236, 418][f - 25], 210, 9); }
function drop(c, f, r) {                         // the wrist meets it at the stop: it breaks, a bead runs round the wrist and hangs
  if (f < STOP) return; const d = f - STOP; if (f >= 48) { const k = clamp((f - 48) / 9), x = r[0] - 62, y = r[1] + 128 + k * k * 120; if (k < 1) waterDrop(c, x, y, 5.6, 1.2 + k * 0.5); return; }
  if (d < 12) { const k = 1 - Math.exp(-(d + 0.7) / 3), g = d * d * 0.9, fade = clamp((12 - d) / 4);
    for (let i = 0; i < 17; i++) { const big = rnd(i + 4) ** 1.8, side = i % 3 ? 1 : 0, a = side ? -Math.PI * (0.02 + rnd(i + 60) * 0.2) : -Math.PI * (0.86 + rnd(i + 60) * 0.13), sp = 60 + rnd(i) * 130 * (1.1 - big * 0.6), px = X + Math.cos(a) * sp * k * 1.2, py = Y + Math.sin(a) * sp * k + g * (0.5 + rnd(i + 9) * 0.8), vx = Math.cos(a) * sp * 1.2 * Math.exp(-(d + 0.7) / 3) / 3, vy = Math.sin(a) * sp * Math.exp(-(d + 0.7) / 3) / 3 + 1.8 * d * 0.9, v = Math.hypot(vx, vy), r = (1.3 + big * 4) * (0.6 + 0.4 * fade), L = r * 1.4 + Math.min(v * 0.55, 13);
      c.save(); c.globalAlpha = 0.92 * fade; c.translate(px, py); c.rotate(Math.atan2(vy, vx) - Math.PI / 2); c.beginPath(); c.moveTo(0, -L); c.bezierCurveTo(r * 0.35, -L * 0.4, r, -r * 0.4, r, r * 0.2); c.arc(0, r * 0.2, r, 0, Math.PI); c.bezierCurveTo(-r, -r * 0.4, -r * 0.35, -L * 0.4, 0, -L); c.fillStyle = i % 4 ? '#bfe0e3' : '#7fb4bf'; c.fill(); if (r > 2.2) { c.strokeStyle = '#1f4a56'; c.lineWidth = 1; c.stroke(); c.beginPath(); c.arc(-r * 0.3, 0, r * 0.28, 0, 7); c.fillStyle = '#fff'; c.fill(); } c.restore(); }
    if (d < 2) { const w = [15, 24][d], h = [16, 12][d]; c.beginPath(); c.moveTo(X - w, Y + 4); for (let i = 0; i <= 6; i++) { const u = i / 6, x = X - w * 1.15 + 2.3 * w * u, up = h * (0.55 + 0.6 * rnd(i + d * 7)); c.quadraticCurveTo(x - w * 0.17, Y - h * 0.12, x, Y - up); } c.quadraticCurveTo(X + w, Y - 2, X + w, Y + 6); c.quadraticCurveTo(X, Y + 10, X - w, Y + 4); c.closePath(); c.fillStyle = 'rgba(178,216,222,.6)'; c.fill(); c.strokeStyle = 'rgba(232,247,247,.85)'; c.lineWidth = 1.3; c.stroke(); } }
  if (d >= 4) { const r = io(clamp((d - 4) / 12)), x = X - 3 + Math.sin(r * 3.1) * 7, y = Y + 6 + r * 50, grow = clamp((d - 14) / 14), tail = 9 * Math.sin(Math.PI * clamp(r)); c.beginPath(); c.moveTo(x - 1.5, y - 7 - tail * 1.6); c.quadraticCurveTo(x + 1, y - 6 - tail * 0.6, x, y - 3); c.strokeStyle = 'rgba(214,238,240,.7)'; c.lineWidth = 3; c.lineCap = 'round'; c.stroke(); waterDrop(c, x, y + grow * 4, 4.6 + grow * 2.6, 1 + grow * 0.5 + (d > 14 ? Math.sin(d * 1.5) * 0.06 : 0)); }
}
// the brass smear of the throw: one tapered ribbon along the true path of the stamp
const PATH = [[24, 301, 200], [23.5, 440, 84], [24, 654, 190], [25, 750, 245], [26, 887, 452], [27, 827, 538], [28, 817, 566]].map((q, i) => [i ? q[0] : 23, q[1], q[2]]);
function onPath(f) { let i = 1; while (i < PATH.length - 1 && f > PATH[i][0]) i++; const p0 = PATH[Math.max(0, i - 2)], p1 = PATH[i - 1], p2 = PATH[i], p3 = PATH[Math.min(PATH.length - 1, i + 1)], t = clamp((f - p1[0]) / (p2[0] - p1[0])), h = (a, b, d, e) => 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t); return [h(p0[1], p1[1], p2[1], p3[1]), h(p0[2], p1[2], p2[2], p3[2])]; }
function smear(c, f) { if (f < 24 || f > 27) return; const len = [0, 0.95, 0.8, 0.85, 0.6][f - 23];
  const [x, y] = onPath(f), [x2, y2] = onPath(f - len * 0.5), a = Math.atan2(y - y2, x - x2), L = Math.min(150, Math.hypot(x - x2, y - y2) * 1.1); c.save(); c.translate(x, y); c.rotate(a);
  const tail = (o, h, col, l) => { c.beginPath(); c.moveTo(6, o - h); c.quadraticCurveTo(-l * 0.5, o - h * 0.9, -l, o + 2); c.quadraticCurveTo(-l * 0.5, o + h * 0.7, 6, o + h); c.closePath(); c.fillStyle = col; c.fill(); };
c.globalAlpha = 0.86; tail(-6, 33, '#7d4d1c', L * 0.7); tail(10, 24, '#b27d2e', L * 0.86); c.globalAlpha = 1; tail(21, 6, '#f0cf86', L * 0.62); c.restore(); }
function lint(c, S, f) { const cx = S.ox + 817 * S.s, cy = S.top - 20; for (let i = 0; i < 46; i++) { const depth = 0.4 + rnd(i + 70) * 1.1, t = f / FPS; let x = rnd(i) * S.pw + Math.sin(t * 0.9 + i) * 10 + t * 9 * depth, y = S.ph * (0.34 + rnd(i + 30) * 0.6) + Math.cos(t * 0.8 + i * 2) * 8;
    if (f >= STOP) { const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy) + 40, k = (1 - Math.exp(-(f - STOP) / 7)) * 15000 / r; x += dx / r * Math.min(k, 95); y += dy / r * Math.min(k, 95) * 0.7; }
    c.beginPath(); c.ellipse(x, y, 1.6 * depth + 0.6, 1.2 * depth + 0.4, i, 0, 7); c.fillStyle = `rgba(255,232,190,${0.18 + 0.4 * rnd(i + 3)})`; c.fill(); }
  if (f >= STOP) { const d = f - STOP, k = 1 - Math.exp(-d / 5); for (let i = 0; i < 64; i++) { const s = i % 2 ? 1 : -1, a = rnd(i + 200), x = cx + s * (70 + k * (60 + a * 250)), y = S.top - 26 - k * (2 + rnd(i + 240) * 58) + d * d * 0.03 * a, r = (0.9 + rnd(i + 260) ** 2 * 3.2) * (1 + k * 0.5); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = `rgba(240,222,186,${0.6 * clamp(1 - d / 26) * (0.4 + a)})`; c.fill(); } } }

const FEET = { A: [[212, 286], [508, 648]], G: [[212, 286], [568, 700]], B: [[212, 286], [630, 676]], C: [[212, 270], [735, 870]], D: [[222, 268], [748, 912]], K: [[212, 296], [546, 718]], L: [[216, 282], [748, 926]], E: [[224, 286], [746, 912]], H: [[224, 284], [748, 916]], F: [[224, 286], [746, 910]], I: [[215, 290], [746, 910]], J: [[215, 290], [746, 910]] };
let dk; function desk(c, I, S, f) {               // the balance on the desk feels the stop too: its two pans swing and settle
  const im = I.desk; dk ||= document.createElement('canvas'); dk.width = im.width; dk.height = im.height; const g = dk.getContext('2d'), d = f - STOP, a = d < 0 ? 0 : 0.5 * Math.exp(-d / 15) * Math.sin(d * 0.55 + 0.5); g.drawImage(im, 0, 0);
  for (const [x, y, w, h, px, py, s] of [[424, 122, 72, 122, 459, 122, 1], [543, 128, 72, 116, 577, 128, 0.86]]) { g.clearRect(x, y, w, h); g.save(); g.translate(px, py); g.rotate(a * s); g.drawImage(im, x, y, w, h, x - px, y - py, w, h); g.restore(); }
  c.drawImage(dk, 946, S.top - 281 * 0.84, 616 * 0.96, 610 * 0.84); }
let tmp;
function paint(c, name, f, I) {
  const S = SET[name], cam = camera(S, f), n = at(f), im = I.d[n], r = I.rods[n], s = S.s;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, S.W, S.H); c.imageSmoothingQuality = 'high';
  const world = (p = 1) => c.setTransform(cam.z, 0, 0, cam.z, S.W / 2 - (S.pw / 2 + (cam.x - S.pw / 2) * p) * cam.z, S.H / 2 - (S.ph / 2 + (cam.y - S.ph / 2) * 1) * cam.z);
  world(); c.drawImage(I.bg, 0, 0, S.pw, S.ph);
  { const t = paint.far ||= document.createElement('canvas'); t.width = S.pw; t.height = S.ph; const g = t.getContext('2d'); g.save(); g.translate(S.pw / 2 + (cam.x - S.pw / 2) * 0.35, S.ph / 2 + (cam.y - S.ph / 2) * 0.25); g.scale(1.03, 1.03); g.drawImage(I.bg, -S.pw / 2, -S.ph / 2, S.pw, S.ph); g.restore(); g.globalCompositeOperation = 'destination-in'; g.drawImage(I.sky, 0, 0); c.drawImage(t, 0, 0); }
  // rain, only in the openings of the arches
  tmp ||= document.createElement('canvas'); tmp.width = S.pw; tmp.height = S.ph; const t = tmp.getContext('2d'); rain(t, S, f, true); rain(t, S, f, false); t.globalCompositeOperation = 'destination-in'; t.drawImage(I.sky, 0, 0); t.globalCompositeOperation = 'source-over'; c.drawImage(tmp, 0, 0);
  // the figure once, tinted by the hall's light, used for the body, its shadow and its reflection
  const fig = paint.fig ||= document.createElement('canvas'); fig.width = im.width; fig.height = im.height; const g = fig.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-atop'; const [fa, fb] = [FEET[n[0]][0][0] + 60, FEET[n[0]][1][1] + 60], hg = g.createLinearGradient(fa, 300, fb, 420); hg.addColorStop(0, 'rgba(255,176,84,.16)'); hg.addColorStop(0.42, 'rgba(80,66,60,.04)'); hg.addColorStop(1, 'rgba(16,34,44,.22)'); g.fillStyle = hg; g.fillRect(0, 0, fig.width, fig.height); const lg = g.createLinearGradient(0, 640, 0, 1080); lg.addColorStop(0, 'rgba(24,20,24,0)'); lg.addColorStop(1, 'rgba(20,15,18,.46)'); g.fillStyle = lg; g.fillRect(0, 0, fig.width, fig.height); g.globalCompositeOperation = 'source-over';
  const body = () => { c.translate(S.ox, S.fy); c.scale(s, s); c.translate(-60, -983 - 90); };
  const sil = paint.sil ||= document.createElement('canvas'); sil.width = im.width; sil.height = im.height; const q = sil.getContext('2d'); q.drawImage(im, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#120c0e'; q.fillRect(0, 0, sil.width, sil.height); q.globalCompositeOperation = 'source-over';
  if (name === 'wide') desk(c, I, S, f);
  // his reflection in the wet stone, his long shadow away from the light, and a dark touch under each sole
  c.save(); c.translate(S.ox, S.fy); c.scale(s, -0.42 * s); c.translate(-60, -983 - 90 + 4); c.globalAlpha = 0.12; c.filter = 'blur(3px)'; c.drawImage(fig, 0, 0); c.restore();
  c.save(); c.translate(S.ox, S.fy); c.transform(s, 0, -0.7 * s, -0.12 * s, 0, 0); c.translate(-60, -983 - 90 + 5); c.globalAlpha = 0.62; c.filter = 'blur(1.6px)'; c.drawImage(sil, 0, 0); c.restore();
  c.fillStyle = 'rgba(12,8,9,.62)'; for (const [a, b] of FEET[n[0]]) { c.beginPath(); c.ellipse(S.ox + (a + b) / 2 * s + 5, S.fy - 1, (b - a) / 2 * s + 5, 5.5, 0, 0, 7); c.fill(); }
  ledger(c, S, f);
  { const gap = clamp((541 - r[3]) / 150); if (r[2] > 700 && f >= 26) { c.fillStyle = `rgba(30,12,10,${0.7 * (1 - gap)})`; c.beginPath(); c.ellipse(S.ox + (r[2] + 3 + gap * 30) * s, S.top - 35, 40 + gap * 26, 3.2, 0, 0, 7); c.fill(); } }     // the stamp's shadow on the page: small and dark means close
  c.save(); body(); c.translate(60, 90); dropBehind(c, S, f); c.translate(-60, -90); c.drawImage(fig, 0, 0); c.translate(60, 90); smear(c, f); stampHead(c, r); drop(c, f, r); c.restore();
  if (f >= 28 && f < 40) { const d = f - 28, x = S.ox + 214 * s, y = S.fy; for (let i = 0; i < 9; i++) { const q = (1 - Math.exp(-d / 3)) * (18 + rnd(i + 80) * 46); c.beginPath(); c.arc(x - 8 - q, y - 2 - rnd(i + 90) * 16 * (q / 40), 1.4 + rnd(i + 95) * 2.4, 0, 7); c.fillStyle = `rgba(226,206,170,${0.55 * (1 - d / 12)})`; c.fill(); } }     // the back shoe is dragged along
  lint(c, S, f);
  // for two frames of the stop the hall falls dark around the hands, then comes back. No white flash anywhere
  const d = f - STOP; if (d >= 0) { const a = 0.34 * Math.exp(-d / 5) + 0.10 * clamp(d / 20), x = S.ox + 640 * s, y = S.fy - 480 * s, rg = c.createRadialGradient(x, y, 190 * s, x, y, 900 * s); rg.addColorStop(0, 'rgba(8,12,18,0)'); rg.addColorStop(1, `rgba(8,12,18,${a})`); c.fillStyle = rg; c.fillRect(-50, -50, S.pw + 100, S.ph + 100); }
}
const img = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('missing ' + u)); i.src = u; });
async function load(name, base = 'assets/') { const names = SHEET.map((x) => x[0]), rods = window.RODS, all = await Promise.all(names.map((n) => img(`${base}d/${n}.png`))); return { d: Object.fromEntries(names.map((n, i) => [n, all[i]])), rods, bg: await img(`${base}${name}.jpg`), sky: await img(`${base}${name}-sky.png`), desk: name === 'wide' ? await img(`${base}desk.png`) : null }; }
window.HARDSHOT = { FPS, N, STOP, SHEET, SET, at, paint, load };
})();
