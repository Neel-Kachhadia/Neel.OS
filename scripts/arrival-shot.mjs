// stills of a tram arrival as time plays it: node scripts/arrival-shot.mjs <base> <out prefix> <room> <desktop|phone> <seconds>...
import { launch } from './browser.mjs';
const [base, out, id, size, ...ts] = process.argv.slice(2), phone = size === 'phone', b = await launch(), c = await b.newContext(phone ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1440, height: 810 } }), p = await c.newPage();
await p.goto(base + '/?tier=mid'); await p.waitForFunction(() => window.__engine?.stages?.length > 0); await p.mouse.move(5, 5);
await p.evaluate((id) => { const s = document.getElementById(id); window.__to = (k) => scrollTo({ top: s.getBoundingClientRect().top + scrollY + k * innerHeight, behavior: 'instant' }); window.__to(-1.3); }, id);
await p.waitForTimeout(300); await p.evaluate(() => window.__to(-0.9)); await p.waitForFunction((id) => [...window.__engine.painted.entries()].find(([k]) => k.startsWith(id + '|'))?.[1].ready, id, { timeout: 20000 });
await p.evaluate(() => window.__to(0.3)); const t0 = Date.now();
for (const t of ts) { await p.waitForTimeout(Math.max(0, +t * 1000 - (Date.now() - t0))); await p.screenshot({ path: `${out}-${t}.png` }); console.log(t, await p.evaluate((id) => { const P = [...window.__engine.painted.entries()].find(([k]) => k.startsWith(id + '|'))[1], s = window.__engine.stages.find((s) => s.scene === id); return [s.came, s.tram.x, P.door[0]].map((v) => +v.toFixed(2)); }, id)); }
await b.close();
