// Real screenshots of every screen, headless on the real GPU (no window): node scripts/site-shots.mjs <base url> <out dir> [names,comma] [sizes,comma]
// Several pages are shot side by side. A name is a section, optionally with a moment: "artc", "artc:arrive".
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
const [base, out, names, sizes] = process.argv.slice(2);
const ROOMS = ['artc', 'inferscale', 'fleetright', 'kavachpay', 'bharatterminal', 'neurofin'];
const all = ['intro', ...ROOMS, ...ROOMS.map((r) => `${r}:arrive`), 'register', 'credits', 'contact', '/ledger', '/resume'];
const SIZES = { desktop: { viewport: { width: 1440, height: 900 } }, phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } };
mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] });
const jobs = (names ? names.split(',') : all).flatMap((n) => (sizes ? sizes.split(',') : ['desktop', 'phone']).map((s) => [n, s]));
const told = [];
async function shot([n, s]) {
  const c = await b.newContext(SIZES[s]), p = await c.newPage(), errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  try {
    const [sec, when] = n.split(':'), page = sec.startsWith('/');
    await p.goto(base + (page ? sec : sec === 'intro' ? '/?tier=high' : `/?tier=high#${sec}`), { waitUntil: 'load' });
    if (!page) {
      if (s === 'desktop') await p.mouse.move(700, 450);
      if (when === 'arrive') await p.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); scrollTo({ top: scrollY + r.top + innerHeight * 0.95, behavior: 'instant' }); }, sec);
      await p.waitForTimeout(sec === 'intro' ? 4500 : 6500);
    }
    await p.screenshot({ path: `${out}/${n.replace(/[:/]/g, '-').replace(/^-/, '')}-${s}.jpg`, type: 'jpeg', quality: 82, scale: s === 'phone' ? 'device' : 'css' });
    const gl = page ? '' : await p.evaluate(() => document.documentElement.dataset.tier);
    told.push(`${n} ${s} ${gl}${errs.length ? ' ERR ' + errs[0].slice(0, 140) : ''}`);
  } catch (e) { told.push(`${n} ${s} FAILED ${e.message.slice(0, 160)}`); }
  await c.close();
}
await Promise.all(Array.from({ length: 3 }, async () => { while (jobs.length) await shot(jobs.shift()); }));
await b.close(); console.log(told.join('\n'));
