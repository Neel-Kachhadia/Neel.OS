// Real screenshots of a room before and after its boards are pressed: node scripts/press-shots.mjs <base url> <out dir> <steps> [sizes]
// steps: "fleetright=Close a room*3@400,Inspect the plan@600@2600; artc=Stall counter A2@800@2400" (board text, times pressed, shots at ms after)
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
const [base, out, steps, sizes = 'desktop,phone', tier = 'high'] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const SIZES = { desktop: { viewport: { width: 1440, height: 810 } }, phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } };
const b = await chromium.launch({ channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] }), told = [];
const jobs = steps.split(';').flatMap((s) => sizes.split(',').map((z) => [s.trim(), z]));
async function run([step, z]) {
  const [room, list = ''] = step.split('='), c = await b.newContext(SIZES[z]), p = await c.newPage(), errs = []; p.on('pageerror', (e) => errs.push(e.message));
  try {
    await p.goto(`${base}/?tier=${tier}#${room}`, { waitUntil: 'load' }); if (z === 'desktop') await p.mouse.move(1100, 80);
    await p.waitForSelector(`#${room} .bench .board`, { timeout: 15000 }); await p.waitForTimeout(3500);
    if (z === 'phone') { await p.evaluate((id) => { const q = document.querySelector(`#${id} > .panel`).getBoundingClientRect(); scrollTo({ top: scrollY + q.top - innerHeight * 0.4, behavior: 'instant' }); }, room); await p.waitForTimeout(1500); }
    const snap = (n) => p.screenshot({ path: `${out}/${room}-${z}-${n}.jpg`, type: 'jpeg', quality: 84, scale: z === 'phone' ? 'device' : 'css' }); await snap(0); let n = 1;
    for (const s of list.split(',').filter(Boolean)) {
      const [what, ...ms] = s.split('@'), [name, times = '1'] = what.split('*'), el = p.locator(`#${room} .bench button`, { hasText: name });
      for (let i = 0; i < +times; i++) { if (z === 'phone') await el.tap(); else await el.click(); if (i < +times - 1) await p.waitForTimeout(350); }
      let at = 0; for (const m of ms) { await p.waitForTimeout(+m - at); at = +m; await snap(n++); }
    }
    told.push(`${room} ${z} ok${errs.length ? ' ERR ' + errs[0].slice(0, 200) : ''}`);
  } catch (e) { told.push(`${room} ${z} FAILED ${e.message.slice(0, 200)} ${errs[0] ?? ''}`); }
  await c.close();
}
await Promise.all([1, 2].map(async () => { while (jobs.length) await run(jobs.shift()); })); await b.close(); console.log(told.join('\n'));
