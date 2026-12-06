import { chromium } from '@playwright/test';
const out = process.argv[2];
const b = await chromium.launch({ channel: 'chrome', headless: false, args: ['--window-position=-2000,0'] });
for (const [w, h, tag] of [[1440, 900, '1440'], [390, 844, '390']]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await p.goto('http://localhost:3100/'); await p.waitForTimeout(4200);
  await p.screenshot({ path: `${out}/b-hero-${tag}.png` });
  await p.evaluate(() => document.getElementById('register').scrollIntoView()); await p.waitForTimeout(1500);
  await p.screenshot({ path: `${out}/b-register-${tag}.png` });
  await p.evaluate(() => scrollBy(0, innerHeight)); await p.waitForTimeout(600);
  await p.screenshot({ path: `${out}/b-register2-${tag}.png` });
  await p.goto('http://localhost:3100/ledger'); await p.waitForTimeout(800);
  await p.screenshot({ path: `${out}/b-ledger-${tag}.png`, fullPage: true });
  await p.close();
}
await b.close();
