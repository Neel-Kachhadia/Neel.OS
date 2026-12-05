// Long tasks during a steady scroll through the whole page, cold (empty cache) then warm (reload, same context).
// Headed Chrome on the real GPU; needs the production server on :3100.
// usage: [CHROME_PATH=…] [DISPLAY=…] node scripts/profile-scroll.mjs [tier=auto]   -> review/phase2/profile.json
import { devices } from '@playwright/test';
import { launch } from './browser.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';

const [tier = 'auto'] = process.argv.slice(2), base = 'http://localhost:3100/' + (tier === 'auto' ? '' : `?tier=${tier}`);
const VIEWPORTS = { 1440: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }, 390: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 2.625 } };
const browser = await launch(['--ignore-gpu-blocklist']);
const out = {};
for (const [w, vp] of Object.entries(VIEWPORTS)) {
  const ctx = await browser.newContext(vp), page = await ctx.newPage();
  await page.addInitScript(() => { window.__lt = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__lt.push({ ms: Math.round(e.duration), y: Math.round(scrollY / innerHeight * 10) / 10 }))).observe({ type: 'longtask' }); });
  for (const run of ['cold', 'warm']) {
    if (run === 'cold') await page.goto(base, { waitUntil: 'load' }); else await page.reload({ waitUntil: 'load' });
    await page.waitForTimeout(2500); await page.evaluate(() => { window.__lt = []; });
    // 1.2 screens a second, as a visitor flicking through
    const r = await page.evaluate(() => new Promise((ok) => { const end = document.documentElement.scrollHeight - innerHeight, t0 = performance.now(); const f = (t) => { const y = ((t - t0) / 1000) * 1.2 * innerHeight; scrollTo(0, Math.min(end, y)); y < end ? requestAnimationFrame(f) : ok(window.__lt); }; requestAnimationFrame(f); }));
    out[`${w} ${run}`] = { tier: await page.evaluate(() => document.documentElement.dataset.tier), count: r.length, maxMs: Math.max(0, ...r.map((x) => x.ms)), over100: r.filter((x) => x.ms > 100).length, tasks: r };
    const o = out[`${w} ${run}`]; console.log(`${w} ${run.padEnd(4)} tier ${o.tier}  long tasks ${o.count}  max ${o.maxMs} ms  >100 ms: ${o.over100}  ${r.filter((x) => x.ms > 60).map((x) => `${x.ms}@${x.y}`).join(' ')}`);
    await page.evaluate(() => scrollTo(0, 0));
  }
  await ctx.close();
}
mkdirSync(new URL('../review/phase2/', import.meta.url), { recursive: true });
writeFileSync(new URL('../review/phase2/profile.json', import.meta.url), JSON.stringify(out, null, 1));
await browser.close();
