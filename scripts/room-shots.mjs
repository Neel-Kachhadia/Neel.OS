// Screenshots of one room in the running production build (headed Chrome, real GPU): opened, revealed, and after its
// controls, at 1440 and 390. Needs the production server on :3100.
// usage: [CHROME_PATH=…] [DISPLAY=…] node scripts/room-shots.mjs <room> [out dir=review/rooms]   -> <out>/<room>-<step>-<width>.jpg
import { devices } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { root, launch } from './browser.mjs';

const [room = 'bharatterminal', outDir = 'review/rooms'] = process.argv.slice(2), out = `${root}${outDir}`; mkdirSync(out, { recursive: true });
// each step: what to do, then how long the scene plays before the shot
const STEPS = {
  neurofin: [
    ['sorted', async () => {}, 4000],
    ['reveal', async (r) => r.getByRole('button', { name: 'Reveal all' }).click(), 1800],
    ['payday', async (r) => { await r.getByRole('button', { name: 'Cover all' }).click(); await r.getByRole('button', { name: 'Payday' }).click(); }, 1800],
    ['bill', async (r) => r.getByRole('button', { name: 'Festival gifts' }).click(), 4200],
    ['drawer', async (r) => r.getByRole('button', { name: 'One drawer' }).click(), 6000],
    ['drawer-reveal', async (r) => r.getByRole('button', { name: 'Reveal all' }).click(), 1800],
  ],
  bharatterminal: [
    ['open', async () => {}, 2500],
    ['reveal', async (r) => r.getByRole('button', { name: 'Reveal all' }).click(), 1500],
    ['cut', async (r) => { await r.getByRole('button', { name: 'Cover all' }).click(); await r.getByRole('button', { name: 'Cut the feed' }).click(); }, 13000],
    ['guess', async (r) => r.getByRole('button', { name: 'Guess a price' }).click(), 1500],
    ['guess-reveal', async (r) => r.getByRole('button', { name: 'Reveal all' }).click(), 1500],
    ['limited', async (r) => { await r.getByRole('button', { name: 'Cover all' }).click(); await r.getByRole('button', { name: /Leave it blank/ }).click(); await r.getByRole('button', { name: 'Restore the feed' }).click(); await r.getByRole('button', { name: 'Exchange rate-limits' }).click(); }, 2500],
  ],
};
const browser = await launch(['--ignore-gpu-blocklist']);
let bad = 0;
for (const [w, vp] of [[1440, { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }], [390, { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } }]]) {
  const page = await (await browser.newContext(vp)).newPage();
  page.on('pageerror', (e) => { bad++; console.error('pageerror', e.message); });
  page.on('console', (m) => m.type() === 'error' && (bad++, console.error('console', m.text())));
  await page.goto('http://localhost:3100/');
  // the room opened: past its title card and iris; on the phone, the controls just under the band
  await page.evaluate((id) => { const s = document.getElementById(id); scrollTo(0, s.offsetTop + innerHeight * 1.0); }, room);
  await page.waitForTimeout(1200);
  if (w === 390) await page.locator(`#${room} .bench`).evaluate((b) => scrollTo(0, scrollY + b.getBoundingClientRect().top - innerHeight * 0.42));
  const r = page.locator(`#${room}`);
  for (const [name, act, ms] of STEPS[room]) {
    await act(r); await page.waitForTimeout(ms);
    // the desktop shot is the stage (the scene); the phone shot is the screen (band, then controls)
    await page.screenshot({ path: `${out}/${room}-${name}-${w}.jpg`, quality: 85 });
    console.log(name, w, (await r.locator('[role=status]').innerText()).slice(0, 110));
  }
}
await browser.close();
process.exit(bad ? 1 : 0);
