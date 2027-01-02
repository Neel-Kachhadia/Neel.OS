// stills of a room after a press: node scripts/room-shot.mjs <base> <out prefix> <room> <desktop|phone> "<button text>" <seconds>... (writes <out>-line.png and <out>-<seconds>.png)
import { launch } from './browser.mjs';
const [base, out, id, size, sel, ...ts] = process.argv.slice(2), phone = size === 'phone', b = await launch(), c = await b.newContext(phone ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1440, height: 810 } }), p = await c.newPage();
await p.goto(`${base}/?tier=mid#${id}`); await p.mouse.move(2, 2); await p.waitForFunction((id) => document.querySelector(`#${id} [data-stage]`)?.dataset.loaded === 'on', id, { timeout: 30000 }); await p.waitForTimeout(1200);
if (sel) { const l = p.locator(`#${id}`).getByText(sel, { exact: false }).first(); await p.keyboard.press('Tab'); await l.evaluate((e) => (e.closest('button') ?? e.closest('label') ?? e).focus({ preventScroll: true })); await p.waitForTimeout(400); await p.screenshot({ path: `${out}-line.png` }); await l.evaluate((e) => (e.closest('button') ?? e.closest('label') ?? e).click()); }
const t0 = Date.now(); for (const t of ts) { await p.waitForTimeout(Math.max(0, +t * 1000 - (Date.now() - t0))); await p.screenshot({ path: `${out}-${t}.png` }); }
await b.close();
