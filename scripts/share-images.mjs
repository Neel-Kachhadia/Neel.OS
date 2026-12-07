// Share images (1200×630) for every section URL, shot from the real page on the Still tier: public/share/<section>.png.
// Needs the production server on :3100. usage: [CHROME_PATH=…] [DISPLAY=…] node scripts/share-images.mjs [section …]
import { root, launch } from './browser.mjs';
import { mkdirSync } from 'node:fs';

const out = `${root}public/share`; mkdirSync(out, { recursive: true });
const browser = await launch();
const page = await (await browser.newContext({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' })).newPage();
const HIDE = '.topnav, .skip, .scene-room > .panel, .hero-card { display: none !important; } html { scrollbar-width: none; }';
// the panel is hidden, so the room is one screen tall: its top, with the iris forced open
const room = async (id) => { await page.evaluate((id) => { const s = document.getElementById(id); scrollTo(0, s.offsetTop); delete s.dataset.iris; s.style.setProperty('--iris', '1'); }, id); await page.evaluate((id) => window.__engine.setRevealAll(id, true), id); };
const shots = {
  intro: async () => {},
  // the exchange with the iris open and every object X-rayed
  artc: async () => room('artc'),
  inferscale: async () => room('inferscale'),
  fleetright: async () => room('fleetright'),
  kavachpay: async () => room('kavachpay'),
  bharatterminal: async () => room('bharatterminal'),
  neurofin: async () => room('neurofin'),
};
const all = ['intro', 'artc', 'inferscale', 'fleetright', 'kavachpay', 'bharatterminal', 'neurofin', 'contact', 'ledger'];
// optional: only the sections named on the command line
const sections = process.argv.length > 2 ? all.filter((s) => process.argv.slice(2).includes(s)) : all;
for (const s of sections) {
  // /ledger shares its own sheet: the name, About and the start of the toolkit
  if (s === 'ledger') {
    await page.goto('http://localhost:3100/ledger', { waitUntil: 'load' }); await page.evaluate(() => document.fonts.ready);
    await page.addStyleTag({ content: '.topnav, .skip, .back { display: none !important; } main { padding-top: 28px !important; } html { scrollbar-width: none; }' });
    await page.waitForTimeout(300); await page.screenshot({ path: `${out}/ledger.png` }); console.log(s); continue;
  }
  await page.goto('http://localhost:3100/?tier=lite', { waitUntil: 'load' }); await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: HIDE });
  // cases not yet painted share their title card; the end card shares itself
  if (shots[s]) await shots[s]();
  else await page.addStyleTag({ content: `main > :not(:has([data-share="${s}"])):not([data-share="${s}"]) { display: none !important; } [data-share="${s}"] { position: fixed !important; inset: 0 !important; z-index: 100 !important; min-height: 0 !important; }` });
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${out}/${s}.png` });
  console.log(s);
}
await browser.close();
