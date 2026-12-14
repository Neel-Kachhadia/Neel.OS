// Dev only: BharatTerminal in prototype-feel, headed on the real GPU: the light, the hero under it, his order with its close-up,
// the caption; frame times while the pointer moves. usage: node scripts/dev/feel-look.mjs <outdir> [desktop|phone] [query]
import { chromium } from '@playwright/test';
const [out, dev = 'desktop', q = ''] = process.argv.slice(2), phone = dev === 'phone';
const b = await chromium.launch({ headless: false, args: ['--ignore-gpu-blocklist'] });
const pg = await b.newPage(phone ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 900 } });
pg.on('pageerror', (e) => console.log('error:', e.message));
await pg.goto(`http://localhost:3100/bharatterminal${q}`); await pg.waitForTimeout(5000);
const sec = await pg.$('[data-stage="bharatterminal"]'); await sec.scrollIntoViewIfNeeded(); await pg.waitForTimeout(4000);
console.log('tier', await pg.evaluate(() => document.documentElement.dataset.tier), 'feel', await pg.evaluate(() => !!document.querySelector('[data-stage="bharatterminal"][data-feel]')));
const hero = await pg.$('.cast-who[data-id="10"]'); const hb = await hero?.boundingBox(); console.log('hero box', hb);
if (!phone) {
  // frame times while the pointer sweeps the room
  await pg.evaluate(() => { window.__ft = []; let l = performance.now(); const f = (t) => { window.__ft.push(t - l); l = t; if (window.__ft.length < 400) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  for (let i = 0; i < 120; i++) { await pg.mouse.move(200 + i * 9, 300 + 150 * Math.sin(i / 9)); await pg.waitForTimeout(16); }
  const ft = await pg.evaluate(() => window.__ft.slice(5)); ft.sort((a, b) => a - b);
  console.log('frames', ft.length, 'median', ft[ft.length >> 1].toFixed(1), 'p95', ft[Math.floor(ft.length * 0.95)].toFixed(1), 'max', ft.at(-1).toFixed(1));
  if (hb) { await pg.mouse.move(hb.x + hb.width / 2 + 40, hb.y + hb.height * 0.3); await pg.waitForTimeout(900); }
  await pg.screenshot({ path: `${out}/feel-light.png` });
  await pg.mouse.move(1300, 200); await pg.waitForTimeout(1200); await pg.screenshot({ path: `${out}/feel-tilt.png` });
}
if (hb) {
  await hero.click({ force: true }); await pg.waitForTimeout(700); await pg.screenshot({ path: `${out}/${dev}-slip.png` });
  await pg.click('.cast-slip button[type="submit"]'); 
  await pg.waitForSelector('.cast-panel', { timeout: 8000 }).catch(() => console.log('no panel'));
  await pg.waitForTimeout(700); await pg.screenshot({ path: `${out}/${dev}-panel.png` });
  await pg.waitForSelector('.cast-cap', { timeout: 30000 }).catch(() => console.log('no caption'));
  await pg.waitForTimeout(1600); await pg.screenshot({ path: `${out}/${dev}-cap.png` });
  console.log('caption', await pg.$eval('.cast-cap', (e) => e.textContent).catch(() => null));
}
await b.close();
