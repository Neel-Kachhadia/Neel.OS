// Displayed frames of the book film: the browser's own frame times (requestAnimationFrame's stamp), next to the film's work per frame. An empty page first, to know what this PC does by itself.
//   node scripts/book-frames.mjs [port] [plays]
import { chromium } from '@playwright/test';
const port = process.argv[2] || 3100, plays = +(process.argv[3] || 2), b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const line = (g) => { const s = g.map((x) => x[0]).sort((x, y) => x - y), at = (q) => s[Math.floor(q * (s.length - 1))].toFixed(1); return `${(1000 * s.length / s.reduce((x, y) => x + y, 0)).toFixed(1)} fps, ${s.length} frames, 95% ${at(0.95)}, 99% ${at(0.99)}, worst ${at(1)} ms; over 20: ${s.filter((x) => x > 20).length}; over 34: ${g.filter((x) => x[0] > 34).map((x) => `${x[0].toFixed(0)} at ${x[1].toFixed(2)} s`).join(', ') || 'none'}`; };
const count = () => { const g = (window.__g = []); let l = 0; const f = (n) => { if (l) g.push([n - l, window.__book ? window.__book.score.t : 0]); l = n; const a = document.getElementById('a'); if (a) a.style.transform = `translateX(${n % 500}px)`; requestAnimationFrame(f); }; requestAnimationFrame(f); };
for (const [width, height, deviceScaleFactor] of [[1440, 900, 1], [390, 844, 3]]) {
  const c = await b.newContext({ viewport: { width, height }, deviceScaleFactor }), e = await c.newPage(); await e.setContent('<div id="a" style="width:99px;height:99px;background:red"></div>'); await e.evaluate(count); await e.waitForTimeout(6000); console.log(`${width}x${height} empty page: ${line(await e.evaluate(() => window.__g))}`); await e.close();
  const p = await c.newPage(); await p.goto(`http://localhost:${port}/lab/book`); await p.waitForFunction(() => window.__book?.gaps.length > 0, null, { timeout: 30000, polling: 5 }); await p.evaluate(count);
  await p.evaluate(() => { const s = window.__book.stage, o = s.draw.bind(s); window.__w = []; s.draw = (...a) => { const t = performance.now(); o(...a); window.__w.push([performance.now() - t, window.__book.score.t]); }; });
  for (let i = 0; i < plays; i++) { if (i) await p.evaluate(() => window.__book.replay()); for (let k = 0; k < 19; k++) { await p.mouse.move(width * (0.2 + 0.6 * Math.random()), height * (0.2 + 0.6 * Math.random())); await p.mouse.down(); await p.waitForTimeout(250); await p.mouse.up(); await p.waitForTimeout(370); } }
  console.log(`${width}x${height} film: ${line(await p.evaluate(() => window.__g))}`); console.log(`${width}x${height} its work: ${line(await p.evaluate(() => window.__w)).replace(/^\S+ fps, /, '')}`); await c.close();
}
await b.close();
