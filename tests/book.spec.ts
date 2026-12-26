// "The Book That Wouldn't Shut" (/lab/book). The story rules and the visitor's press run without a browser: 400 random visits.
import { test, expect } from '@playwright/test';
import { ask, begin, broken, type Ask } from '../lib/book/rules';
import { Press } from '../lib/book/press';
import { Score } from '../lib/book/score';
import { COVER, F, FALL_FRAMES, T } from '../lib/book/timing';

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
    expect(score.story, `run ${run}`).toMatchObject({ first: 'void', copy: 'counted', copies: 1, counted: 1, tokens: 0, pole: 'down', page: 'down' });
    expect(Math.max(...press.cover.map(Math.abs), ...press.sheet.map(Math.abs)), 'it pushed back').toBeLessThan(0.01);
  }
  console.log(`400 visits, ${presses} presses, ${replays} replays: no broken rule, none stuck`);
});

test('the rules refuse anything out of order, 20,000 random asks', ({}, info) => {
  only(info.project.name); const all: Ask[] = ['jam', 'token', 'copy', 'flick', 'land', 'count', 'void', 'tip', 'poleDown', 'fall', 'shut'], r = rnd(9); let ends = 0;
  for (let i = 0; i < 400; i++) { const s = begin(); for (let k = 0; k < 50; k++) { ask(s, all[Math.floor(r() * all.length)]); expect(broken(s)).toBeNull(); if (s.page !== 'up') expect(s.pole).toBe('down'); } if (s.page === 'down') ends++; }
  expect(ends).toBeGreaterThan(0); const s = begin(); expect(ask(s, 'fall')).toBe(false); expect(ask(s, 'copy')).toBe(false); expect(s).toEqual(begin());
});

test('the numbers of the story: 8 frames of jolt, 18 of page fall, a beat before he acts', ({}, info) => {
  only(info.project.name); expect(COVER.joltFrames).toEqual({ wait: 3, snap: 2, settle: 3 }); expect(FALL_FRAMES).toEqual({ tip: 6, fall: 8, thud: 4 }); expect((T.shut - T.tip) / F).toBeCloseTo(18); expect((T.poleDown - T.tip) / F).toBeCloseTo(6); expect((T.thud - T.poleDown) / F).toBeCloseTo(8);
  expect(T.token - T.still).toBeGreaterThan(0.3); expect(T.shut).toBeLessThanOrEqual(6); for (const [a, b] of [[T.jam, T.still], [T.land, T.counted], [T.counted, T.folded], [T.folded, T.tip]]) expect(b).toBeGreaterThan(a);
});

test('the cover reads without JavaScript, and says Bombay', async ({ browser }) => {
  const c = await browser.newContext({ javaScriptEnabled: false }), p = await c.newPage(); await p.goto('/lab/book');
  await expect(p.getByRole('heading', { level: 1 })).toHaveText(/NEEL\s*KACHHADIA\s*Backend and AI Engineer\s*Bombay/); await expect(p.getByRole('heading', { level: 1 })).toBeVisible(); expect(await p.content()).not.toContain('Mumbai'); await c.close();
});

test('the film code is asked for only after the words and the first picture, and the whole page is under 3 MB', async ({ page }) => {
  test.setTimeout(60000); const cdp = await page.context().newCDPSession(page); await cdp.send('Network.enable'); let bytes = 0; const by: Record<string, number> = {}, url: Record<string, string> = {};
  cdp.on('Network.requestWillBeSent', (e) => { url[e.requestId] = e.request.url; }); cdp.on('Network.loadingFinished', (e) => { bytes += e.encodedDataLength; by[new URL(url[e.requestId] ?? 'http://x/?').pathname.split('/').pop()!] = Math.round(e.encodedDataLength / 1024); });
  await page.goto('/lab/book'); await page.waitForSelector('.bkf[data-live]', { timeout: 30000 }); await page.waitForTimeout(1500);
  const t = await page.evaluate(() => { const e = performance.getEntriesByType('resource') as PerformanceResourceTiming[], pic = e.find((x) => x.name.endsWith('first.webp'))!, glb = e.find((x) => x.name.endsWith('.glb'))!; return { paint: performance.getEntriesByName('first-contentful-paint')[0].startTime, pic: pic.responseEnd, film: glb.startTime }; });
  console.log(`/lab/book: ${(bytes / 1024 / 1024).toFixed(2)} MB`, Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([n, k]) => `${n} ${k} KB`).join(', '), t);
  expect(bytes).toBeLessThan(3 * 1024 * 1024); expect(t.film).toBeGreaterThan(t.paint); expect(t.film).toBeGreaterThan(t.pic);
});

test('press, skip and replay; Space bends the book and it pushes back', async ({ page }) => {
  test.setTimeout(60000); const bad: string[] = []; page.on('pageerror', (e) => bad.push(String(e))); await page.goto('/lab/book'); await page.waitForSelector('.bkf[data-live]', { timeout: 30000 });
  await page.keyboard.down('Space'); await page.waitForTimeout(200); expect(await page.evaluate(() => Math.max(...[...window.__book!.press.cover, ...window.__book!.press.sheet].map(Math.abs)))).toBeGreaterThan(0.2); await page.keyboard.up('Space');
  await page.getByRole('button', { name: 'Press the book' }).click({ position: { x: 150, y: 200 } }); await page.getByRole('button', { name: 'Skip' }).click(); await expect(page.getByRole('button', { name: 'Replay' })).toBeVisible();
  expect(await page.evaluate(() => window.__book!.score.story)).toMatchObject({ copies: 1, counted: 1, pole: 'down', page: 'down' }); await page.getByRole('button', { name: 'Replay' }).click(); await expect(page.getByRole('button', { name: 'Skip' })).toBeVisible(); expect(bad).toEqual([]);
});

test('reduced motion: the still version, six pictures, no film code', async ({ page }) => {
  const js: string[] = []; page.on('request', (r) => { if (/\.(glb|ktx2|wasm)/.test(r.url())) js.push(r.url()); }); await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto('/lab/book'); await expect(page.locator('.bkf-stills img')).toHaveCount(6);
  for (const im of await page.locator('.bkf-stills img').all()) { await im.scrollIntoViewIfNeeded(); await expect.poll(() => im.evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth)).toBeGreaterThan(0); expect(await im.getAttribute('alt')).toBeTruthy(); } await expect(page.getByRole('heading', { level: 1 })).toBeAttached(); expect(js).toEqual([]);
});
