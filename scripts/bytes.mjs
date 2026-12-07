// JS bytes (gzip) at three points of a visit: first load (every script requested before the first idle prefetch of a room's code),
// + the next room prefetched (page loaded, 4 s idle, no scroll), and the full visit (to the end of the page, the poster made).
// Headless is fine: bytes only.
// Needs the production server on :3100.  usage: node scripts/bytes.mjs [width=390|1440] [tier=high]
import { chromium, devices } from '@playwright/test';
import { gzipSync } from 'node:zlib';

const [w = '390', tier = 'high'] = process.argv.slice(2);
const vp = w === '390' ? { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } : { viewport: { width: 1440, height: 900 } };
const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--use-angle=swiftshader'] });
const page = await (await browser.newContext(vp)).newPage(), gz = new Map(), errors = [];
page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 300)));
const js = async (before = Infinity) => {
  const urls = await page.evaluate((before) => [...new Set(performance.getEntriesByType('resource').filter((e) => e.startTime < before).map((e) => e.name).filter((n) => /\.js(\?|$)/.test(n)))], before);
  for (const u of urls) if (!gz.has(u)) gz.set(u, gzipSync(await (await page.request.get(u)).body()).length);
  if (process.env.LIST) console.log(urls.map((u) => `${(gz.get(u) / 1024).toFixed(1)} ${u.split('/').pop()}`).join('  '));
  return { files: urls.length, kb: +(urls.reduce((a, u) => a + gz.get(u), 0) / 1024).toFixed(1) };
};
await page.goto(`http://localhost:3100/?tier=${tier}`, { waitUntil: 'load' }); await page.waitForTimeout(4000);
const prefetchAt = await page.evaluate(() => Math.min(Infinity, ...Object.values(window.__rooms?.fetch ?? {})));
const first = await js(prefetchAt), next = await js();
for (let y = 0; y < 160 && await page.evaluate(() => scrollY + innerHeight < document.documentElement.scrollHeight - 2); y++) { await page.evaluate(() => scrollBy(0, innerHeight * 0.6)); await page.waitForTimeout(80); }
await page.waitForLoadState('networkidle');
await page.getByRole('button', { name: 'Make the poster' }).click(); await page.waitForTimeout(800);
const full = await js();
await page.waitForTimeout(2000);
const rooms = await page.evaluate(() => Object.keys(window.__rooms?.live ?? {})), opened = await page.evaluate(() => Object.keys(window.__rooms?.open ?? {}));
console.log(JSON.stringify({ width: +w, tier, first, next, full, opened, live: rooms, errors }));
await browser.close();
