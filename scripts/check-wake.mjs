// The upgrade from the opening paintings to the live engine at the visitor's first interaction, on the real GPU (headed Chrome, Auto).
// At 1440 (a mouse move) and 390 (Pixel 7, a touch then a scroll): before it, no WebGL context; after it, the intro drawn by WebGL.
// Every frame from the interaction until the scene is on the GPU (+1 s) is timed, from the engine's frames and long tasks.
// Passes when no frame is over 100 ms. Needs the production server on :3100.  usage: [CHROME_PATH=…] node scripts/check-wake.mjs [runs=3]
import { devices } from '@playwright/test';
import { launch } from './browser.mjs';

const runs = +(process.argv[2] ?? 3), browser = await launch(['--ignore-gpu-blocklist']), out = [];
const setups = [
  ['1440', { viewport: { width: 1440, height: 900 } }, async (p) => { await p.mouse.move(700, 450); await p.mouse.move(760, 470, { steps: 8 }); }],
  ['390', { ...devices['Pixel 7'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 2.625 }, async (p) => { await p.touchscreen.tap(195, 300); await p.evaluate(() => scrollBy(0, 40)); }],
];
for (const [w, opts, act] of setups) for (let i = 0; i < runs; i++) {
  const ctx = await browser.newContext(opts), page = await ctx.newPage();
  await page.goto('http://localhost:3100/', { waitUntil: 'load' }); await page.waitForTimeout(3000);
  const before = await page.evaluate(() => ({ gl: !!window.__engine.gl, tier: document.documentElement.dataset.tier }));
  await page.evaluate(() => { window.__long = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__long.push(Math.round(e.duration)))).observe({ type: 'longtask' }); window.__mark = performance.now(); });
  await act(page);
  await page.waitForFunction(() => document.querySelector('[data-stage="intro"]')?.dataset.gl === 'on' || document.documentElement.dataset.tier === 'lite', null, { timeout: 10000 });
  const ready = await page.evaluate(() => performance.now() - window.__mark); await page.waitForTimeout(1000);
  const r = await page.evaluate(() => { const f = window.__engine.frames.filter((t) => t >= window.__mark), d = f.slice(1).map((t, i) => t - f[i]).sort((a, b) => a - b);
    return { tier: document.documentElement.dataset.tier, gl: document.querySelector('[data-stage="intro"]').dataset.gl ?? 'off', frames: d.length, max: +(d.at(-1) ?? 0).toFixed(1), over50: d.filter((x) => x > 50).length, long: window.__long }; });
  out.push(r.max); console.log(`${w} run ${i + 1}: before ${JSON.stringify(before)}  after tier ${r.tier}, intro on GPU ${r.gl} in ${Math.round(ready)} ms  longest frame ${r.max} ms  >50 ms ${r.over50}/${r.frames}  long tasks ${JSON.stringify(r.long)}`);
  await ctx.close();
}
await browser.close();
const worst = Math.max(...out);
console.log(worst <= 100 ? `PASS: longest frame ${worst} ms (limit 100)` : `FAIL: longest frame ${worst} ms (limit 100)`);
process.exit(worst <= 100 ? 0 : 1);
