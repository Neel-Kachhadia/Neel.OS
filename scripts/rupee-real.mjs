// plays the real page, windowless on the real GPU: node real.mjs <1440|390> <outdir> [query]
import { chromium } from '@playwright/test'; import { mkdir } from 'node:fs/promises';
const [w = '1440', out = 'mockups/tmp/rr/real', q = ''] = process.argv.slice(2), ph = w === '390'; await mkdir(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await (await b.newContext({ viewport: ph ? { width: 390, height: 844 } : { width: 1440, height: 900 }, deviceScaleFactor: ph ? 2 : 1, isMobile: ph, hasTouch: ph })).newPage();
p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => /error|warn/.test(m.type()) && console.log(m.type(), m.text()));
const t0 = Date.now(); await p.goto('http://localhost:3100/?film=rupee' + q, { waitUntil: 'commit' });
let n = 0; const snap = async () => p.screenshot({ path: `${out}/${w}-${String(n++).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 80 }).catch(() => {});
let over = false; while (!over && Date.now() - t0 < 58000) { over = await p.evaluate(() => window.__film?.over).catch(() => false); const s = (Date.now() - t0) / 1000; if (process.env.SNAP && s > 30) { await snap(); await p.waitForTimeout(60); } else await p.waitForTimeout(200); }
await p.waitForTimeout(900); await snap();
console.log(JSON.stringify(await p.evaluate(() => { const l = window.__film.log, f = l.film || {}, d = (f.dts || []).slice(5), s = d.slice().sort((a, b) => a - b); return { first: Math.round(window.__film.first), ready: Math.round(l.ready), built: Math.round(l.built), end: Math.round(l.end), how: l.how, held: f.held, frames: f.frames, size: f.size, steps: f.steps, slow: f.slow, fps: d.length ? +(1000 * d.length / d.reduce((a, b) => a + b, 0)).toFixed(1) : 0, p99: s[Math.floor(s.length * .99)], worst: s.at(-1), over20: d.filter((x) => x > 20).length, title: getComputedStyle(document.querySelector('.intro-title')).display, inert: document.querySelectorAll('[inert]').length }; })));
await b.close();
