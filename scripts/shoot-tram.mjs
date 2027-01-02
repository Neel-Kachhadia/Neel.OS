// The tram at one stop, headed on the real GPU, at 390 and 1440: one full frame at the stop and three crops taken from that
// frame's draw log (window.__streetLog): the whole tram, its front end, the truck and wheels. Each waits for the stop's painting to be
// ready and past its crossfade. Writes review/tram/<tag>/<width>-{full,tram,end,truck}.png. Needs a production build on :3100.
// usage: CHROME_PATH=… node scripts/shoot-tram.mjs <tag> [stop] [arrival, default 0.3]
import { RIDE, ARRIVE } from '../lib/pace.ts';
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { launch } from './browser.mjs';

const tag = process.argv[2] ?? 'now', id = process.argv[3] ?? 'artc', arr = parseFloat(process.argv[4] ?? '0.3'), dir = `review/tram/${tag}`; mkdirSync(dir, { recursive: true });
const b = await launch(['--ignore-gpu-blocklist']);
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.addInitScript(() => { window.__streetLog = true; });
  await p.goto('http://localhost:3100/?tier=mid'); await p.waitForTimeout(1500);
  const at = (k) => p.evaluate(([id, k]) => scrollTo(0, document.getElementById(id).offsetTop + innerHeight * k), [id, k]);
  await at(-0.3); await at(0.1);
  await p.waitForFunction((id) => [...window.__engine.painted.entries()].some(([k, P]) => k.startsWith(id + '|') && P.ready && performance.now() - P.readyAt > 600), id, { timeout: 30000 });
  const a = arr; await at(RIDE + ARRIVE * a);
  await p.waitForFunction(([id, a]) => Math.abs(parseFloat(getComputedStyle(document.getElementById(id)).getPropertyValue('--arrive')) - a) < 0.005, [id, a]);
  await p.waitForTimeout(300);
  const { log, top } = await p.evaluate((id) => ({ log: [...window.__engine.painted.entries()].find(([k]) => k.startsWith(id + '|'))[1].log, top: document.querySelector(`#${id} .iris canvas`).getBoundingClientRect().top }), id);
  const full = `${dir}/${w}-full.png`; await p.screenshot({ path: full });
  const box = (ks) => { const e = log.filter((q) => ks.includes(q.k)); return [Math.min(...e.map((q) => q.b[0])), Math.min(...e.map((q) => q.b[1])), Math.max(...e.map((q) => q.b[2])), Math.max(...e.map((q) => q.b[3]))]; };
  const crop = async (name, [l, t, r, bt], pad) => {
    const L = Math.max(0, Math.floor(l - pad)), T = Math.max(0, Math.floor(t + top - pad)), R = Math.min(w, Math.ceil(r + pad)), B = Math.min(h, Math.ceil(bt + top + pad));
    await sharp(full).extract({ left: L, top: T, width: R - L, height: B - T }).resize({ width: Math.max(480, (R - L) * 2), kernel: 'nearest' }).toFile(`${dir}/${w}-${name}.png`);
  };
  const T = box(['tram', 'wheel', 'truck', 'tram-end']), u = w < 600 ? 10 : 24;
  await crop('tram', [0, T[1] - u * 3, Math.min(w, T[2] + u * 4), T[3]], u);
  const end = log.find((q) => q.k === 'tram-end') ?? { b: [T[2] - u * 3, T[1], T[2] + u * 3, T[3]] };
  await crop('end', [end.b[0] - u * 2, T[1] - u, end.b[2] + u, T[3]], u);
  await crop('truck', box(['truck', 'wheel']), u);
  console.log(`${w}: ${dir}/${w}-{full,tram,end,truck}.png`);
  await p.close();
}
await b.close();
