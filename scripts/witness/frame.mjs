// One clean frame of the film, no buttons or words: node scripts/witness/frame.mjs out.png 1440x960 9.6
import { chromium } from '@playwright/test';
const [out, size, s] = process.argv.slice(2), [w, h] = size.split('x').map(Number), b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: w, height: h } });
await p.goto((process.env.URL || 'http://localhost:3100') + '/lab/third-witness/film'); await p.waitForFunction(() => window.__film3?.film.all, null, { timeout: 60000 }); await p.addStyleTag({ content: '.twf > *:not(canvas), #wit-first { visibility: hidden !important } .twf-c { transition: none !important; opacity: 1 !important }' });
await p.evaluate(async (s) => { const L = window.__film3; L.hold(true); await new Promise((r) => requestAnimationFrame(r)); let n = 0; while (L.film.dir.s < s && n++ < 9000) L.tick(1 / 30); }, +s); await p.screenshot({ path: out }); await b.close();
