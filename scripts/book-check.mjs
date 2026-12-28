// Every single frame of the book film, measured, not looked at: his eyes stay clear, the page and the pole, the stamp and the copy, the
// story's order. No window. Fails (exit 1) on any fault.   BASE=http://localhost:3100 node scripts/book-check.mjs [wide|tall] [fps]
import { chromium } from '@playwright/test';
const base = process.env.BASE || 'http://localhost:3200', shape = process.argv[2] || 'wide', fps = +(process.argv[3] || 60), size = shape === 'tall' ? { width: 390, height: 844 } : { width: 1440, height: 900 };
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await (await b.newContext({ viewport: size })).newPage(); await p.goto(`${base}/lab/book?hold`); await p.waitForFunction(() => window.__book && document.querySelector('.bkf[data-live]'), null, { timeout: 25000 });
const rows = await p.evaluate(async (fps) => { const f = window.__book, end = 9.6, out = []; for (let i = 0; i <= Math.round(end * fps); i++) { const t = i / fps; f.seek(t, 1 / fps); out.push({ t, fall: f.score.fall, is: { ...f.score.story }, ...f.stage.measure() }); if (i % 60 === 0) await new Promise((r) => setTimeout(r)); } return out; }, fps); await b.close();
const F = 1 / 24, T = { open: 0.42, lift: 3.1, land: 5.02, hit: 5.3, up: 5.3 + 6 * F, tip: 6.12, down: 6.12 + 10 * F, thud: 6.12 + 22 * F, shut: 6.12 + 25 * F }, e = 1e-4, bad = [], say = (r, what) => bad.push(`${r.t.toFixed(3)} s: ${what}`);
/** how much of box a lies under box b, 0..1 */ const under = (a, b) => (b ? (Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]))) / ((a[2] - a[0]) * (a[3] - a[1])) : 0);
const most = { pole: [0, 0], first: [0, 0], copy: [0, 0] }; let small = [9, 0], gap = [9, 0], over = [-9, 0], cut = [9, 0];
for (const r of rows) {
  // (the late telegram runs in across his face, and his eyes go with it: about a quarter of a second, by design; after that nothing may hide them)
  if (r.t > 0.5 && r.t < T.down) for (const eye of r.eyes) { for (const k of ['pole', 'first', 'copy']) { const u = k === 'first' && r.t < 1 ? 0 : under(eye, r[k]); if (u > most[k][0]) most[k] = [u, r.t]; if (u > 0.02) say(r, `the ${k} covers ${(u * 100).toFixed(0)}% of an eye`); } if (eye[0] < 0 || eye[2] > 1 || eye[1] < 0) say(r, 'an eye leaves the picture'); }
  if (r.t > 0.5 && r.t < T.down) { const w = Math.min(1, r.head[2]) - Math.max(0, r.head[0]); if (w < small[0]) small = [w, r.t]; if (w < 0.28) say(r, `his head fills only ${(w * 100).toFixed(0)}% of the width`); }
  if (r.t > T.open + 0.1) { if (r.gap < gap[0]) gap = [r.gap, r.t]; if (r.gap < -0.03) say(r, `the page is ${(-r.gap).toFixed(3)} into the pole`); if (r.over > over[0]) over = [r.over, r.t]; if (r.over > 0.02) say(r, `something stands ${r.over.toFixed(3)} through the page`); }
  if (r.mark && r.t < T.up - e) say(r, 'the postmark shows before the stamp lifts'); if (r.t > T.up + 0.06 && !r.mark) say(r, 'no postmark');
  if (r.t >= T.hit - e && r.t <= T.up + e) { if (Math.abs(r.stampAt) > 0.05) say(r, `the stamp is ${r.stampAt.toFixed(3)} off the paper`); if (Math.abs(r.stampX) > 0.06) say(r, `the stamp is ${r.stampX.toFixed(3)} beside its mark`); }
  if (r.is.page !== 'up' && r.is.pole !== 'down') say(r, 'the page fell on a standing pole'); if (r.is.wedge === 'out' && r.t < T.hit) say(r, 'the wedge left before the hit'); if (r.t > T.land && r.t < T.tip) { const m = 1 - r.tray[2]; if (m < cut[0]) cut = [m, r.t]; if (m < -0.01 || r.tray[3] > 1.02) say(r, 'the tray leaves the picture'); }
}
const n = ([v, t], k = 3) => `${v.toFixed(k)} at ${t.toFixed(2)} s`;
console.log(`${shape}, ${rows.length} frames at ${fps}: most of an eye covered by the pole ${n(most.pole)}, by the telegram ${n(most.first)}, by the copy ${n(most.copy)}; his head fills at least ${n(small, 2)} of the width; page above the pole at least ${n(gap)}; highest thing against the page ${n(over)}; tray inside the right edge by ${n(cut)}`);
if (bad.length) { console.log(`${bad.length} faults:\n` + bad.slice(0, 20).join('\n')); process.exitCode = 1; } else console.log('no fault in any frame');
