// "The Third Witness": the pose guide for his painted walk. One full stride of the recorded walk (CMU 91_18, art/film-second/MOTION.md) on our own figure,
// seen from the front, eight moments on one sheet, 4 across and 2 down.   node scripts/witness/walk-ref.mjs out.png [t0 period]
// BIG=k (0..3): four large ones on a sheet, moments k, k+4, k+8, k+12 of sixteen, so that every sheet holds the whole stride.  HALF=1: the eight
// moments between the eight.
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../', import.meta.url)), [out, t0 = '0.6', per = '0'] = process.argv.slice(2), MIME = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2' };
const srv = createServer(async (q, r) => { try { const p = decodeURIComponent(q.url.split('?')[0]).replace('/film-lab/', ''); if (p.includes('..')) throw 0; const b = await readFile(join(root, p)); r.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(0);
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await browser.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message));
await p.goto(`http://localhost:${srv.address().port}/film-lab/mockups/film/second.html`); const BIG = process.env.BIG ? +process.env.BIG : -1, HALF = process.env.HALF ? 0.5 : 0; await p.evaluate((h) => start(384, h, 2), BIG < 0 ? 512 : 1024);
const res = await p.evaluate(async ([t0, per, clip, BIG, HALF]) => {
  const S2 = Second, Q = Ink, C = film.R.cast, mv = S2.moves[clip], dur = (mv.k - 1) / mv.fps, ank = (t) => { const b = Bones.solve(S2.move(clip, t).pose); return b[13][13] - b[16][13]; };
  // the stride's own length: where the ankles' heights agree with themselves again
  const s = []; for (let t = 0; t < dur; t += 0.02) s.push(ank(t)); let best = [9, 1]; if (!per) for (let k = 40; k < 90; k++) { let e = 0, n = 0; for (let i = 0; i + k < s.length; i++) { e += (s[i] - s[i + k]) ** 2; n++; } if (n > 40 && e / n < best[0]) best = [e / n, k * 0.02]; } const P = per || best[1];
  const g = document.createElement('canvas'); g.width = 1536; g.height = 1024; const x = g.getContext('2d'); x.fillStyle = '#ff00ff'; x.fillRect(0, 0, 1536, 1024);
  for (let i = 0; i < (BIG < 0 ? 8 : 4); i++) { const q = S2.move(clip, t0 + P * (BIG < 0 ? (i + HALF) / 8 : (BIG + i * 4) / 16)), B = Bones.solve(q.pose), f = C.him, pel = B[0], yaw = Math.atan2(-pel[8], -pel[10]) - Math.PI, W = Q.M(Q.RY(-Math.atan2(-pel[8] * -1, -pel[10] * -1)), Q.T(-pel[12], 0, -pel[14]));
    film.frame(0, (R, T, env) => { env.cam = [0, 1.2, -14, 0, 0.93, 0, BIG < 0 ? 7.9 : 8.7, 0]; env.key = [0.62, 0.6, -0.5]; env.shR = 2.5; env.shAt = [0, 1, 0]; env.rain = 0; env.wet = 0; env.fog = [90, 190, 0]; env.sky = '#ff00ff'; env.w = 0; env.grade = Q.grade(); const id = { id: 100 }, sk = (c) => ({ ...id, bones: Bones.skinTo(c.bind, B) });
      R.draw(f.mesh, W, sk(f)); R.draw(C.him_fresh.mesh, W, { ...sk(C.him_fresh), line: -1 }); for (const k of ['himEyes', 'himIris']) if (C[k]) R.draw(C[k].mesh, W, sk(C[k])); R.draw(C.himSpecs.mesh, Q.M(W, B[4], Q.T(0, 0.082, -0.102)), { id: 248, bones: C.himSpecs.still }); for (const [s, k] of [['R', 7], ['L', 10]]) { const h = C['fist' + s] || C['rest' + s] || C['open' + s]; if (h) R.draw(h.mesh, Q.M(W, B[k]), { id: 251, bones: h.still }); } }, {});
    x.drawImage(document.getElementById('c'), (i % 4) * 384, BIG < 0 ? (i >> 2) * 512 : 0, 384, BIG < 0 ? 512 : 1024); }
  return { png: g.toDataURL('image/png').split(',')[1], P, dur, keys: Object.keys(C).filter((k) => /[RL]$|him/.test(k)), moves: Object.keys(S2.moves) }; }, [+t0, +per, process.env.CLIP || 'walk', BIG, HALF]);
await writeFile(out, Buffer.from(res.png, 'base64')); delete res.png; console.log(JSON.stringify(res)); await browser.close(); srv.close();
