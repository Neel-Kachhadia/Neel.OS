// Dev only: draws the illustrated broker (lib/broker.ts) in his poses on one sheet, large, to judge the drawing. Not shipped.
// usage: node scripts/dev/broker-sheet.mjs <out.png> [scale]
import ts from 'typescript';
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
const out = process.argv[2], S = +(process.argv[3] ?? 1);
const js = (f) => ts.transpileModule(readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.ES2020, target: ts.ScriptTarget.ES2020 } }).outputText.replace(/from '\.\/sprites'/g, "from './sprites.js'");
const page0 = `<!doctype html><html><body style="margin:0;background:#C9D3C1"><canvas id=c></canvas><script type=module>
import { broker, hand, sign, RELAXED, handPanel } from './broker.js';
const c = document.getElementById('c'), W = 1800 * ${S}, H = 1500 * ${S}; c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#C9D3C1'; x.fillRect(0, 0, W, H);
const base = { kind: 'kurta', hat: 'gandhi', dhoti: '#DDE4D6', skin: '#7A5236', badge: '#A9853F', seed: 10 };
const h = 560 * ${S}, y = 640 * ${S};
const poses = [ { pose: 'stand', t: 1 }, { pose: 'walk', phase: 0.1, gait: 1 }, { pose: 'walk', phase: 0.35, gait: 1 }, { pose: 'stand', raise: 1, palm: 'in', fingers: 2, mouth: 0.8, lean: 0.12 }, { pose: 'stand', raise: 1, palm: 'out', fingers: 5, mouth: 0.4 }, { pose: 'stand', pad: '#DDE4D6', scribble: 1, t: 2 } ];
poses.forEach((p, i) => broker(x, (150 + i * 290) * ${S}, y, h, { ...base, face: i % 2 ? -1 : 1, ...p }));
// small, as in the room
[270, 92].forEach((hh, i) => broker(x, (120 + i * 120) * ${S}, 1420 * ${S}, hh * ${S}, { ...base, face: 1, raise: 1, palm: 'in', fingers: 3, mouth: 0.6 }));
// the hands, close up
const pen = (k) => ({ x, lw: 2.2, sp: 7, light: [-0.7, -0.7] });
const hs = [[1,'in'],[2,'in'],[3,'out'],[5,'out'],[2,'out']];
hs.forEach(([n, pm], i) => hand(pen(), [(300 + i * 150) * ${S}, 1420 * ${S}], -Math.PI / 2, 240 * ${S}, sign(n, pm), '#7A5236', pm === 'out' ? 1 : -1));
// the close-up panels (as in the room's order scene: 300 x 260 css px)
[[2, 'in', 0.2], [3, 'out', 1.2]].forEach(([n, pm, t], i) => { x.save(); x.translate((1230 + i * 290) * ${S}, 1200 * ${S}); x.scale(${S}, ${S}); handPanel(x, 270, 260, { fingers: n, palm: pm, t }); x.restore(); });
document.title = 'done';
</script></body></html>`;
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1800 * S, height: 1500 * S } });
pg.on('console', (m) => console.log('console:', m.text())); pg.on('pageerror', (e) => console.log('error:', e.message));
await pg.route('http://dev/**', (r) => { const u = r.request().url(); if (u.endsWith('/index.html')) return r.fulfill({ body: page0, contentType: 'text/html' });
  if (u.endsWith('/broker.js')) return r.fulfill({ body: js('lib/broker.ts'), contentType: 'text/javascript' }); if (u.endsWith('/sprites.js')) return r.fulfill({ body: js('lib/sprites.ts'), contentType: 'text/javascript' }); return r.fulfill({ status: 404 }); });
await pg.goto('http://dev/index.html'); await pg.waitForFunction(() => document.title === 'done', null, { timeout: 15000 }).catch(() => {});
await pg.screenshot({ path: out }); await b.close();
