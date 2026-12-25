// What is seen behind the tram's door: the first scene of the site without its words, wide and tall. The real site loads when the film is over.
//   node scripts/witness/door.mjs            (needs the site at localhost:3100)
import { chromium } from '@playwright/test'; import { execFileSync } from 'node:child_process'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
await Promise.all([['door-w', 1440, 900, 1], ['door-t', 390, 844, 2]].map(async ([n, width, height, deviceScaleFactor]) => { const p = await (await b.newContext({ viewport: { width, height }, deviceScaleFactor, hasTouch: width < 600 })).newPage(); await p.goto('http://localhost:3100/?film=0'); await p.waitForTimeout(6000);
  await p.addStyleTag({ content: '.scene-intro .stage>*:not(.painting),.intro-title,.intro-title *,header,nav,button,h1,h2,p,body>*:not(canvas):not(main){visibility:hidden!important}' }); const f = join(tmpdir(), n + '.png'); await p.screenshot({ path: f }); execFileSync('python', ['-c', 'import sys\nfrom PIL import Image\nImage.open(sys.argv[1]).convert("RGB").save(sys.argv[2],quality=72,method=6)', f, `public/lab/witness/${n}.webp`]); }));
await b.close();
