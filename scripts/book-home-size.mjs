// The homepage's first-load size, for before/after a change that must not touch it: every file the server sends for / before the
// first idle prefetch of a room, gzipped, by type. Usage: node scripts/book-home-size.mjs <port>
import { chromium } from '@playwright/test';
import { gzipSync } from 'node:zlib';
const base = `http://localhost:${process.argv[2] || 3100}`, b = await chromium.launch(), out = {};
for (const [name, viewport] of [['1440x900', { width: 1440, height: 900 }], ['390x844', { width: 390, height: 844 }]]) {
  const p = await (await b.newContext({ viewport })).newPage(); await p.goto(`${base}/?tier=high`, { waitUntil: 'load' });
  await p.waitForFunction(() => Object.keys(window.__rooms?.fetch ?? {}).length > 0, null, { timeout: 15000 });
  const { at, js, css } = await p.evaluate(() => { const e = performance.getEntriesByType('resource').map((x) => [x.name, x.startTime]); return { at: Math.min(...Object.values(window.__rooms.fetch)), js: e.filter(([n]) => /\.js(\?|$)/.test(n)), css: e.filter(([n]) => /\.css(\?|$)/.test(n)) }; });
  const weigh = async (l) => { let n = 0; for (const u of new Set(l.filter(([, t]) => t < at).map(([u]) => u))) n += gzipSync(await (await p.request.get(u)).body()).length; return n; };
  const html = gzipSync(await (await p.request.get(base + '/')).body()).length; out[name] = { jsBytes: await weigh(js), jsFiles: new Set(js.filter(([, t]) => t < at).map(([u]) => u)).size, cssBytes: await weigh(css), htmlBytes: html };
}
console.log(JSON.stringify(out, null, 1)); await b.close();
