// Frames of every stop's arrival, at 390 and 1440, headed on the real GPU: stopped, door open, stepping down, at the door, stepping in.
// Each frame waits for that stop's painting to be ready and past its crossfade. Writes review/doors/<width>-<stop>-<point>.png and a
// contact sheet per width (review/doors/sheet-<width>.png). Needs a production build on :3100.
// usage: CHROME_PATH=… node scripts/shoot-doors.mjs
import { RIDE, ARRIVE } from '../lib/pace.ts';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const STOPS = ['artc', 'inferscale', 'fleetright', 'kavachpay', 'bharatterminal', 'neurofin'];
const POINTS = [['stopped', 0.16], ['door-open', 0.28], ['stepping-down', 0.38], ['at-the-door', 0.88], ['stepping-in', 0.96]];
const dir = 'review/doors'; mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ headless: false, executablePath: process.env.CHROME_PATH, args: ['--ignore-gpu-blocklist'] });
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto('http://localhost:3100/?tier=mid'); await p.waitForTimeout(1500);
  const at = (id, k) => p.evaluate(([id, k]) => scrollTo(0, document.getElementById(id).offsetTop + innerHeight * k), [id, k]);
  const shots = [];
  for (const id of STOPS) {
    await at(id, -0.3); await at(id, 0.1);
    await p.waitForFunction((id) => [...window.__engine.painted.entries()].some(([k, P]) => k.startsWith(id + '|') && P.ready && performance.now() - P.readyAt > 600), id, { timeout: 30000 });
    for (const [name, a] of POINTS) {
      await at(id, RIDE + ARRIVE * a); await p.waitForFunction(([id, a]) => Math.abs(parseFloat(getComputedStyle(document.getElementById(id)).getPropertyValue('--arrive')) - a) < 0.005, [id, a]);
      await p.waitForTimeout(250);
      const f = `${dir}/${w}-${id}-${name}.png`; await p.screenshot({ path: f }); shots.push(f);
    }
  }
  // contact sheet: rows = stops, columns = points, each frame scaled down
  const tw = w < 600 ? 195 : 360, th = Math.round((tw * h) / w), gap = 6;
  const tiles = await Promise.all(shots.map((f) => sharp(f).resize(tw, th).toBuffer()));
  await sharp({ create: { width: POINTS.length * (tw + gap), height: STOPS.length * (th + gap), channels: 3, background: '#13231C' } })
    .composite(tiles.map((input, i) => ({ input, left: (i % POINTS.length) * (tw + gap), top: Math.floor(i / POINTS.length) * (th + gap) }))).png().toFile(`${dir}/sheet-${w}.png`);
  console.log(`${w}: ${shots.length} frames, sheet ${dir}/sheet-${w}.png`);
  await p.close();
}
await b.close();
