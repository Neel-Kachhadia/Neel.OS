// One room at one window, on the real graphics card: node scripts/room-shot.mjs <base> <room> <w> <h> <out.jpg> [tier]
import { chromium } from '@playwright/test';
const [base, id, w, h, out, tier = 'mid'] = process.argv.slice(2), b = await chromium.launch({ channel: 'chromium', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on('pageerror', (e) => console.log(e.message)); await p.goto(`${base}/?tier=${tier}#${id}`); await p.mouse.move(2, 2); await p.waitForTimeout(4000);
console.log(await p.evaluate((id) => { const s = window.__engine.stages.find((s) => s.scene === id); return JSON.stringify({ cam: s.cam.c.front, signs: s.vr.anchors.signs, k: s.map.k, p0: s.map.p([0, 0]) }); }, id)); await p.screenshot({ path: out, type: 'jpeg', quality: 85 }); await b.close();
