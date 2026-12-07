// The opening page, before any interaction, against the Still tier: the same pixels (WebGL waits for the first interaction).
// Then the upgrade at a key press (Shift: no lamp, no scroll): screenshots back to back through the painting's dissolve into WebGL
// (the largest change between two in a row), and before against after.
// Headed Chrome on the real GPU, 1440 and 390, title sequence at its end state (Playwright finishes CSS animations).
// Pixels differing by more than 24 in any channel are counted, with their bounding box; the images go to review/opening/.
// Needs the production server on :3100.  usage: [CHROME_PATH=…] node scripts/check-opening.mjs
import { devices } from '@playwright/test';
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { launch } from './browser.mjs';

const dir = new URL('../review/opening/', import.meta.url); mkdirSync(dir, { recursive: true });
const raw = async (png) => { const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); return { data, w: info.width, h: info.height }; };
async function diff(a, b, name) {
  const A = await raw(a), B = await raw(b); let n = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) { const i = (y * A.w + x) * 4; if (Math.abs(A.data[i] - B.data[i]) > 24 || Math.abs(A.data[i + 1] - B.data[i + 1]) > 24 || Math.abs(A.data[i + 2] - B.data[i + 2]) > 24) { n++; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } }
  await sharp(a).toFile(new URL(`${name}-a.png`, dir).pathname.slice(1)); await sharp(b).toFile(new URL(`${name}-b.png`, dir).pathname.slice(1));
  return { pixels: n, share: +((100 * n) / (A.w * A.h)).toFixed(3), box: n ? [x0, y0, x1, y1] : null };
}
const browser = await launch(['--ignore-gpu-blocklist']), shot = (p, clip) => p.screenshot({ animations: 'disabled', caret: 'hide', clip });
const res = {};
for (const [w, opts] of [['1440', { viewport: { width: 1440, height: 900 } }], ['390', { ...devices['Pixel 7'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 2.625 }]]) {
  const open = async (q) => { const ctx = await browser.newContext(opts), p = await ctx.newPage(); await p.goto(`http://localhost:3100/${q}`, { waitUntil: 'load' }); await p.waitForTimeout(4000); return [ctx, p]; };
  const [c1, auto] = await open(''), [c2, still] = await open('?tier=lite');
  const nav = await auto.locator('.topnav').boundingBox(), vp = opts.viewport, below = { x: 0, y: Math.ceil(nav.y + nav.height), width: vp.width, height: vp.height - Math.ceil(nav.y + nav.height) };
  res[`${w} opening vs Still, whole screen`] = await diff(await shot(auto), await shot(still), `${w}-opening-full`);
  res[`${w} opening vs Still, below the navbar`] = await diff(await shot(auto, below), await shot(still, below), `${w}-opening`);
  res[`${w} opening: WebGL context before interaction`] = await auto.evaluate(() => !!window.__engine.gl);
  const pre = await shot(auto); await auto.keyboard.press('Shift');
  await auto.waitForFunction(() => document.querySelector('[data-stage="intro"]')?.dataset.gl === 'on', null, { timeout: 10000 });
  // the dissolve as it runs: screenshots back to back (live animations), the largest change between two in a row
  const seq = [pre]; for (const t0 = Date.now(); Date.now() - t0 < 1200;) seq.push(await auto.screenshot({ caret: 'hide' }));
  let step = { share: 0 }; for (let i = 1; i < seq.length; i++) { const d = await diff(seq[i - 1], seq[i], `${w}-upgrade-step`); if (d.share > step.share) step = { ...d, at: i }; }
  res[`${w} upgrade: largest change between screenshots`] = { ...step, screenshots: seq.length };
  await auto.waitForTimeout(500);
  res[`${w} upgrade: before vs 1.7 s after (dissolve done)`] = await diff(pre, await shot(auto), `${w}-upgrade-end`);
  await c1.close(); await c2.close();
}
await browser.close();
for (const [k, v] of Object.entries(res)) console.log(k.padEnd(52), JSON.stringify(v));
