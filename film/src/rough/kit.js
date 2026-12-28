// The rough films' drawing kit: simple people built from joints, moved on twos. 1280x720, 24 frames a second.
export const W = 1280, H = 720, INK = '#1d1b22', RED = '#b3261e', PAPER = '#efe2c2', SKIN = '#b9794f';
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const E = {
  l: (t) => t, io: (t) => t * t * (3 - 2 * t), in: (t) => t * t * t, out: (t) => 1 - (1 - t) ** 3,
  back: (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2, hold: () => 0,
};
const mix = (a, b, t) => typeof a === 'number' ? a + (b - a) * t : Array.isArray(a) ? a.map((v, i) => mix(v, b[i], t)) : typeof a === 'object' ? Object.fromEntries(Object.keys({ ...a, ...b }).map((k) => [k, k in a && k in b ? mix(a[k], b[k], t) : (k in b ? b[k] : a[k])])) : t < 1 ? a : b;
/** keys: [frame, value, ease into it] ; missing fields of a pose carry over from the key before */
export function key(f, keys) {
  const k = keys.map((x) => [...x]); for (let i = 1; i < k.length; i++) if (k[i][1] && typeof k[i][1] === 'object' && !Array.isArray(k[i][1])) k[i][1] = { ...k[i - 1][1], ...k[i][1] };
  if (f <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (f <= k[i][0]) return mix(k[i - 1][1], k[i][1], (E[k[i][2] || 'io'])(clamp((f - k[i - 1][0]) / (k[i][0] - k[i - 1][0]))));
  return k[k.length - 1][1];
}
export const twos = (f) => f - (f % 2);
export const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export function poly(c, pts, fill, line = INK, w = 3) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); } }
export function blob(c, x, y, rx, ry, fill, line = INK, w = 3, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, 7); if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = w; c.stroke(); } }
export function path(c, pts, col, w, cap = 'round') { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.strokeStyle = col; c.lineWidth = w; c.lineCap = cap; c.lineJoin = 'round'; c.stroke(); }
export function curve(c, a, q, b, col, w) { c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...q, ...b); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); }
/** two bones from a to b; bend = +1 or -1 */
export function joint(a, b, l1, l2, bend) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01), t = Math.atan2(dy, dx), k = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  return [[a[0] + Math.cos(t + bend * k) * l1, a[1] + Math.sin(t + bend * k) * l1], [a[0] + Math.cos(t) * d, a[1] + Math.sin(t) * d]];
}
let LW = 3; // the outline, in the person's own units, so it is 3 to 4 px at any size
function limb(c, a, b, l1, l2, bend, w, top, low) {
  const [m, e] = joint(a, b, l1, l2, bend);
  path(c, [a, m, e], INK, w + LW * 2); path(c, [a, m], top, w); path(c, [m, e], low, w * 0.86); return e;
}
/** r: head radius; g: gaze [-1..1, -1..1]; eye 0 shut .. 1 open .. 1.4 wide; brow -1 sad .. 1 angry; mouth: smile -1..1; open 0..1 */
export function head(c, x, y, r, o) {
  const { turn = 0.4, tilt = 0, eye = 1, brow = 0, mouth = 0, open = 0, g = [0, 0], who = 'girl', back = 0, sway = 0 } = o, L = Math.max(LW * 0.55, r * 0.028);
  c.save(); c.translate(x, y); c.rotate(tilt);
  if (who === 'girl') for (const s of [-1, 1]) { const bx = s * r * 0.8 - turn * r * 0.45; curve(c, [bx, r * 0.3], [bx + s * r * 0.35 - sway * r * 0.5, r * 0.9], [bx + s * r * 0.1 - sway * r, r * 1.55], INK, r * 0.3); blob(c, bx + s * r * 0.1 - sway * r, r * 1.55, r * 0.2, r * 0.16, RED, INK, L); }
  if (!back) for (const s of [-1, 1]) if (s < 0 || turn < 0.3) blob(c, s * r * 0.9, r * 0.12, r * 0.15, r * 0.22, SKIN, INK, L);
  blob(c, 0, 0, r * 0.92, r, SKIN, INK, L * 1.2);
  
  const hair = who === 'merchant' ? '#8d8a88' : '#17141a';
  c.beginPath(); c.arc(0, 0, r * 1.03, Math.PI * (back ? 0 : 1.0), Math.PI * (back ? 2 : 2.0)); if (!back) { c.quadraticCurveTo(r * (0.75 + turn * 0.1), -r * 0.35, r * (0.15 + turn * 0.5), -r * 0.5); c.quadraticCurveTo(-r * 0.6, -r * 0.45, -r * 1.02, r * 0.1); } c.closePath(); c.fillStyle = hair; c.fill(); c.strokeStyle = INK; c.lineWidth = L; c.stroke();
  if (who === 'merchant') { poly(c, [[-r * 1.15, -r * 0.35], [-r * 1.0, -r * 1.05], [0, -r * 1.35], [r * 1.0, -r * 1.05], [r * 1.15, -r * 0.35], [0, -r * 0.62]], '#d9c08c', INK, L * 1.2); path(c, [[-r, -r * 0.6], [r * 0.6, -r * 1.15]], RED, r * 0.12); }
  if (!back) {
    const ex = turn * r * 0.42;
    for (const s of [-1, 1]) {
      const cx = ex + s * r * 0.36, cy = r * 0.05, h = r * 0.24 * eye;
      if (eye < 0.15) curve(c, [cx - r * 0.17, cy], [cx, cy + (mouth > 0.3 ? -r * 0.18 : r * 0.08)], [cx + r * 0.17, cy], INK, L * 1.7);
      else { blob(c, cx, cy, r * 0.17, h, '#fffaf0', INK, L); c.save(); c.beginPath(); c.ellipse(cx, cy, r * 0.17, h, 0, 0, 7); c.clip(); blob(c, cx + g[0] * r * 0.09, cy + g[1] * r * 0.12, r * 0.11, r * 0.15, '#2b1a14', null); blob(c, cx + g[0] * r * 0.09 + r * 0.04, cy + g[1] * r * 0.12 - r * 0.06, r * 0.035, r * 0.035, '#fff', null); c.restore(); curve(c, [cx - r * 0.19, cy - h * 0.6], [cx, cy - h * 1.35], [cx + r * 0.19, cy - h * 0.6], INK, L * 1.9); }
      path(c, [[cx - s * r * 0.16, cy - r * 0.42 + brow * r * 0.12 - (eye > 1.1 ? r * 0.08 : 0)], [cx + s * r * 0.17, cy - r * 0.42 - brow * r * 0.1 - (eye > 1.1 ? r * 0.08 : 0)]], hair, L * 2.4);
    }
    path(c, [[ex + r * 0.1, r * 0.22], [ex + r * 0.15, r * 0.32], [ex + r * 0.04, r * 0.34]], INK, L);
    const my = r * 0.58, mw = r * 0.28;
    if (open > 0.05) { c.beginPath(); c.moveTo(ex - mw, my - mouth * r * 0.1); c.quadraticCurveTo(ex, my + r * 0.05, ex + mw, my - mouth * r * 0.1); c.quadraticCurveTo(ex, my + r * 0.62 * open, ex - mw, my - mouth * r * 0.1); c.fillStyle = '#5b1a18'; c.fill(); c.strokeStyle = INK; c.lineWidth = L * 1.2; c.stroke(); }
    else curve(c, [ex - mw, my - mouth * r * 0.12], [ex, my + mouth * r * 0.2], [ex + mw, my - mouth * r * 0.12], INK, L * 1.6);
    if (who === 'merchant') { curve(c, [ex - r * 0.4, r * 0.52], [ex - r * 0.1, r * 0.36], [ex, r * 0.44], '#77736f', r * 0.13); curve(c, [ex + r * 0.4, r * 0.52], [ex + r * 0.1, r * 0.36], [ex, r * 0.44], '#77736f', r * 0.13); }
  }
  c.restore();
}
/** A person. All points in the person's own units: feet on y = 0, up is minus, a grown man is 100 high. face: +1 looks right. */
export function person(c, X, Y, s, p, o) {
  const { who = 'girl', face = 1, h = 1 } = o; LW = 4 / s; c.save(); c.translate(X, Y); c.scale(s * face, s);
  const hip = p.hip, ch = p.chest, w = 8 * h, up = { girl: '#e9d9a8', boy: '#7d9aa0', clerk: '#ece3cf', merchant: '#3f4a4d' }[who], leg = { girl: SKIN, boy: '#5b4a3c', clerk: '#5a4636', merchant: '#e6dcc6' }[who];
  const sh = [ch[0], ch[1] + 3 * h], al = 17 * h, ll = 25 * h, sleeve = who === 'girl' || who === 'boy' ? SKIN : up;
  limb(c, [sh[0] + 3, sh[1]], p.hf || [sh[0] + 6, sh[1] + 30 * h], al, al, p.bf ?? 1, w * 0.8, up, sleeve);
  const f2 = limb(c, [hip[0] + 2, hip[1]], p.ff, ll, ll, p.kf ?? -1, w * 1.15, leg, who === 'boy' ? SKIN : leg); poly(c, [[f2[0] - 3, f2[1] - 3], [f2[0] + 10 * h, f2[1]], [f2[0] - 4, f2[1] + 1]], SKIN, INK, LW);
  const f1 = limb(c, [hip[0] - 2, hip[1]], p.fn, ll, ll, p.kn ?? -1, w * 1.25, leg, who === 'boy' ? SKIN : leg); poly(c, [[f1[0] - 3, f1[1] - 3], [f1[0] + 10 * h, f1[1]], [f1[0] - 4, f1[1] + 1]], SKIN, INK, LW);
  const dx = ch[0] - hip[0], dy = ch[1] - hip[1], d = Math.hypot(dx, dy) || 1, n = [-dy / d, dx / d], b = 9.5 * h, sk = p.skirt || 0;
  if (who === 'girl') poly(c, [[ch[0] - n[0] * b * 0.8, ch[1] - n[1] * b * 0.8], [ch[0] + n[0] * b * 0.8, ch[1] + n[1] * b * 0.8], [hip[0] + n[0] * b * 1.5 + dx * -0.35 + sk, hip[1] + n[1] * b * 1.5 - dy * 0.42], [hip[0] - n[0] * b * 1.5 - dx * 0.35 + sk, hip[1] - n[1] * b * 1.5 - dy * 0.42]], up, INK, LW);
  else poly(c, [[ch[0] - n[0] * b, ch[1] - n[1] * b], [ch[0] + n[0] * b, ch[1] + n[1] * b], [hip[0] + n[0] * b * 0.95 - (who === 'merchant' ? dx * 0.6 : 0), hip[1] + n[1] * b * 0.95 + 3 - (who === 'merchant' ? dy * 0.7 : 0)], [hip[0] - n[0] * b * 0.95 - (who === 'merchant' ? dx * 0.6 : 0), hip[1] - n[1] * b * 0.95 + 3 - (who === 'merchant' ? dy * 0.7 : 0)]], up, INK, LW);
  if (who === 'clerk') poly(c, [[ch[0] - n[0] * b * 0.95, ch[1] + 1 - n[1] * b], [ch[0] + n[0] * b * 0.95, ch[1] + 1 + n[1] * b], [hip[0] + n[0] * b, hip[1] + n[1] * b], [hip[0] - n[0] * b, hip[1] - n[1] * b]], '#2f4a3c', INK, LW);
  const hd = p.head || [ch[0] + dx * 0.3, ch[1] - 13 * h]; path(c, [ch, hd], INK, 4.5 * h + LW * 2); path(c, [ch, hd], SKIN, 4.5 * h);
  head(c, hd[0], hd[1], (who === 'girl' || who === 'boy' ? 12.5 : 10.5) * (h < 1 ? 0.92 : 1), { who, ...p.f });
  const e = limb(c, [sh[0] - 3, sh[1]], p.hn || [sh[0], sh[1] + 32 * h], al, al, p.bn ?? 1, w * 0.85, up, sleeve); blob(c, e[0], e[1], 3.6 * h, 3.6 * h, SKIN, INK, LW);
  c.restore(); LW = 3; return [X + e[0] * s * face, Y + e[1] * s];
}
/** A big hand seen from above or the side: a palm, four fingers and a thumb. curl 0 flat .. 1 fist */
export function hand(c, x, y, s, rot, curl = 0.3, cuff = '#ece3cf', flip = 1) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s * flip);
  path(c, [[-150, 0], [-44, 0]], INK, 50); path(c, [[-150, 0], [-46, 0]], SKIN, 43); path(c, [[-190, 0], [-110, 0]], INK, 66); path(c, [[-190, 0], [-112, 0]], cuff, 58);
  poly(c, [[-50, -24], [4, -29], [12, 26], [-48, 24]], SKIN, INK, 4);
  for (let i = 0; i < 4; i++) { const fy = -22 + i * 15, l = [38, 45, 42, 32][i], m = [6 + l * 0.55, fy], t = [m[0] + l * 0.6 * Math.cos(curl * 2.4), m[1] + l * 0.6 * Math.sin(curl * 2.4)]; path(c, [[4, fy], m, t], INK, 17); path(c, [[2, fy], m, t], SKIN, 12); }
  path(c, [[-30, 18], [-4, 42], [22, 40 - curl * 14]], INK, 19); path(c, [[-30, 16], [-4, 42], [22, 40 - curl * 14]], SKIN, 14); c.restore();
}
/** Bombay from a height: domes, a clock tower, mill chimneys, flat roofs and the harbour. n = 0 day .. 1 night */
export function city(c, y, n = 0, off = 0) {
  const day = ['#f3e3b8', '#cfd8cf', '#c9b48a', '#b39a6c'], night = ['#131c2e', '#1c2a40', '#18222f', '#10161f'], m = (i) => { const a = day[i].match(/\w\w/g).map((v) => parseInt(v, 16)), b = night[i].match(/\w\w/g).map((v) => parseInt(v, 16)); return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * n)).join()})`; };
  c.fillStyle = m(0); c.fillRect(0, 0, W, H); c.fillStyle = m(1); c.fillRect(0, y - 70, W, 90);
  for (let l = 0; l < 2; l++) for (let i = -1; i < 17; i++) {
    const x = i * 88 + off * (0.4 + l * 0.6) + l * 37, h = 45 + rnd(i + l * 40) * 75, t = Math.floor(rnd(i * 3 + l * 7) * 6), by = y + l * 30; c.fillStyle = m(2 + l); c.fillRect(x, by - h, 70, h + 200); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(x, by - h, 70, h + 200);
    if (t === 0) { c.beginPath(); c.arc(x + 35, by - h, 26, Math.PI, 0); c.fill(); c.stroke(); path(c, [[x + 35, by - h - 26], [x + 35, by - h - 42]], INK, 3); }
    if (t === 1) { c.fillRect(x + 22, by - h - 70, 26, 72); c.strokeRect(x + 22, by - h - 70, 26, 72); poly(c, [[x + 18, by - h - 70], [x + 52, by - h - 70], [x + 35, by - h - 98]], m(2 + l), INK, 2); blob(c, x + 35, by - h - 48, 8, 8, n > 0.5 ? '#f2cf7a' : '#fff6de', INK, 2); }
    if (t === 2) { c.fillRect(x + 26, by - h - 90, 13, 92); c.strokeRect(x + 26, by - h - 90, 13, 92); }
    for (let k = 0; k < 6; k++) { const wx = x + 9 + (k % 3) * 20, wy = by - h + 12 + Math.floor(k / 3) * 26; c.fillStyle = n > 0.4 ? '#0b1018' : '#8a7550'; c.fillRect(wx, wy, 10, 14); }
  }
}
export function name(c, x, y, s, col = INK, align = 'center') { c.fillStyle = col; c.textAlign = align; c.font = `400 ${64 * s}px "Rozha One", serif`; c.fillText('NEEL KACHHADIA', x, y); c.font = `500 ${27 * s}px "Mukta", sans-serif`; c.fillText('Backend and AI Engineer', x, y + 38 * s); }
export function shake(f, at, n, a) { const t = f - at; if (t < 0 || t > n) return [0, 0]; const k = a * (1 - t / n); return [(rnd(f * 3.1) - 0.5) * 2 * k, (rnd(f * 7.7) - 0.5) * 2 * k]; }
