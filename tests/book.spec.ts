// "The Book That Wouldn't Shut" (/lab/book). The story rules and the visitor's press run without a browser: 400 random visits.
import { test, expect } from '@playwright/test';
import { moves } from '../lib/book/moves';
import { ask, begin, broken, type Ask } from '../lib/book/rules';
import { Press } from '../lib/book/press';
import { Score } from '../lib/book/score';
import { COVER, F, FALL_FRAMES, MOVE, T } from '../lib/book/timing';

/** a small seeded random, so that a failing run can be run again */
const rnd = (a: number) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const only = (name: string) => test.skip(name.includes('390'), 'no browser: once is enough');

test('400 random visits with random presses: one copy, one counted, the page waits for the pole, always an end', ({}, info) => {
  only(info.project.name); let presses = 0, replays = 0;
  for (let run = 0; run < 400; run++) {
    const r = rnd(run + 1), score = new Score(), press = new Press(), hz = [30, 60, 90, 144][Math.floor(r() * 4)]; let held = false, frames = 0, again = r() < 0.3 ? 1 + Math.floor(r() * 2) : 0;
    while (score.t < T.end || again > 0) {
      if (score.t >= T.end) { again--; replays++; score.to(COVER.start); }
      const x = r(); if (x < 0.12) { press.down(r() * 1.4 - 0.2, r() * 1.4 - 0.2); held = true; presses++; } else if (x < 0.24) { press.up(); held = false; } else if (x > 0.9995) { score.to(COVER.start); replays++; } else if (x > 0.9992) score.to(T.end);
      const dt = r() < 0.02 ? 0.064 : (1 / hz) * (0.7 + r() * 0.6); press.step(dt); score.to(score.t + dt);
      // (plain checks here: half a million frames)
      const y = score.story, wrong = broken(y) ?? (y.pole !== 'down' && score.fall > 6 * F + 1e-9 ? 'the page moved before the pole was down' : y.counted && y.copy !== 'counted' ? 'counted, and not the copy' : y.first === 'counted' ? 'the late one counted' : null); if (wrong) throw new Error(`run ${run} at ${score.t}: ${wrong}`);
      for (const n of [...press.cover, ...press.sheet]) if (!Number.isFinite(n) || Math.abs(n) > 5.001) throw new Error(`run ${run}: bend ${n}`);
      if (++frames > 20000) throw new Error(`run ${run}: stuck at ${score.t}`);
    }
    if (held) press.up(); for (let i = 0; i < 600; i++) press.step(1 / 240);
    expect(score.story, `run ${run}`).toMatchObject({ first: 'void', copy: 'counted', copies: 1, counted: 1, wedge: 'out', pole: 'down', page: 'down' });
    expect(Math.max(...press.cover.map(Math.abs), ...press.sheet.map(Math.abs)), 'it pushed back').toBeLessThan(0.01);
  }
  console.log(`400 visits, ${presses} presses, ${replays} replays: no broken rule, none stuck`);
});

test('the rules refuse anything out of order, 20,000 random asks', ({}, info) => {
  only(info.project.name); const all: Ask[] = ['jam', 'copy', 'flick', 'land', 'count', 'wedge', 'void', 'tip', 'poleDown', 'fall', 'shut'], r = rnd(9); let ends = 0;
  for (let i = 0; i < 400; i++) { const s = begin(); for (let k = 0; k < 50; k++) { ask(s, all[Math.floor(r() * all.length)]); expect(broken(s)).toBeNull(); if (s.page !== 'up') expect(s.pole).toBe('down'); if (s.pole !== 'stands') expect(s.wedge).toBe('out'); } if (s.page === 'down') ends++; }
  expect(ends).toBeGreaterThan(0); const s = begin(); expect(ask(s, 'fall')).toBe(false); expect(ask(s, 'copy')).toBe(false); expect(s).toEqual(begin());
});

test('the numbers of the story: 1.4 s still, 8 frames of jolt, pole 10, page 12, thud 3, and each cause before its effect', ({}, info) => {
  only(info.project.name); expect(COVER.jolt - COVER.start).toBeCloseTo(1.4); expect(COVER.joltFrames).toEqual({ wait: 3, snap: 2, settle: 3 }); expect(FALL_FRAMES).toEqual({ tip: 10, fall: 12, thud: 3 });
  expect((T.poleDown - T.tip) / F).toBeCloseTo(10); expect((T.thud - T.poleDown) / F).toBeCloseTo(12); expect((T.shut - T.thud) / F).toBeCloseTo(3); expect(T.land - T.flick).toBeCloseTo(0.96); expect(MOVE.to - MOVE.from).toBeCloseTo(1.26);
  const order = [T.jam, T.pull1, T.back1, T.pull2, T.back2, T.still, T.peel, T.lift, T.peeled, T.caught, T.flick, T.land, T.stampDown, T.counted, T.wedgeOut, T.stampUp, T.fold, T.folded, T.tip, T.poleDown, T.thud, T.shut, T.end]; for (let i = 1; i < order.length; i++) expect(order[i], `step ${i}`).toBeGreaterThan(order[i - 1]); expect(T.wedgeOut - T.counted, 'the wedge leaves in the same hit').toBeLessThanOrEqual(3 * F + 1e-9);
});

test('the three hard movements: no jump, no hole, the same whatever the frame rate; the second pull is the harder', ({}, info) => {
  only(info.project.name); const flat = (o: object): number[] => Object.values(o).flat().map(Number), all = (t: number) => [...flat(moves.jam(t)), ...((d) => [d.stamp / 6, d.give / 2, d.out / 2, d.jump, d.spin, d.lean / 60, d.sink])(moves.drop(t)), ...[false, true].flatMap((w) => { const s = moves.shot(t, w); return [s.x, s.y, s.z, s.cx / 100, s.cy / 100, s.h / 100, s.yaw, s.roll]; })];
  let last = all(0); for (let i = 1; i <= T.end * 240; i++) { const t = i / 240, now = all(t); now.forEach((v, k) => { if (!Number.isFinite(v) || Math.abs(v - last[k]) > 0.12) throw new Error(`value ${k} jumps from ${last[k]} to ${v} at ${t}`); }); last = now; }
  const low = (a: number, b: number) => { let m = 0; for (let t = a; t < b; t += 1 / 240) m = Math.min(m, moves.jam(t).y); return m; }; expect(low(T.pull2, T.back2)).toBeLessThan(low(T.pull1, T.back1)); expect(moves.jam(T.still).x).toBeCloseTo(0, 2); expect(moves.jam(T.still).tight).toBeGreaterThan(moves.jam(T.back1).tight);
  expect(moves.drop(T.tip).out, 'the wedge is out before the pole goes').toBeCloseTo(1); for (let t = 0; t < T.tip; t += F / 4) expect(Math.abs(moves.drop(t).lean), 'it only wobbles').toBeLessThan(4.5); expect(moves.drop(T.counted).stamp).toBeCloseTo(1); expect(moves.drop(T.counted - F * 5).stamp).toBeLessThan(0); expect(moves.drop(T.poleDown).lean).toBeCloseTo(90, 0);
});

test('the cover reads without JavaScript, and says Bombay', async ({ browser }) => {
  const c = await browser.newContext({ javaScriptEnabled: false }), p = await c.newPage(); await p.goto('/lab/book');
  await expect(p.getByRole('heading', { level: 1 })).toHaveText(/NEEL\s*KACHHADIA\s*Backend and AI Engineer\s*Bombay/); await expect(p.getByRole('heading', { level: 1 })).toBeVisible(); expect(await p.content()).not.toContain('Mumbai'); await c.close();
});

test('the film code is asked for only after the words and the first picture, and the whole page is under 4 MB', async ({ page }) => {
  test.setTimeout(60000); const cdp = await page.context().newCDPSession(page); await cdp.send('Network.enable'); let bytes = 0; const by: Record<string, number> = {}, url: Record<string, string> = {};
  cdp.on('Network.requestWillBeSent', (e) => { url[e.requestId] = e.request.url; }); cdp.on('Network.loadingFinished', (e) => { bytes += e.encodedDataLength; by[new URL(url[e.requestId] ?? 'http://x/?').pathname.split('/').pop()!] = Math.round(e.encodedDataLength / 1024); });
  await page.goto('/lab/book'); await page.waitForSelector('.bkf[data-live]', { timeout: 30000 }); await page.waitForTimeout(1500);
  const t = await page.evaluate(() => { const e = performance.getEntriesByType('resource') as PerformanceResourceTiming[], pic = e.find((x) => x.name.endsWith('first.webp'))!, glb = e.find((x) => x.name.endsWith('.glb'))!; return { paint: performance.getEntriesByName('first-contentful-paint')[0].startTime, pic: pic.responseEnd, film: glb.startTime }; });
  console.log(`/lab/book: ${(bytes / 1024 / 1024).toFixed(2)} MB`, Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([n, k]) => `${n} ${k} KB`).join(', '), t);
  expect(bytes).toBeLessThan(4 * 1024 * 1024); expect(t.film).toBeGreaterThan(t.paint); expect(t.film).toBeGreaterThan(t.pic);
});

test('press, skip and replay; Space bends the book and it pushes back', async ({ page }) => {
  test.setTimeout(60000); const bad: string[] = []; page.on('pageerror', (e) => bad.push(String(e))); await page.goto('/lab/book'); await page.waitForSelector('.bkf[data-live]', { timeout: 30000 });
  await page.keyboard.down('Space'); await page.waitForTimeout(200); expect(await page.evaluate(() => Math.max(...[...window.__book!.press.cover, ...window.__book!.press.sheet].map(Math.abs)))).toBeGreaterThan(0.2); await page.keyboard.up('Space');
  await page.getByRole('button', { name: 'Press the book' }).click({ position: { x: 150, y: 200 } }); await page.getByRole('button', { name: 'Skip' }).click(); await expect(page.getByRole('button', { name: 'Replay' })).toBeVisible();
  expect(await page.evaluate(() => window.__book!.score.story)).toMatchObject({ copies: 1, counted: 1, pole: 'down', page: 'down' }); await page.getByRole('button', { name: 'Replay' }).click(); await expect(page.getByRole('button', { name: 'Skip' })).toBeVisible(); expect(bad).toEqual([]);
});

test('reduced motion: the still version, six pictures, no film code', async ({ page }) => {
  const js: string[] = []; page.on('request', (r) => { if (/\.glb|parts\.webp|page\.webp/.test(r.url())) js.push(r.url()); }); await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto('/lab/book'); await expect(page.locator('.bkf-stills img')).toHaveCount(6);
  for (const im of await page.locator('.bkf-stills img').all()) { await im.scrollIntoViewIfNeeded(); await expect.poll(() => im.evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth)).toBeGreaterThan(0); expect(await im.getAttribute('alt')).toBeTruthy(); } await expect(page.getByRole('heading', { level: 1 })).toBeAttached(); expect(js).toEqual([]);
});
