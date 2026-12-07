// The ARTC moment that slowed at 390: the panel sliding up over the open room. Headed Chrome on the real GPU, Pixel 7 at 390,
// Auto tier, the same scroll as scripts/record.mjs. Passes when the frame-interval p95 over that phase is at most 20 ms.
// Needs the production server on :3100.  usage: [CHROME_PATH=…] node scripts/check-artc-390.mjs [runs=3]
import { devices } from '@playwright/test';
import { launch } from './browser.mjs';

const runs = +(process.argv[2] ?? 3), browser = await launch(['--ignore-gpu-blocklist']), out = [];
for (let i = 0; i < runs; i++) {
  const ctx = await browser.newContext({ ...devices['Pixel 7'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 2.625 }), page = await ctx.newPage();
  await page.goto('http://localhost:3100/', { waitUntil: 'load' }); await page.waitForTimeout(3000);
  const scroll = (to, ms) => page.evaluate(async ([to, ms]) => { const y0 = scrollY, y1 = to * innerHeight, t0 = performance.now(); await new Promise((ok) => { const f = (t) => { const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; scrollTo(0, y0 + (y1 - y0) * e); k < 1 ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f); }); }, [to, ms]);
  await scroll(1.45, 1600); await scroll(2.55, 2200);
  await page.evaluate(() => { window.__mark = performance.now(); });
  await scroll(2.7, 1800); await scroll(3.32, 600); await page.waitForTimeout(1500);
  const r = await page.evaluate(() => { const f = window.__engine.frames.filter((t) => t >= window.__mark), d = f.slice(1).map((t, i) => t - f[i]).sort((a, b) => a - b);
    return { tier: document.documentElement.dataset.tier, frames: d.length, p95: +d[Math.floor(d.length * 0.95)].toFixed(1), max: +d.at(-1).toFixed(1), over20: d.filter((x) => x > 20).length, prepares: window.__engine.prepares ?? null }; });
  out.push(r); console.log(`run ${i + 1}: tier ${r.tier}  p95 ${r.p95} ms  max ${r.max} ms  >20 ms ${r.over20}/${r.frames}  prepares ${JSON.stringify(r.prepares)}`);
  await ctx.close();
}
await browser.close();
const worst = Math.max(...out.map((r) => r.p95));
console.log(worst <= 20 ? `PASS: worst p95 ${worst} ms (limit 20)` : `FAIL: worst p95 ${worst} ms (limit 20)`);
process.exit(worst <= 20 ? 0 : 1);
