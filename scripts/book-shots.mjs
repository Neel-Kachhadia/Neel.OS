// Pictures and recordings of the book film, no window, the real graphics card, the film's own clock stepped frame by frame.
//   node scripts/book-shots.mjs sheet <out.jpg> wide|tall [glb] [t,t,...]     a contact sheet
//   node scripts/book-shots.mjs art - wide|tall     the first picture (wide) and the six stills, into public/lab/book (then scripts/book-art.py webp)
//   node scripts/book-shots.mjs rec <out.mp4> wide|tall [glb] [from] [to] [fps] [slow]
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
const [mode, out, shape, glb = '', ...a] = process.argv.slice(2), base = process.env.BASE || 'http://localhost:3200', size = shape === 'tall' ? { width: 390, height: 844 } : { width: 1440, height: 900 };
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await (await b.newContext({ viewport: size, deviceScaleFactor: shape === 'tall' ? 2 : 1 })).newPage();
p.on('console', (m) => { if (/error|warn/.test(m.type())) console.log('page:', m.text().slice(0, 300)); }); p.on('pageerror', (e) => console.log('page error:', String(e.stack).slice(0, 600)));
await p.goto(`${base}/lab/book?hold${glb ? '&glb=' + glb : ''}`); await p.waitForFunction(() => window.__book && document.querySelector('.bkf[data-live]'), null, { timeout: 25000 });
await p.addStyleTag({ content: '.bkf-bar,nextjs-portal{display:none!important}' });
const dir = join(tmpdir(), 'book-' + process.pid); mkdirSync(dir, { recursive: true }); const run = (c, x) => new Promise((ok, no) => { const q = spawn(c, x, { stdio: ['ignore', 'ignore', 'pipe'] }); let e = ''; q.stderr.on('data', (d) => (e += d)); q.on('close', (n) => (n ? no(new Error(e.slice(-600))) : ok())); });
// LABEL=1 writes the time in a corner of each picture (for the judges' sheets)
if (process.env.LABEL) await p.evaluate(() => { const d = document.createElement('div'); d.id = 'clock'; d.style.cssText = 'position:fixed;left:0;top:0;z-index:9;padding:.12em .4em;background:#111;color:#fff;font:700 ' + (innerWidth < 600 ? 38 : 60) + 'px/1.2 sans-serif'; document.body.append(d); });
const snap = async (t, i, dt) => { if (process.env.LABEL) await p.evaluate((x) => { document.getElementById('clock').textContent = x.toFixed(2) + ' s'; }, t); await p.evaluate(([t, dt]) => new Promise((r) => { window.__book.seek(t, dt); requestAnimationFrame(() => r()); }), [t, dt]); writeFileSync(join(dir, String(i).padStart(4, '0') + '.jpg'), await p.screenshot({ type: 'jpeg', quality: 92 })); };
if (mode === 'art') { const o = process.env.ART || 'art/book-film/raw/'; if (shape === 'wide') { await p.evaluate(() => { document.querySelector('.bkf-words').style.opacity = 0; window.__book.seek(-1.5); }); await p.waitForTimeout(100); const h = await p.evaluate(() => document.querySelector('.bkf-first').getBoundingClientRect().toJSON()); await p.screenshot({ path: o + 'first.png', clip: { x: h.x, y: h.y, width: h.width, height: h.height } }); }
  for (const [i, t] of [2.42, 3.42, 4.5, 5.36, 6.42, 8.7].entries()) { await snap(t, i, 0); await p.screenshot({ path: `${o}still-${shape}-${i + 1}.png` }); } }
else if (mode === 'sheet') { const ts = (a[0] || '-0.62,0.3,0.9,1.2,1.6,1.8,2.35,2.5,3.2,3.4,3.7,4.2,4.6,4.85,5.0,5.17,5.5,5.8,6.25,6.45,6.8,7.1,7.3,8').split(',').map(Number), n = ts.length, cols = +(a[1] || (shape === 'tall' ? 8 : 4)), w = +(a[2] || (shape === 'tall' ? 240 : 480)); for (let i = 0; i < n; i++) await snap(ts[i], i, 0);
  await run('ffmpeg', ['-y', '-framerate', '1', '-i', join(dir, '%04d.jpg'), '-vf', `scale=${w}:-1,tile=${cols}x${Math.ceil(n / cols)}:padding=6:color=0x222222`, '-frames:v', '1', '-q:v', '3', out]); }
else { const from = +(a[0] ?? -1.5), to = +(a[1] ?? 7), fps = +(a[2] ?? 60), slow = +(a[3] ?? 1), n = Math.round((to - from) * fps * slow); for (let i = 0; i <= n; i++) await snap(from + i / fps / slow, i, 1 / fps / slow); await run('ffmpeg', ['-y', '-framerate', String(fps), '-i', join(dir, '%04d.jpg'), '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', out]); }
rmSync(dir, { recursive: true, force: true }); console.log('wrote', out); await b.close();
