// The book film's frame rate on the real graphics card, no window: three plays at each size, pressed at random all the way through.
//   node scripts/book-rate.mjs [port]
import { chromium } from '@playwright/test';
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
for (const [width, height, deviceScaleFactor] of [[1440, 900, 1], [390, 844, 3]]) {
  const p = await (await b.newContext({ viewport: { width, height }, deviceScaleFactor })).newPage(); await p.goto(`http://localhost:${process.argv[2] || 3100}/lab/book`); await p.waitForSelector('.bkf[data-live]', { timeout: 30000 });
  const gpu = await p.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'), e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?'; });
  for (let i = 0; i < 3; i++) { if (i) await p.evaluate(() => window.__book.replay()); for (let k = 0; k < 19; k++) { await p.mouse.move(width * (0.2 + 0.6 * Math.random()), height * (0.2 + 0.6 * Math.random())); await p.mouse.down(); await p.waitForTimeout(250); await p.mouse.up(); await p.waitForTimeout(350); } }
  const slow = await p.evaluate(() => window.__book.gaps.map((g, i) => [g, window.__book.when[i]]).filter(([g]) => g > 25).map(([g, t]) => `${g.toFixed(0)} ms at ${t.toFixed(2)} s`)), g = (await p.evaluate(() => window.__book.gaps)).sort((x, y) => x - y), sum = g.reduce((x, y) => x + y, 0), at = (q) => g[Math.floor(g.length * q)].toFixed(1);
  console.log(`${width}x${height} @${deviceScaleFactor}: ${(1000 * g.length / sum).toFixed(1)} fps over ${g.length} frames; gap median ${at(0.5)}, 95% ${at(0.95)}, 99% ${at(0.99)}, worst ${g.at(-1).toFixed(1)} ms; over 20 ms: ${g.filter((x) => x > 20).length}; ${gpu}${slow.length ? '; slow: ' + slow.join(', ') : ''}`); await p.close();
}
await b.close();
