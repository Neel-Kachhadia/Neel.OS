// The opening film, "How the Investigator began" (components/Film.tsx, public/film, lib/film-load): on a first visit to / and only then;
// its pages wait for real loading; Skip comes with the hero and ARTC; still pages under reduced motion; art and words are data.
import { test, expect, type Page } from '@playwright/test';
import { gzipSync } from 'node:zlib';
import { readFileSync, existsSync } from 'node:fs';
import film from '../public/film/film.json';

test.use({ storageState: { cookies: [], origins: [] } }); // a first visit: nothing remembered (the config's default is a returning visitor)

type W = { __film: { in: Record<string, number>; over: boolean; still: boolean; first?: number; log: { pages: number[]; end: number; ready?: number; how?: string } } };
const f = (page: Page) => page.evaluate(() => { const F = (window as unknown as W).__film; return { in: Object.keys(F.in), over: F.over, still: F.still, first: F.first, log: F.log }; });
const region = (page: Page) => page.getByRole('region', { name: /How the Investigator began/ });
const over = (page: Page) => expect(page.locator('html')).not.toHaveClass(/film/, { timeout: 60000 });

test('a first visit plays six pages, then the site: title lettered, page reachable, and never again', async ({ page }) => {
  test.setTimeout(120000);
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await expect(region(page)).toBeVisible(); await expect(page.locator('main')).toHaveAttribute('inert', '');
  await expect(page.locator('.intro-title')).toBeHidden();
  // the page number, seen and in the film's name; the words, said once
  await expect(page.locator('.fo')).toHaveText('Page 1 of 6'); await expect(region(page)).toHaveAccessibleName(/page 1 of 6/);
  await expect(page.locator('#film [role=status]')).toHaveText('In Bombay, every rupee passes through one street.');
  await expect(page.locator('.fo')).toHaveText('Page 3 of 6', { timeout: 30000 }); await expect(region(page)).toHaveAccessibleName(/page 3 of 6/);
  await over(page);
  const s = await f(page); expect(s.log.how).toBe('end'); expect(s.log.pages).toHaveLength(6); expect(s.in).toEqual(expect.arrayContaining(['hero', 'artc']));
  // no page is cut short
  film.pages.slice(0, 5).forEach((p, i) => expect(s.log.pages[i + 1] - s.log.pages[i]).toBeGreaterThanOrEqual(p.ms - 50));
  await expect(page.locator('#film')).toBeHidden(); await expect(page.locator('[inert]')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible(); expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.mouse.move(200, 300); await page.mouse.wheel(0, 400); await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(100);
  expect(errors).toEqual([]);
  const asked: string[] = []; page.on('request', (r) => { if (r.url().includes('/film/')) asked.push(r.url()); });
  await page.goto('/'); await expect(page.locator('.intro-title')).toBeVisible(); await expect(page.locator('#film')).toBeHidden(); await page.waitForTimeout(500); expect(asked).toEqual([]);
});

for (const path of ['/artc', '/contact', '/#fleetright', '/ledger', '/?film=0']) test(`no film at ${path}, and nothing of it is fetched`, async ({ page }) => {
  const asked: string[] = []; page.on('request', (r) => { if (r.url().includes('/film/')) asked.push(r.url()); });
  await page.goto(path, { waitUntil: 'load' }); await page.waitForTimeout(600);
  await expect(region(page)).toHaveCount(0); expect(asked).toEqual([]);
});

test('Skip only once the hero and ARTC are in: held back until then, then by click, Enter or Esc', async ({ page }) => {
  test.setTimeout(90000);
  let let_: () => void = () => {}; const gate = new Promise<void>((r) => { let_ = r; });
  await page.route('**/props/artc.json', async (r) => { await gate; await r.continue(); });
  await page.goto('/'); await expect(region(page)).toHaveAccessibleName(/loading/);
  const skip = page.getByRole('button', { name: 'Skip' });
  // the film waits at page 3 for ARTC, well past that page's own time; keys do nothing yet
  await expect(page.locator('.fo')).toHaveText('Page 3 of 6', { timeout: 30000 }); await page.waitForTimeout(film.pages[2].ms + 1500);
  await expect(page.locator('.fo')).toHaveText('Page 3 of 6'); await expect(skip).toBeHidden(); await page.keyboard.press('Escape'); expect((await f(page)).over).toBe(false);
  let_(); await expect(skip).toBeVisible(); await expect(region(page)).not.toHaveAccessibleName(/loading/);
  const b = (await skip.boundingBox())!; expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(44);
  await skip.click(); await over(page); expect((await f(page)).log.how).toBe('skip'); await expect(page.locator('.intro-title')).toBeVisible();
});
for (const key of ['Enter', 'Escape']) test(`${key} skips once it can`, async ({ page }) => {
  await page.goto('/'); await expect(page.getByRole('button', { name: 'Skip' })).toBeVisible({ timeout: 30000 });
  await page.keyboard.press(key); await over(page); expect((await f(page)).log.how).toBe('skip');
  await page.keyboard.press('Tab'); expect(await page.evaluate(() => document.activeElement !== document.body && !document.activeElement!.closest('#film'))).toBe(true);
});

test('a room that fails to load never holds the film', async ({ page }) => {
  test.setTimeout(90000); await page.route('**/props/artc.json', (r) => r.abort());
  await page.goto('/'); await expect(page.getByRole('button', { name: 'Skip' })).toBeVisible({ timeout: 30000 });
});
test('without its player or its pages, the site is simply there', async ({ page }) => {
  await page.route('**/film/film.js', (r) => r.abort()); await page.goto('/'); await over(page); await expect(page.locator('.intro-title')).toBeVisible();
  await page.unroute('**/film/film.js'); await page.route('**/film/film.json', (r) => r.abort()); await page.goto('/'); await over(page); await expect(page.locator('.intro-title')).toBeVisible(); await expect(page.locator('[inert]')).toHaveCount(0);
});

test('reduced motion: six still pages, about 2 s each, nothing moves', async ({ browser }) => {
  test.setTimeout(90000);
  const page = await (await browser.newContext({ reducedMotion: 'reduce', storageState: { cookies: [], origins: [] } })).newPage(); await page.goto('/');
  await expect(region(page)).toBeVisible(); let moving = 0;
  while (!(await f(page)).over) { moving += await page.evaluate(() => document.getElementById('film')!.getAnimations({ subtree: true }).length); await page.waitForTimeout(300); }
  const s = await f(page); expect(moving).toBe(0); expect(s.still).toBe(true); expect(s.log.pages).toHaveLength(6);
  s.log.pages.slice(1).forEach((t, i) => expect(t - s.log.pages[i]).toBeGreaterThanOrEqual(1950));
  await page.context().close();
});

test('the film starts on its own: at most 60 KB of JS gzip, and its first panel shows with none of the site’s code in', async ({ page }) => {
  await page.route('**/_next/static/**/*.js', () => {}); // (the site's bundles never arrive)
  await page.goto('/', { waitUntil: 'commit' });
  await expect.poll(() => page.evaluate(() => (window as unknown as W).__film?.first ?? 0), { timeout: 15000 }).toBeGreaterThan(0);
  expect(await page.locator('#film .lf').first().locator('img').evaluateAll((is) => is.every((i) => (i as HTMLImageElement).naturalWidth > 0))).toBe(true);
  const html = await (await page.request.get('/')).text(), inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).filter((s) => /__film|classList/.test(s)).join('');
  const kb = (gzipSync(readFileSync('public/film/film.js')).length + gzipSync(readFileSync('public/film/film.json')).length + gzipSync(inline).length) / 1024;
  console.log(`film start: ${kb.toFixed(1)} KB gzip (player, pages' data, inline start)`); expect(kb).toBeLessThanOrEqual(60);
});

test('every panel’s art is a file named in film.json: another name shows another picture', async ({ page }) => {
  const names: string[] = [];
  const walk = (o: unknown): void => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { if (k === 'src') names.push(...[v as string | string[]].flat()); else walk(v); } }; walk(film);
  expect(names.length).toBeGreaterThan(20); for (const n of names) expect(existsSync(`public/film/${n}`), n).toBe(true);
  const changed = JSON.parse(JSON.stringify(film)); changed.pages[1].panels[0].layers = [{ src: 'new-art.png' }]; delete changed.pages[1].panels[0].phone?.layers;
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
  await page.route('**/film/film.json', (r) => r.fulfill({ json: changed })); await page.route('**/film/new-art.png', (r) => r.fulfill({ body: png, contentType: 'image/png' }));
  await page.goto('/'); const im = page.locator('#film img[src="/film/new-art.png"]'); await expect(im).toHaveCount(1); await expect.poll(() => im.evaluate((i) => (i as HTMLImageElement).naturalWidth)).toBe(1);
});
