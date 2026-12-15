import { test, expect, type Page } from '@playwright/test';
import { artc } from '../content/artc';

// two-stories: Then / Now in Case 1. Two equal controls turn the page from 1950s Bombay to Mumbai today and back: the brass pocket
// watch (a real toggle, named for what it does) and the page's folded corner (keyboard-reachable; click, or drag it and let go). Each
// turn is announced in one line; the people stay pressable on either side; a swipe elsewhere still scrolls. The Investigator stands
// by the exchange: pressed, he raises his lamp and opens his notebook (one finding, one figure, its class, its source); Esc closes it.
type W = Window & { __engine?: { turned: (s: string) => number; isNow: (s: string) => boolean; person: HTMLElement | null };
  __artcCast?: { inv: { raise: number; open: boolean; seen: boolean } } };
const turned = (p: Page) => p.evaluate(() => (window as W).__engine?.turned('artc') ?? -1);
const watch = (p: Page) => p.locator('#artc .tn-watch');
const corner = (p: Page) => p.locator('#artc .tn-corner');
const said = (p: Page) => p.locator('#artc .tn-say');
const SLOW = process.env.CI ? 3 : 1;

async function open(page: Page) {
  await page.goto('/artc?tier=high');
  await page.mouse.move(4, 300); await page.mouse.wheel(0, 1);
  await page.waitForFunction(() => !!(window as W).__engine, null, { timeout: 30000 });
  await expect(watch(page)).toBeVisible({ timeout: 30000 });
}

test('the watch turns the page to Mumbai today and back, as a named toggle, each turn announced in one line', async ({ page }) => {
  test.setTimeout(60000 * SLOW);
  await open(page);
  await expect(watch(page)).toHaveAttribute('aria-pressed', 'false');
  await expect(watch(page)).toHaveAccessibleName('Show Mumbai today');
  expect(await turned(page)).toBe(0); // rooms start in 1950
  await watch(page).focus(); await page.keyboard.press('Enter');
  await expect(watch(page)).toHaveAttribute('aria-pressed', 'true');
  await expect(watch(page)).toHaveAccessibleName('Show 1950s Bombay');
  await expect.poll(() => turned(page), { timeout: 10000 * SLOW }).toBe(1);
  await expect(said(page)).toContainText(artc.now.note);
  await watch(page).click();
  await expect.poll(() => turned(page), { timeout: 10000 * SLOW }).toBe(0);
  await expect(said(page)).toHaveText(artc.now.then);
});

test('the folded corner: reachable by keyboard, turns the page on Enter; dragged past a third it completes, short of it it snaps back', async ({ page }) => {
  test.setTimeout(60000 * SLOW);
  await open(page);
  await corner(page).focus(); await expect(corner(page)).toBeFocused(); await page.keyboard.press('Enter');
  await expect.poll(() => turned(page), { timeout: 10000 * SLOW }).toBe(1);
  await page.keyboard.press('Enter');
  await expect.poll(() => turned(page), { timeout: 10000 * SLOW }).toBe(0);
  const b = (await corner(page).boundingBox())!, st = (await page.locator('[data-stage="artc"]').boundingBox())!;
  const drag = async (f: number) => { await page.mouse.move(b.x + b.width * 0.7, b.y + b.height * 0.7); await page.mouse.down();
    for (let i = 1; i <= 8; i++) await page.mouse.move(b.x + b.width * 0.7 - (st.width * f * i) / 8, b.y + b.height * 0.7 - (st.height * f * 0.62 * i) / 8);
    await page.mouse.up(); };
  await drag(0.1); await expect.poll(() => turned(page), { timeout: 10000 * SLOW }).toBe(0);
  await drag(0.9); await expect.poll(() => turned(page), { timeout: 10000 * SLOW }).toBe(1);
});

test('neither control covers a person, the case file or the room’s copy; a wheel over the scene still scrolls', async ({ page }) => {
  test.setTimeout(60000 * SLOW);
  await open(page);
  const boxes = await page.evaluate(() => {
    const r = (e: Element) => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; };
    return { ctl: [...document.querySelectorAll('#artc .tn-watch, #artc .tn-corner')].map(r), avoid: [...document.querySelectorAll('#artc .cast-who, #artc .investigator, #artc .panel')].filter((e) => (e as HTMLElement).offsetParent).map(r) };
  });
  const hit = (a: number[], b: number[]) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  for (const c of boxes.ctl) for (const a of boxes.avoid) expect(hit(c, a), `${c} over ${a}`).toBe(false);
  const y0 = await page.evaluate(() => scrollY); const st = (await page.locator('[data-stage="artc"]').boundingBox())!;
  await page.mouse.move(st.x + st.width * 0.6, st.y + st.height * 0.4); await page.mouse.wheel(0, 300);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(y0);
});

test('the Investigator walks in and stays; pressed, the lamp comes up and his notebook opens with one figure and its source; Esc closes it', async ({ page }) => {
  test.setTimeout(60000 * SLOW);
  await open(page);
  const inv = page.locator('#artc .investigator');
  await expect(inv).toBeAttached({ timeout: 30000 }); await expect(inv).toBeVisible({ timeout: 15000 * SLOW });
  await expect(inv).toHaveAccessibleName(artc.investigator.label);
  await inv.focus(); await page.keyboard.press('Enter');
  const nb = page.locator('#artc-notebook');
  await expect(nb).toBeVisible(); await expect(inv).toHaveAttribute('aria-expanded', 'true');
  await expect(nb.locator('[data-fig]')).toHaveCount(1);
  await expect(nb).toContainText(artc.investigator.cls);
  await expect(nb.locator('.source a')).toHaveAttribute('href', /README\.md\?plain=1#L\d+/);
  await expect(nb.locator('.nb-link a')).toHaveAttribute('href', artc.investigator.link.href);
  await expect.poll(() => page.evaluate(() => (window as W).__artcCast?.inv.raise ?? 0), { timeout: 10000 * SLOW }).toBeGreaterThan(0.6);
  await page.keyboard.press('Escape');
  await expect(nb).toBeHidden(); await expect(inv).toBeFocused();
});
