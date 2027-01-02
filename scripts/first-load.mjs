// Fresh loads of the first screen: node scripts/first-load.mjs <base> <folder> [loads=30] [desktop|phone] [slow: 4G-like network]
// Each in its own new browser context (empty cache), the pointer moving or not, the page touched early or late. After 4 s the painting must be
// there (the times it prints are upper bounds: three browsers being photographed at once wait for each other). Prints every load that failed with what the page says about itself, and keeps its picture. Three at a time, about a minute for 30.
import { mkdirSync, writeFileSync } from 'node:fs';
import { launch } from './browser.mjs';
const [base, dir, n = '30', size = 'desktop', net] = process.argv.slice(2), V = size === 'phone' ? { width: 390, height: 844 } : { width: 1440, height: 900 }; mkdirSync(dir, { recursive: true });
const b = await launch(), bad = [], sizes = []; let next = 0;
const one = async (i) => {
  const c = await b.newContext({ viewport: V, ...(size === 'phone' ? { hasTouch: true, isMobile: true } : {}) }), p = await c.newPage(), errors = []; p.on('pageerror', (e) => errors.push(String(e))); p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  if (net) { const s = await c.newCDPSession(p); await s.send('Network.emulateNetworkConditions', { offline: false, latency: 120, downloadThroughput: 500e3, uploadThroughput: 200e3 }); }
  const how = ['still', 'pointer at once', 'pointer after 0.6 s', 'small scroll after 0.5 s', 'pointer after 1.5 s'][i % 5], t0 = Date.now(); await p.goto(base + '/', { waitUntil: 'commit' });
  const take = (o) => p.screenshot(o).catch(async () => { await p.waitForTimeout(200); return p.screenshot(o); }); // (now and then the browser has no frame to give while it loads)
  const shot = async () => (await take({ clip: size === 'phone' ? { x: 0, y: 0, width: 390, height: 215 } : { x: 760, y: 60, width: 640, height: 560 } }));
  if (i % 5 === 1) for (let k = 0; k < 8; k++) { await p.mouse.move(300 + k * 20, 300).catch(() => {}); await p.waitForTimeout(60); }
  if (i % 5 === 2) { await p.waitForTimeout(600); await p.mouse.move(400, 300); } if (i % 5 === 3) { await p.waitForTimeout(500); await p.mouse.move(400, 300); await p.mouse.wheel(0, 40); } if (i % 5 === 4) { await p.waitForTimeout(1500); await p.mouse.move(400, 300); }
  // how long until the painting shows (a flat ground packs into a few kB, a painting into hundreds)
  let first = null; while (Date.now() - t0 < 4000) { const s = await shot(); if (s.length > 60000) { first ??= Date.now() - t0; } else if (first) { bad.push({ i, how, gone: Date.now() - t0 }); writeFileSync(`${dir}/gone-${i}.png`, await p.screenshot()); first = null; } await p.waitForTimeout(250); }
  const full = await take({}), s = await shot(); sizes.push([first, s.length]);
  if (s.length < 60000) { bad.push({ i, how, state: await p.evaluate(() => ({ tier: document.documentElement.dataset.tier, gl: document.querySelector('#intro [data-stage]').dataset.gl, loaded: document.querySelector('#intro [data-stage]').dataset.loaded, imgs: [...document.querySelectorAll('#intro .painting img')].map((x) => [x.complete, x.naturalWidth, x.currentSrc.split('/').pop()]), down: window.__engine?.changes, y: scrollY })), errors }); writeFileSync(`${dir}/bad-${i}.png`, full); }
  await c.close();
};
await Promise.all([0, 1, 2].map(async () => { while (next < +n) await one(next++); })); await b.close();
const f = sizes.map(([t]) => t ?? 9999).sort((a, c) => a - c); console.log(`${n} loads, ${size}${net ? ', slow net' : ''}: ${bad.length} bad. Painting there after (ms): half ${f[f.length >> 1]}, worst ${f.at(-1)}`); bad.forEach((x) => console.log(JSON.stringify(x)));
