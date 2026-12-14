import { test, expect } from '@playwright/test';
import { loader } from '../content/site';

// The first-visit loader (components/Loader). Automated browsers skip it unless the URL has ?loader, so these ask for it.
// A dark title card over a counter of what the first screen needs (scripts, fonts, the intro painting): it climbs to 100 and
// opens into the title sequence (held under it till then). "Enter now" after ~4 s opens it at once. Never on /ledger or a
// section URL, never on a reload; without ?loader (any automated visit) never. Reduced motion: a plain counter, no iris.
const bar = (p: import('@playwright/test').Page) => p.getByRole('progressbar', { name: loader.label });

test('first visit: the title card counts up to 100, then opens into the title sequence', async ({ page }) => {
  await page.goto('/?loader', { waitUntil: 'commit' }); await page.waitForSelector('#ld', { state: 'attached' });
  await expect(page.locator('html')).toHaveClass(/\bld\b/);
  await expect(page.locator('#ld')).toBeVisible();
  await expect(page.locator('#ld .ld-film')).toHaveText('THE DALAL STREET LEDGER');
  // the counter only climbs
  const seen: number[] = [];
  await expect.poll(async () => { const v = await page.locator('#ld .ld-n').getAttribute('aria-valuenow').catch(() => null); if (v !== null) seen.push(+v); return page.locator('html').evaluate((h) => h.classList.contains('ld')); }, { timeout: 20000 }).toBe(false);
  expect(seen.every((v, i) => i === 0 || v >= seen[i - 1])).toBe(true);
  expect(Math.max(...seen)).toBe(100);
  await expect(page.locator('html')).not.toHaveClass(/\bheld\b/);
  await expect(page.locator('#ld')).toBeHidden();
  // the page is usable again (nothing left inert)
  expect(await page.locator('main[inert]').count()).toBe(0);
});

test('"Enter now" after ~4 s while the downloads are slow; it opens the card at once', async ({ page }) => {
  await page.route('**/fonts/*.woff2', async (r) => { await new Promise((f) => setTimeout(f, 9000)); await r.continue().catch(() => {}); });
  await page.goto('/?loader', { waitUntil: 'commit' });
  const enter = page.getByRole('button', { name: loader.enter });
  await expect(enter).toBeHidden(); await expect(enter).toBeVisible({ timeout: 6000 });
  expect(+(await bar(page).getAttribute('aria-valuenow'))!).toBeLessThan(100);
  await enter.click();
  await expect(page.locator('html')).not.toHaveClass(/\bld\b/, { timeout: 3000 });
});

test('never on /ledger, a section URL, a reload, or an automated visit without ?loader', async ({ page }) => {
  for (const u of ['/ledger?loader', '/bharatterminal?loader', '/']) { await page.goto(u); await expect(page.locator('html')).not.toHaveClass(/\bld\b/); }
  await page.goto('/?loader'); await page.reload(); await expect(page.locator('html')).not.toHaveClass(/\bld\b/);
});

test('reduced motion: a plain counter (no flips) and no iris', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?loader');
  if (await page.locator('html').evaluate((h) => h.classList.contains('ld'))) expect(await page.locator('#ld .ld-d').first().evaluate((e) => getComputedStyle(e).animationName)).toBe('none');
  await expect(page.locator('html')).not.toHaveClass(/\bld\b/, { timeout: 20000 });
});
