// A whole visit at real speed, filmed: node scripts/visit-record.mjs <base> <folder> <WxH> [px a second=700] [rest in a room, s=6]
// Scrolls like a hand with a wheel, rests in each room (its event plays there once by itself), and goes on. Writes <folder>/visit-<WxH>.webm, one picture of
// each room at rest, and prints for each: whether its event played by itself (tests/visit.spec.ts measures when), and the picture rate. GPU=1: on the real graphics card, no window.
import { mkdirSync, renameSync } from 'node:fs';
import { launch } from './browser.mjs';
const [base, dir, size, speed = '700', rest = '6'] = process.argv.slice(2), [width, height] = size.split('x').map(Number), phone = width < 700; mkdirSync(dir, { recursive: true });
const b = await launch(), c = await b.newContext({ viewport: { width, height }, ...(phone ? { isMobile: true, hasTouch: true } : {}), recordVideo: { dir, size: { width, height } } }), p = await c.newPage(); p.on('pageerror', (e) => console.log('ERROR', e.message));
await p.goto(base + '/'); await p.waitForFunction(() => window.__engine?.stages?.length > 0); await p.waitForTimeout(1800); await p.mouse.move(width * 0.6, height * 0.5); await p.waitForTimeout(900);
const wordsOf = (id) => p.evaluate((id) => document.getElementById(id).innerText.replace(/\s+/g, ' '), id);
const to = (id) => p.evaluate(async ({ id, v }) => { const s = document.getElementById(id), E = window.__engine, goal = id === 'contact' ? document.documentElement.scrollHeight - innerHeight : s.getBoundingClientRect().top + scrollY + innerHeight * 1.05; let last = performance.now(), n = 0, y = scrollY; const t0 = last; while (y < goal - 1) { const now = await new Promise((ok) => requestAnimationFrame(ok)); y = Math.min(goal, y + v * Math.min(0.1, (now - last) / 1000)); last = now; n++; scrollTo({ top: y, behavior: 'instant' }); } return { fps: Math.round(n / ((performance.now() - t0) / 1000)), saving: E.saving, tier: E.tier }; }, { id, v: +speed });
for (const id of ['artc', 'inferscale', 'fleetright', 'kavachpay', 'bharatterminal', 'neurofin']) {
  const r = await to(id), before = await wordsOf(id); await p.waitForTimeout(+rest * 1000); const played = (await wordsOf(id)) !== before;
  await p.screenshot({ path: `${dir}/${id}-${size}.jpg`, type: 'jpeg', quality: 88 }); console.log(size, id.padEnd(15), played ? 'its event played by itself' : 'NOTHING HAPPENED BY ITSELF', JSON.stringify(r));
}
await to('contact').catch(() => {}); await p.waitForTimeout(1500); const v = p.video(); await c.close(); renameSync(await v.path(), `${dir}/visit-${size}.webm`); await b.close();
