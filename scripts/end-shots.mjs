// The last screen: lit, its line, half cut, off, back: node scripts/end-shots.mjs <base> <outdir>
import { chromium } from '@playwright/test'; import { mkdirSync } from 'node:fs';
const [base, out] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
await Promise.all(['desktop', 'phone'].map(async (size) => { const ph = size === 'phone', p = await b.newPage({ viewport: ph ? { width: 390, height: 844 } : { width: 1440, height: 810 }, hasTouch: ph }); p.on('pageerror', (e) => console.log(size, e.message));
  const shot = (n) => p.screenshot({ path: `${out}/end-${size}-${n}.jpg`, type: 'jpeg', quality: 90 });
  await p.goto(`${base}/contact?tier=high`); await p.mouse.move(700, 400); await p.waitForFunction(() => window.__rooms?.live.contact && document.querySelector('[data-stage=finale]').dataset.gl === 'on', null, { timeout: 30000 }); await p.waitForTimeout(1200);
  await shot(1); const sw = p.locator('#contact .board'); await (ph ? sw.focus() : sw.hover()); await p.waitForTimeout(500); await shot(2);
  await sw.click(); await p.waitForTimeout(560); await shot(3); await p.waitForFunction(() => document.documentElement.dataset.power === 'off'); await p.waitForTimeout(400); await shot(4);
  await sw.click(); await p.waitForFunction(() => /is back/.test(document.querySelector('.end-state').textContent), null, { timeout: 30000 }); await p.waitForTimeout(1200); await shot(5); await p.close(); }));
await b.close(); console.log('shot');
