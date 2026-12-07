// Scripted visit in headed Chrome on the real GPU: video, fps per phase, JS (gzip) and image bytes.
// Needs the production server: `npm run build && npx next start -p 3100`.
// usage: [CHROME_PATH=…] [DISPLAY=…] node scripts/record.mjs <label> [tier=auto|high|mid|lite] [rm]   -> review/phase2/<label>/<width>/{*.webm, report.json}
import { devices } from '@playwright/test';
import { root, launch } from './browser.mjs';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const [label = 'run', tier = 'auto', rm] = process.argv.slice(2);
const base = 'http://localhost:3100/';
const VIEWPORTS = { 1440: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }, 390: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 2.625 } };
const browser = await launch(['--ignore-gpu-blocklist']);
const summary = {};

for (const [w, vp] of Object.entries(VIEWPORTS)) {
  const dir = `${root}review/phase2/${label}/${w}`; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const ctx = await browser.newContext({ ...vp, reducedMotion: rm ? 'reduce' : 'no-preference', recordVideo: { dir, size: vp.viewport } });
  const page = await ctx.newPage(), bytes = { js: 0, jsGz: 0, img: 0, font: 0, other: 0 }, errors = [];
  page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('response', async (r) => { try { const b = await r.body(), t = r.request().resourceType(); if (t === 'script') { bytes.js += b.length; bytes.jsGz += gzipSync(b).length; } else if (t === 'image') bytes.img += b.length; else if (t === 'font') bytes.font += b.length; else bytes.other += b.length; } catch {} });
  const phases = [];
  const mark = async (name, fn) => { await page.evaluate(() => { window.__mark = performance.now(); }); await fn(); const r = await page.evaluate(() => { const f = window.__engine.frames.filter((t) => t >= window.__mark), d = f.slice(1).map((t, i) => t - f[i]).sort((a, b) => a - b); return { frames: d.length, fps: d.length ? Math.round(1000 / (d.reduce((a, b) => a + b, 0) / d.length)) : 0, p95ms: d.length ? +d[Math.floor(d.length * 0.95)].toFixed(1) : 0, over20ms: d.filter((x) => x > 20).length, tier: document.documentElement.dataset.tier }; }); phases.push({ name, ...r }); };
  const scroll = async (to, ms = 1400) => page.evaluate(async ([to, ms]) => { const y0 = scrollY, y1 = to * innerHeight, t0 = performance.now(); await new Promise((ok) => { const f = (t) => { const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; scrollTo(0, y0 + (y1 - y0) * e); k < 1 ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f); }); }, [to, ms]);
  const box = (id) => page.evaluate((id) => { const r = document.querySelector(`[data-object="${id}"]`).getBoundingClientRect(); return { x: r.x + r.width * 0.55, y: r.y + r.height * 0.75 }; }, id);
  const phone = w === '390';
  const t0 = Date.now();
  await page.goto(base + (tier === 'auto' ? '' : `?tier=${tier}`), { waitUntil: 'load' });
  const lcp = await page.evaluate(() => new Promise((ok) => new PerformanceObserver((l) => ok(Math.round(l.getEntries().at(-1).startTime))).observe({ type: 'largest-contentful-paint', buffered: true })));
  await mark('intro idle (3 s)', () => page.waitForTimeout(3000));
  if (!phone) await mark('lamp over the clock', async () => { const c = await box('clock'); await page.mouse.move(c.x - 200, c.y + 150, { steps: 5 }); await page.mouse.move(c.x, c.y, { steps: 30 }); await page.waitForTimeout(1500); });
  await mark('scroll: title card, arrival and iris', async () => { await scroll(1.45, 1600); await scroll(2.55, 2200); });
  await mark('scroll: panel in', () => scroll(phone ? 2.7 : 3.15, 1800));
  const click = async (name) => { const b = page.locator('#artc').getByRole('button', { name }); phone ? await b.tap() : await b.click(); };
  if (phone) await scroll(3.32, 600);
  await mark('lamp/tap on counter A2', async () => { const c = await box('a2'); if (phone) await page.touchscreen.tap(c.x, Math.min(c.y, 380)); else { await page.mouse.move(c.x - 300, c.y - 150, { steps: 5 }); await page.mouse.move(c.x, c.y, { steps: 30 }); } await page.waitForTimeout(4000); });
  await mark('copies off: the pile grows', async () => { await click(/Turn copies (on|off)/); await page.waitForTimeout(6000); });
  await mark('copies on', async () => { await click(/Turn copies (on|off)/); await page.waitForTimeout(4000); });
  await mark('A2 healthy', async () => { await click(/Recover A2|Stall A2/); await page.waitForTimeout(3000); });
  await mark('reveal all', async () => { await click(/Reveal all|Cover all/); await page.waitForTimeout(2500); await click(/Reveal all|Cover all/); await page.waitForTimeout(800); });
  // InferScale: title card, iris, the policy toggle, Reveal all
  const top = (id) => page.evaluate((id) => document.getElementById(id).offsetTop / innerHeight, id);
  const isTop = await top('inferscale');
  await mark('scroll: InferScale card, arrival and iris', () => scroll(isTop + (phone ? 1.95 : 2.0), 2600));
  await mark('lamp/tap on the teleprinter', async () => { const c = await box('press'); if (phone) await page.touchscreen.tap(c.x, Math.min(c.y, 380)); else { await page.mouse.move(c.x - 300, c.y - 100, { steps: 5 }); await page.mouse.move(c.x, c.y, { steps: 30 }); } await page.waitForTimeout(3000); });
  const isClick = async (name) => { const b = page.locator('#inferscale').getByRole('button', { name }); phone ? await b.tap() : await b.click(); };
  await mark('chat first', async () => { await isClick(/Chat first/); await page.waitForTimeout(5000); });
  await mark('InferScale reveal all', async () => { await isClick(/Reveal all|Cover all/); await page.waitForTimeout(2500); await isClick(/Reveal all|Cover all/); await page.waitForTimeout(800); });
  // FleetRight: title card, iris, the crowd, a bad plan, a closed floor, Reveal all
  const frTop = await top('fleetright');
  await mark('scroll: FleetRight card, arrival and iris', () => scroll(frTop + (phone ? 1.95 : 2.0), 2600));
  const frClick = async (name) => { const b = page.locator('#fleetright').getByRole('button', { name }); phone ? await b.tap() : await b.click(); };
  await mark('lamp/tap on the lodge', async () => { const c = await box('lodge'); if (phone) await page.touchscreen.tap(c.x, Math.min(c.y, 380)); else { await page.mouse.move(c.x - 300, c.y - 100, { steps: 5 }); await page.mouse.move(c.x, c.y, { steps: 30 }); } await page.waitForTimeout(3000); });
  await mark('crowd to 100%', async () => { await page.locator('#fleetright input[type=range]').fill('100'); await page.waitForTimeout(5000); });
  await mark('bad plan', async () => { await frClick(/bad plan/); await page.waitForTimeout(3500); });
  await mark('close floor 3', async () => { await frClick(/Close floor 3/); await page.waitForTimeout(4000); await frClick(/Reopen floor 3/); });
  await mark('FleetRight reveal all', async () => { await frClick(/Reveal all|Cover all/); await page.waitForTimeout(2500); await frClick(/Reveal all|Cover all/); await page.waitForTimeout(800); });
  // KavachPay: title card, iris, a burst against the wall, the same burst checked-then-paid, a revocation, Reveal all
  const kpTop = await top('kavachpay');
  await mark('scroll: KavachPay card, arrival and iris', () => scroll(kpTop + (phone ? 1.95 : 2.0), 2600));
  const kpClick = async (name) => { const b = page.locator('#kavachpay').getByRole('button', { name }); phone ? await b.tap() : await b.click(); };
  const kpReady = () => page.waitForFunction(() => document.querySelector('#kavachpay .once').getAttribute('aria-disabled') === 'false', null, { timeout: 15000 });
  await mark('lamp/tap on the strong room', async () => { const c = await box('vault'); if (phone) await page.touchscreen.tap(c.x, Math.min(c.y, 330)); else { await page.mouse.move(c.x - 300, c.y - 100, { steps: 5 }); await page.mouse.move(c.x, c.y, { steps: 30 }); } await page.waitForTimeout(2500); });
  await mark('burst against the wall', async () => { await kpReady(); await kpClick(/Send a burst/); await page.waitForTimeout(3500); });
  await mark('check, then pay: burst', async () => { await kpClick(/Check, then pay/); await kpReady(); await kpClick(/Send a burst/); await page.waitForTimeout(3500); });
  await mark('revoke', async () => { await kpClick(/Reserve first/); await kpClick(/Revoke the mandate/); await page.waitForTimeout(3000); await kpClick(/Restore the mandate/); await page.waitForTimeout(1500); });
  await mark('KavachPay reveal all', async () => { await kpClick(/Reveal all|Cover all/); await page.waitForTimeout(2500); await kpClick(/Reveal all|Cover all/); await page.waitForTimeout(800); });
  // BharatTerminal: title card, iris, the lamp on the board, the feed cut until the board goes blank, a guess, a refused fetch, Reveal all
  const btTop = await top('bharatterminal');
  await mark('scroll: BharatTerminal card, arrival and iris', () => scroll(btTop + (phone ? 1.95 : 2.0), 2600));
  const btClick = async (name) => { const b = page.locator('#bharatterminal').getByRole('button', { name }); phone ? await b.tap() : await b.click(); };
  await mark('lamp/tap on the quote board', async () => { const c = await box('quotes'); if (phone) await page.touchscreen.tap(c.x, Math.min(c.y, 330)); else { await page.mouse.move(c.x - 300, c.y - 100, { steps: 5 }); await page.mouse.move(c.x, c.y, { steps: 30 }); } await page.waitForTimeout(2500); });
  await mark('cut the feed', async () => { await btClick(/Cut the feed/); await page.waitForTimeout(6500); });
  await mark('guess a price', async () => { await btClick(/Guess a price/); await page.waitForTimeout(3000); await btClick(/Leave it blank/); await btClick(/Restore the feed/); await page.waitForTimeout(2000); });
  await mark('exchange rate-limits', async () => { await btClick(/Exchange rate-limits/); await page.waitForTimeout(4000); });
  await mark('BharatTerminal reveal all', async () => { await btClick(/Reveal all|Cover all/); await page.waitForTimeout(2500); await btClick(/Reveal all|Cover all/); await page.waitForTimeout(800); });
  // NeuroFin: title card, iris, the lamp on the ledger, payday, a handed-in bill, one drawer, Reveal all
  const nfTop = await top('neurofin');
  await mark('scroll: NeuroFin card, arrival and iris', () => scroll(nfTop + (phone ? 1.95 : 2.0), 2600));
  const nfClick = async (name) => { const b = page.locator('#neurofin').getByRole('button', { name }); phone ? await b.tap() : await b.click(); };
  await mark('lamp/tap on the ledger', async () => { const c = await box('ledger'); if (phone) await page.touchscreen.tap(c.x, Math.min(c.y, 330)); else { await page.mouse.move(c.x - 300, c.y - 100, { steps: 5 }); await page.mouse.move(c.x, c.y, { steps: 3 }); } await page.waitForTimeout(2500); });
  await mark('payday', async () => { await nfClick(/^Payday$/); await page.waitForTimeout(4000); });
  await mark('hand in a bill', async () => { await nfClick(/Festival gifts/); await page.waitForTimeout(4500); });
  await mark('one drawer', async () => { await nfClick(/One drawer/); await page.waitForTimeout(4500); await nfClick(/Sorted by kind/); await page.waitForTimeout(1500); });
  await mark('NeuroFin reveal all', async () => { await nfClick(/Reveal all|Cover all/); await page.waitForTimeout(2500); await nfClick(/Reveal all|Cover all/); await page.waitForTimeout(800); });
  await mark('scroll to the end', () => scroll(nfTop + 8, 2400));
  const live = await page.locator('#artc [role=status]').innerText();
  const report = { label, width: +w, tier: phases.at(-1).tier, requestedTier: tier, reducedMotion: !!rm, lcpMs: lcp, lcpCeilingMs: +w === 390 ? 600 : 500, lcpOver: lcp > (+w === 390 ? 600 : 500), secs: Math.round((Date.now() - t0) / 1000), phases, bytes: Object.fromEntries(Object.entries(bytes).map(([k, v]) => [k + 'KB', Math.round(v / 102.4) / 10])), live, errors };
  writeFileSync(`${dir}/report.json`, JSON.stringify(report, null, 1));
  await ctx.close(); summary[w] = report;
  console.log(`\n${w}  tier ${report.tier}  LCP ${lcp} ms  JS ${report.bytes.jsGzKB} KB gzip  images ${report.bytes.imgKB} KB  fonts ${report.bytes.fontKB} KB  errors ${errors.length}`);
  for (const p of phases) console.log(`  ${p.name.padEnd(30)} ${String(p.fps).padStart(4)} fps  p95 ${String(p.p95ms).padStart(5)} ms  >20ms: ${p.over20ms}/${p.frames}`);
  if (errors.length) console.log('  errors:', errors.slice(0, 5));
}
await browser.close();
