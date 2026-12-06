// Screenshots the style frames in headed Chrome on the real GPU and checks every shown figure against evidence.json.
// usage: [CHROME_PATH=…] [DISPLAY=…] node mockups/shoot.mjs [frame...]  -> mockups/shots/<frame>-<width>.jpg
import { root, fileUrl, launch } from '../scripts/browser.mjs';
import { readFileSync } from 'node:fs';
const dir = `${root}mockups/`;
const evidence = readFileSync(new URL('../content/evidence.json', import.meta.url), 'utf8');
const only = process.argv.slice(2);
const frames = {
  intro: { 1440: 'scene=intro&lamp=clock', 390: 'scene=intro' },
  'intro-reveal': { 390: 'scene=intro&lamp=clock' },
  'artc-surface': { 1440: 'scene=artc', 390: 'scene=artc' },
  artc: { 1440: 'scene=artc&lamp=exchange&lx=.55&ly=.6', 390: 'scene=artc&lamp=exchange&lx=.55&ly=.6' },
  'artc-wipe': { 1440: 'scene=artc&lamp=exchange&lx=.55&ly=.6&t=.45' },
  'fleetright-surface': { 1440: 'scene=fleetright&export=1', 390: 'scene=fleetright&export=1' },
  'fleetright-reveal': { 1440: 'scene=fleetright&export=1&reveal=all', 390: 'scene=fleetright&export=1&reveal=all' },
  'kavachpay-surface': { 1440: 'scene=kavachpay&export=1', 390: 'scene=kavachpay&export=1' },
  'kavachpay-reveal': { 1440: 'scene=kavachpay&export=1&reveal=all', 390: 'scene=kavachpay&export=1&reveal=all' },
  'bharatterminal-surface': { 1440: 'scene=bharatterminal&export=1', 390: 'scene=bharatterminal&export=1' },
  'bharatterminal-reveal': { 1440: 'scene=bharatterminal&export=1&reveal=all', 390: 'scene=bharatterminal&export=1&reveal=all' },
};
const browser = await launch(['--allow-file-access-from-files', '--ignore-gpu-blocklist']);
let bad = 0;
for (const [w, h, dpr] of [[1440, 900, 1], [390, 844, 2]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
  await ctx.addInitScript(`window.EVIDENCE = ${evidence};`);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => { bad++; console.error('pageerror', e.message); });
  page.on('console', (m) => m.type() === 'error' && (bad++, console.error('console', m.text())));
  for (const [name, q] of Object.entries(frames)) {
    if ((only.length && !only.includes(name)) || !q[w]) continue;
    await page.goto(`${fileUrl('mockups/dalal.html')}?${q[w]}&still=1`);
    await page.waitForFunction(() => document.title.startsWith('ready'), null, { timeout: 60000 });
    console.log(name, w, await page.title());
    await page.screenshot({ path: `${dir}shots/${name}-${w}.jpg`, quality: 88 });
  }
  await ctx.close();
}
await browser.close();
process.exit(bad ? 1 : 0);
