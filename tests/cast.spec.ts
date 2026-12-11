import { test, expect, type Page } from '@playwright/test';
import { bharatterminal as bt } from '../content/bharatterminal';
import { createRing, project, type RingGeo } from '../lib/ring';
import { readFileSync } from 'node:fs';

// The living rooms' cast (lib/cast), proven on BharatTerminal: the broker a visitor can call on strikes a deal in the ring. He is found
// (a one-time hint, also in his button's name), played by click, Enter or tap, cannot be spammed, can be replayed, ends on a caption with
// a link into the case, and shows the deal on the board only when the feed is live. Reduced motion and the Still tier play it as frames.
type W = Window & { __cast?: { run: { busy: boolean } }; __btBoard?: { tiles: { shown: string | null }[] } };
const who = (p: Page) => p.locator('#bharatterminal .cast-who');

async function open(page: Page, tier = 'high') {
  await page.goto(`/bharatterminal?tier=${tier}`);
  await page.waitForFunction(() => !!(window as W).__cast, null, { timeout: 30000 });
  await page.mouse.move(60, 300); await page.mouse.wheel(0, 1); // the first interaction starts the scene's GL
  await expect(who(page)).toBeVisible();
  await expect.poll(async () => (await who(page).boundingBox())?.y ?? -1, { message: 'placed over his figure' }).toBeGreaterThan(0);
}
const busy = (p: Page) => p.evaluate(() => !!(window as W).__cast?.run.busy);
const last = (p: Page) => p.evaluate(() => (window as W).__btBoard?.tiles[1].shown ?? null);

test('his anchor stands on the hero the ring places (the painting and the live crowd agree)', () => {
  const m = JSON.parse(readFileSync('public/scenes/bharatterminal/manifest.json', 'utf8'));
  for (const v of ['desktop', 'phone']) {
    const A = m.variants[v].anchors, geo = A.ring as RingGeo, r = createRing(geo, { brokers: A.brokers, hero: true });
    const h = r.people.find((p) => p.role === 'broker' && p.leaveAt === Infinity)!, [fx, fy] = project(geo.cam, h.x, 0, h.z);
    expect(Math.abs(fx - A.cast[0]) + Math.abs(fy - A.cast[1]), v).toBeLessThan(1);
    expect(A.cast[2], `${v}: tall enough to hit`).toBeGreaterThan(20);
  }
});

test('found: a hint once per visit, in his button name until then; then a click plays the deal, ignores presses, and ends on a caption', async ({ page }) => {
  test.setTimeout(60000);
  await open(page);
  await expect(who(page)).toHaveAttribute('aria-label', `${bt.cast.label} (${bt.cast.hint})`);
  await expect(page.locator('#bharatterminal .cast-hint')).toContainText(bt.cast.hint);
  const before = await last(page);
  await who(page).click({ force: true });
  await expect(page.locator('#bharatterminal .cast-hint')).toHaveCount(0);
  await expect(who(page)).toHaveAttribute('aria-label', bt.cast.label);
  await expect.poll(() => busy(page)).toBe(true);
  await expect(who(page)).toHaveAttribute('aria-disabled', 'true');
  await who(page).click({ force: true }); await page.keyboard.press('Enter'); // ignored while he plays
  await expect.poll(() => busy(page), { timeout: 15000 }).toBe(false);
  const cap = page.locator('#bharatterminal .cast-cap');
  await expect(cap).toContainText(bt.cast.captions.live);
  await expect(cap.getByRole('link', { name: bt.cast.link.text })).toHaveAttribute('href', bt.cast.link.href);
  await expect.poll(() => last(page), { timeout: 8000 }).not.toBe(before); // the feed is live: the board moved
  // replay, by keyboard
  await who(page).focus(); await page.keyboard.press('Enter');
  await expect.poll(() => busy(page)).toBe(true);
  await expect.poll(() => busy(page), { timeout: 15000 }).toBe(false);
  await expect(page.locator('#bharatterminal .cast-hint')).toHaveCount(0);
});

test('the feed cut: the deal is struck, and the board stays blank', async ({ page }) => {
  test.setTimeout(90000);
  await open(page);
  await page.getByRole('button', { name: bt.controls.cut }).click();
  await expect.poll(() => last(page), { timeout: 40000 }).toBeNull(); // its last price runs out and is wiped
  await who(page).click({ force: true });
  await expect.poll(() => busy(page)).toBe(true);
  await expect.poll(() => busy(page), { timeout: 15000 }).toBe(false);
  await expect(page.locator('#bharatterminal .cast-cap')).toContainText(bt.cast.captions.blank);
  await page.waitForTimeout(2000);
  expect(await last(page)).toBeNull();
});

for (const mode of ['reduced', 'still'] as const) test(`${mode === 'reduced' ? 'reduced motion' : 'the Still tier'}: tapped, he plays as three still frames`, async ({ browser }) => {
  test.setTimeout(60000);
  const ctx = await browser.newContext({ reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference' }); // (the project's own device and viewport)
  const page = await ctx.newPage();
  await open(page, mode === 'still' ? 'lite' : 'high');
  await who(page).click({ force: true });
  const card = page.locator('#bharatterminal .cast-still');
  await expect(card).toContainText('1 / 3');
  await expect(card).toContainText('2 / 3', { timeout: 4000 });
  await expect(card).toContainText('3 / 3', { timeout: 4000 });
  await expect(page.locator('#bharatterminal .cast-cap')).toBeVisible({ timeout: 5000 });
  await expect(card).toHaveCount(0);
  await ctx.close();
});
