// The interface at work, headless: a board pointed at, the menu open. node scripts/ui-shots.mjs <base> <out dir>
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
const [base, out] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] });
const S = { desktop: { viewport: { width: 1440, height: 810 } }, phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } };
await Promise.all(Object.entries(S).map(async ([s, o]) => {
  const p = await (await b.newContext(o)).newPage(), snap = (n) => p.screenshot({ path: `${out}/${n}-${s}.jpg`, type: 'jpeg', quality: 84 });
  await p.goto(base + '/?tier=high', { waitUntil: 'load' }); if (s === 'desktop') await p.mouse.move(900, 700); else await p.evaluate(() => dispatchEvent(new Event('pointerdown')));
  await p.waitForTimeout(3000);
  for (const [n, i] of [['line-ledger', 1], ['line-tram', 2]]) { const e = p.locator(`.first .board:nth-child(${i})`); await p.keyboard.press('Tab'); await e.focus(); if (s === 'desktop') await e.hover(); await p.waitForTimeout(500); await snap(n); }
  if (s === 'desktop') await p.mouse.move(900, 700); await p.evaluate(() => document.activeElement.blur());
  await p.locator('.nav-cases > summary').click(); if (s === 'desktop') await p.locator('.route a').nth(2).hover(); await p.waitForTimeout(500); await snap('menu'); await p.keyboard.press('Escape');
  await p.evaluate(() => { document.activeElement.blur(); document.getElementById('open-ledger').scrollIntoView({ behavior: 'instant' }); }); await p.waitForTimeout(500); await snap('open-ledger');
  await p.locator('#open-ledger').screenshot({ path: `${out}/open-ledger-full-${s}.jpg`, type: 'jpeg', quality: 80 });
}));
await b.close();
