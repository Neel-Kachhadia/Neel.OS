// Every board points at what it moves: the line's two ends, measured against the page and the painting themselves (never against the
// code that draws the line): within 4 px at five sizes, also after scrolling; right angles only; never over text.
import { test, expect } from '@playwright/test';
import { check } from './line';

const SIZES = { desktop: [[1440, 810], [1920, 1080], [1024, 740]], phone: [[390, 844], [360, 740]] } as const;
test('the first screen: both boards\' lines land, at every size, also after scrolling', async ({ page }, info) => {
  test.setTimeout(90000);
  const phone = info.project.name === 'mobile-390';
  for (const [w, h] of SIZES[phone ? 'phone' : 'desktop']) {
    await page.setViewportSize({ width: w, height: h }); await page.goto('/?tier=mid'); await page.locator('.ticket-ride[data-glide]').waitFor({ state: 'attached' }); await expect(page.locator('[data-stage=intro]')).toHaveAttribute('data-loaded', 'on', { timeout: 20000 });
    for (const [n, sel] of [['ledger', '.first .board:nth-child(1)'], ['tram', '.first .board:nth-child(2)']]) for (const y of [0, 60]) {
      await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y); await page.locator('body').press('Tab'); await page.locator(sel).focus(); await check(page, sel, `${n} at ${w}x${h}, scrolled ${y}`);
      await expect(page.locator('.first .says')).toHaveText((await page.locator(sel).getAttribute('data-says'))!);
      // it follows while the page moves under it
      await page.evaluate(() => scrollBy({ top: 25, behavior: 'instant' })); await page.waitForTimeout(60); await check(page, sel, `${n} at ${w}x${h}, scrolled on from ${y}`);
    }
  }
});

test('touch: the line shows with the press and stays until the result is there, then goes; reduced motion: the line shows at once', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }); await page.goto('/'); await page.locator('.ticket-ride[data-glide]').waitFor({ state: 'attached' });
  await expect(page.locator('[data-stage=intro]')).toHaveAttribute('data-loaded', 'on', { timeout: 20000 });
  await page.evaluate(() => document.querySelector('.first .board')!.addEventListener('click', (e) => e.preventDefault()));
  await page.evaluate(() => new MutationObserver(() => { if (document.querySelector('.lines')) (window as unknown as { __line: boolean }).__line = true; }).observe(document.body, { childList: true, subtree: true })); // (it may be gone again before a slow runner looks)
  await page.locator('.first .board').first().tap(); await expect.poll(() => page.evaluate(() => (window as unknown as { __line?: boolean }).__line)).toBe(true); await expect(page.locator('.lines')).toHaveCount(0, { timeout: 5000 }); await page.close();
});

// every room and the last screen: each board's line, at each size, as the visitor finds the room and after scrolling on
const PLACES = ['artc', 'inferscale', 'fleetright', 'kavachpay', 'bharatterminal', 'neurofin', 'contact'];
for (const [w, h] of [...SIZES.desktop, ...SIZES.phone]) for (const half of [PLACES.slice(0, 4), PLACES.slice(4)]) test(`every board's line lands: ${half[0]} to ${half[half.length - 1]}, ${w}x${h}`, async ({ page }, info) => {
  test.skip((info.project.name === 'mobile-390') !== (w < 600), 'the other project\'s sizes'); test.setTimeout(process.env.CI ? 300000 : 100000);
  await page.setViewportSize({ width: w, height: h });
  for (const id of half) {
    await page.goto(`/?tier=mid#${id}`); await page.mouse.move(2, 2); await expect(page.locator(`#${id} [data-stage]`)).toHaveAttribute('data-loaded', 'on', { timeout: 30000 });
    if (w < 600 && id !== 'contact') await page.evaluate((id) => { const q = document.querySelector(`#${id} > .panel`)?.getBoundingClientRect(); if (q) scrollTo({ top: scrollY + q.top - innerHeight * 0.4, behavior: 'instant' }); }, id);
    await page.waitForTimeout(900);
    const boards = page.locator(`#${id} [data-to]`), n = await boards.count(); expect(n, id).toBeGreaterThan(0); const y0 = await page.evaluate(() => scrollY);
    for (let k = 0; k < n; k++) for (const by of [0, id === 'contact' ? 0 : -24]) {
      const sel = await boards.nth(k).evaluate((e) => { e.id ||= `t-${Math.random().toString(36).slice(2)}`; return `#${e.id}`; });
      await page.keyboard.press('Tab'); await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y0 + by); await page.locator(sel).focus({ timeout: 5000 }); await page.waitForTimeout(450);
      await check(page, sel, `${id}, board ${k + 1} at ${w}x${h}${by ? ', scrolled on' : ''}`);
      // the thing it moves is on the screen while the hand is on the board
      const [x, y] = await page.locator('.lines .l-dot').evaluate((c) => [+c.getAttribute('cx')!, +c.getAttribute('cy')!]); expect.soft(x > 0 && x < w && y > 0 && y < h, `${id}, board ${k + 1} at ${w}x${h}: its target is on screen (${x}, ${y})`).toBe(true);
    }
  }
});
