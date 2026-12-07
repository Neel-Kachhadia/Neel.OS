// JS bytes (gzip) at three points of a visit: first load (page loaded, 4 s idle, no scroll), + the next room prefetched (scrolled to
// the intro's end, 4 s idle), and the full visit (to the end of the page, the poster made). Headless is fine: bytes only.
// Needs the production server on :3100.  usage: node scripts/bytes.mjs [width=390|1440] [tier=high]
import { chromium, devices } from '@playwright/test';
import { gzipSync } from 'node:zlib';

const [w = '390', tier = 'high'] = process.argv.slice(2);
const vp = w === '390' ? { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } : { viewport: { width: 1440, height: 900 } };
const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--use-angle=swiftshader'] });
const page = await (await browser.newContext(vp)).newPage(), gz = new Map();
const js = async () => {
  const urls = await page.evaluate(() => [...new Set(performance.getEntriesByType('resource').map((e) => e.name).filter((n) => /\.js(\?|$)/.test(n)))]);
  for (const u of urls) if (!gz.has(u)) gz.set(u, gzipSync(await (await page.request.get(u)).body()).length);
  return { files: urls.length, kb: +(urls.reduce((a, u) => a + gz.get(u), 0) / 1024).toFixed(1) };
};
await page.goto(`http://localhost:3100/?tier=${tier}`, { waitUntil: 'load' }); await page.waitForTimeout(4000);
const first = await js();
await page.evaluate(() => scrollTo(0, innerHeight * 0.9)); await page.waitForTimeout(4000);
const next = await js();
for (let y = 0; y < 160 && await page.evaluate(() => scrollY + innerHeight < document.documentElement.scrollHeight - 2); y++) { await page.evaluate(() => scrollBy(0, innerHeight * 0.6)); await page.waitForTimeout(80); }
await page.waitForLoadState('networkidle');
await page.getByRole('button', { name: 'Make the poster' }).click(); await page.waitForTimeout(800);
const full = await js();
console.log(JSON.stringify({ width: +w, tier, first, next, full }));
await browser.close();
