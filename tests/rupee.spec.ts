// "The Runaway Rupee" (?film=rupee; components/Film.tsx, public/film/rupee*.js): shown only when asked for, on every such visit; its words are
// said once each; Skip comes with the hero and ARTC; seven still pictures wherever it cannot move; the start fits in 60 KB.
// CI draws in software, where the film itself chooses its still pictures; the moving film is played on the real GPU by scripts/rupee-real.mjs.
import { test, expect, type Page } from '@playwright/test';
import { gzipSync } from 'node:zlib';
import { readFileSync, statSync } from 'node:fs';

type W = { __film: { over: boolean; still: boolean; log: { pages: number[]; how?: string } }; __said: string[] };
const region = (page: Page) => page.getByRole('region', { name: /The Runaway Rupee/ });
const over = (page: Page) => expect(page.locator('html')).not.toHaveClass(/film/, { timeout: 45000 });
const how = (page: Page) => page.evaluate(() => (window as unknown as W).__film.log.how);
// everything the live region says, in order
const listen = (page: Page) => page.addInitScript(() => { const w = window as unknown as W; w.__said = []; let last = ''; new MutationObserver(() => { const s = document.querySelector('#film [role=status]')?.textContent ?? ''; if (s && s !== last) w.__said.push(s); last = s; }).observe(document, { childList: true, characterData: true, subtree: true }); }); // (from the first moment: on a slow runner the first line is said before DOMContentLoaded)

test('reduced motion: seven still pictures, the three lines said once each, then the site; and again when asked again', async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message)); const asked: string[] = []; page.on('request', (r) => { if (r.url().includes('/film/')) asked.push(new URL(r.url()).pathname); });
  await page.emulateMedia({ reducedMotion: 'reduce' }); await listen(page); await page.goto('/?film=rupee');
  await expect(region(page)).toBeVisible(); await expect(page.locator('main')).toHaveAttribute('inert', ''); await expect(page.locator('.intro-title')).toBeHidden();
  await over(page); expect(await how(page)).toBe('end');
  const said = await page.evaluate(() => (window as unknown as W).__said); expect(said).toHaveLength(7);
  for (const line of ['One rupee went missing.', 'Nobody noticed.', 'One man did.']) expect(said.filter((s) => s.startsWith(line))).toHaveLength(1);
  // only the pictures for this screen, and none of the moving film's code
  expect(asked.filter((u) => u.endsWith('.avif'))).toHaveLength(7); expect(asked.filter((u) => /rupee-(gl|1|shots|worker|start)/.test(u))).toEqual([]);
  await expect(page.locator('[inert]')).toHaveCount(0); await expect(page.getByRole('heading', { level: 1 })).toBeVisible(); expect(await page.evaluate(() => scrollY)).toBe(0); expect(errors).toEqual([]);
  await page.goto('/?film=rupee'); await expect(region(page)).toBeVisible();
});

for (const path of ['/', '/artc?film=rupee', '/?film=rupee#fleetright', '/ledger?film=rupee']) test(`not shown at ${path}, and nothing of it is fetched`, async ({ page }) => {
  const asked: string[] = []; page.on('request', (r) => { if (r.url().includes('/film/')) asked.push(r.url()); });
  await page.goto(path, { waitUntil: 'load' }); await page.waitForTimeout(600); await expect(region(page)).toHaveCount(0); expect(asked).toEqual([]);
});

test('Skip only once the hero and ARTC are in, and big enough to press', async ({ page }) => {
  test.setTimeout(60000);
  let let_: () => void = () => {}; const gate = new Promise<void>((r) => { let_ = r; }); await page.route('**/props/artc.json', async (r) => { await gate; await r.continue(); });
  await page.goto('/?film=rupee'); await expect(region(page)).toHaveAccessibleName(/loading/); const skip = page.getByRole('button', { name: 'Skip' });
  await page.waitForTimeout(1200); await expect(skip).toBeHidden(); await page.keyboard.press('Escape'); expect(await page.evaluate(() => (window as unknown as W).__film.over)).toBe(false);
  let_(); await expect(skip).toBeVisible(); await expect(region(page)).not.toHaveAccessibleName(/loading/);
  const b = (await skip.boundingBox())!; expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(44); await skip.click(); await over(page); expect(await how(page)).toBe('skip'); await expect(page.locator('.intro-title')).toBeVisible();
});
for (const key of ['Enter', 'Escape']) test(`${key} skips the rupee film once it can`, async ({ page }) => {
  await page.goto('/?film=rupee'); await expect(page.getByRole('button', { name: 'Skip' })).toBeVisible({ timeout: 30000 }); await page.keyboard.press(key); await over(page); expect(await how(page)).toBe('skip');
});

test('a film that cannot load never holds the site', async ({ page }) => {
  await page.route('**/film/rupee.js', (r) => r.abort()); await page.goto('/?film=rupee'); await over(page); await expect(page.locator('.intro-title')).toBeVisible(); await expect(page.locator('[inert]')).toHaveCount(0);
});

test('weights: the start at most 60 KB; the stills light', async () => {
  const gz = (f: string) => gzipSync(readFileSync('public/film/' + f)).length, start = ['rupee.js', 'rupee-start.js'].reduce((a, f) => a + gz(f), 0), fonts = ['kalam-ledger', 'rozha-latin'].reduce((a, f) => a + statSync(`public/fonts/${f}.woff2`).size, 0);
  const st = (s: string) => Array.from({ length: 7 }, (_, i) => statSync(`public/film/rupee/still-${i + 1}${s}.avif`).size).reduce((a, b) => a + b, 0);
  console.log(`rupee film: start ${(start / 1024).toFixed(1)} KB + fonts ${(fonts / 1024).toFixed(1)} KB, later shots ${(gz('rupee-shots.js') / 1024).toFixed(1)} KB; stills ${Math.round(st('') / 1024)} KB wide, ${Math.round(st('-p') / 1024)} KB phone`);
  expect(start + fonts).toBeLessThanOrEqual(60 * 1024); expect(Math.max(st(''), st('-p'))).toBeLessThan(600 * 1024);
});
