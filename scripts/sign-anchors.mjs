// Writes anchors.signs (every painted sign, heading and lettered plate, as quads in image px) into each scene's manifest, read
// from the mockup that painted it, without re-encoding the paintings. The engine keeps the topmost sign below the navbar
// (lib/engine.ts layout) and tests/navbar.spec.ts checks every one. usage: [CHROME_PATH=…] node scripts/sign-anchors.mjs [scene...]
import { root, fileUrl, launch } from './browser.mjs';
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';

const all = readdirSync(`${root}public/scenes`).filter((d) => existsSync(`${root}public/scenes/${d}/manifest.json`));
const scenes = process.argv.slice(2).length ? process.argv.slice(2) : all;
const VARIANTS = { desktop: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } };
const browser = await launch(['--allow-file-access-from-files']);
for (const scene of scenes) {
  const file = `${root}public/scenes/${scene}/manifest.json`, m = JSON.parse(readFileSync(file, 'utf8'));
  for (const [variant, viewport] of Object.entries(VARIANTS)) {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 }), page = await ctx.newPage();
    await page.goto(`${fileUrl('mockups/dalal.html')}?scene=${scene}&still=1&export=1`);
    await page.waitForFunction(() => window.EXPORT_DATA, null, { timeout: 180000 });
    const signs = await page.evaluate(() => window.EXPORT_DATA.anchors.signs ?? []);
    m.variants[variant].anchors.signs = signs;
    console.log(scene, variant, signs.length, 'signs, topmost at y', Math.min(...signs.flat().map((p) => p[1])));
    await ctx.close();
  }
  writeFileSync(file, JSON.stringify(m, null, 1) + '\n');
}
await browser.close();
