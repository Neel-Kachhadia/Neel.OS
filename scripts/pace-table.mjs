// The table "how fast does everybody move": node --experimental-strip-types scripts/pace-table.mjs <base url> <out.json> [stop,stop] [desktop|phone]
import { devices } from '@playwright/test';
import { writeFileSync } from 'node:fs';
import { launch } from './browser.mjs';
import { playStop, SPEEDS, STOPS, takeClock } from '../tests/pace.ts';
const [base, out, only, size = 'desktop'] = process.argv.slice(2), b = await launch(), rows = [];
await Promise.all((only?.split(',') ?? STOPS).map(async (id) => {
  const ctx = await b.newContext(size === 'phone' ? { ...devices['Pixel 7'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 } : { viewport: { width: 1440, height: 900 } }), p = await ctx.newPage(); await takeClock(p);
  await p.goto(base + '/?tier=mid'); await p.waitForFunction(() => window.__engine?.stages?.length > 0); await p.mouse.move(5, 5);
  for (const [name, v] of Object.entries(SPEEDS)) for (const hz of [30, 60, 144]) rows.push({ id, name, hz, ...(await playStop(p, id, v, hz, hz === 60)) });
  await ctx.close();
}));
await b.close(); writeFileSync(out, JSON.stringify(rows));
const best = {}; for (const r of rows) { for (const q of r.people) { const k = `${r.id}:${q.id.replace(/\d+$/, '')}`; (best[k] ??= {})[`${r.name}/${r.hz}`] = [q.top, q.strides, q.slide]; } (best[`${r.id}:STREET`] ??= {})[`${r.name}/${r.hz}`] = [r.street]; }
for (const [k, v] of Object.entries(best).sort()) console.log(k.padEnd(26), Object.entries(v).map(([n, a]) => `${n} ${a.map((x) => x.toFixed(1)).join('|')}`).join('  '));
