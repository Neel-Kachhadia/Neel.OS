import { test, expect, type Page } from '@playwright/test';

// The first click always works, on a cold load (cache disabled, the CPU 4x slower): "Ride the tram", "Open the ledger" and the Cases
// menu, each clicked with the mouse at its centre as soon as it is visible (not Playwright's click, which waits until the element would
// take the click: a real click lands on whatever is on top, at once). A ride clicked before its script is wired is held and rides once it
// is (app/layout.tsx, components/IntroLife.tsx); the hero card inks in through a mask, which, unlike a clip-path, takes clicks.

async function cold(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.goto('/', { waitUntil: 'commit' });
}
async function press(page: Page, sel: string) {
  const el = page.locator(sel).first(); await el.waitFor({ state: 'visible' });
  const b = (await el.boundingBox())!; await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
}

test('first click: Ride the tram glides to Case No. 1\'s stop', async ({ page }) => {
  test.setTimeout(90000);
  await cold(page); await press(page, '.ticket-ride');
  await expect.poll(() => page.evaluate(() => Math.abs(document.getElementById('artc')!.getBoundingClientRect().top + innerHeight * 0.2 + 2)), { timeout: 40000 }).toBeLessThan(2);
  expect(new URL(page.url()).pathname).toBe('/');
});

test('first click: Open the ledger goes to /ledger', async ({ page }) => {
  test.setTimeout(90000);
  await cold(page); await press(page, '.ticket-ledger');
  await page.waitForURL('**/ledger', { timeout: 40000 });
});

test('first click: the Cases menu opens, its link opens the case', async ({ page }) => {
  test.setTimeout(90000);
  await cold(page); await press(page, '.topnav .menu summary');
  await expect(page.locator('.topnav .menu')).toHaveAttribute('open', '', { timeout: 10000 });
  await press(page, '.topnav .menu a[href="/#fleetright"]');
  await expect.poll(() => page.evaluate(() => parseFloat(getComputedStyle(document.getElementById('fleetright')!).getPropertyValue('--iris'))).catch(() => 0), { timeout: 40000 }).toBe(1);
});
