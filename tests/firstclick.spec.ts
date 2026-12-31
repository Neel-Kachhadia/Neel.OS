import { test, expect, type Page } from '@playwright/test';

// The first click always works, on a cold load (cache disabled, the CPU 4x slower): "Ride the tram", "Open the ledger" and the Cases
// link, each clicked with the mouse at its centre as soon as it is visible (not Playwright's click, which waits until the element would
// take the click: a real click lands on whatever is on top, at once). A ride clicked before its script is wired is held and rides once it
// is (app/layout.tsx, components/IntroLife.tsx).

async function cold(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.goto('/', { waitUntil: 'commit' });
  return cdp;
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

test('first click: Open the ledger scrolls to the ledger lying open', async ({ page }) => {
  test.setTimeout(90000);
  await cold(page); await press(page, '.first .board:first-child');
  await expect.poll(() => page.evaluate(() => Math.abs(document.getElementById('open-ledger')!.getBoundingClientRect().top - parseFloat(getComputedStyle(document.getElementById('open-ledger')!).scrollMarginTop))), { timeout: 40000 }).toBeLessThan(3);
});

test('first click: Cases goes to the six projects, the name of a project opens its case', async ({ page }) => {
  test.setTimeout(90000);
  await cold(page); await press(page, '.topnav a[href="/#cases"]');
  await expect.poll(() => page.evaluate(() => { const b = document.querySelector('#cases a[href="/#fleetright"]')!.getBoundingClientRect(); return b.top > 0 && b.bottom < innerHeight; }), { timeout: 40000 }).toBe(true); await page.waitForTimeout(500);
  await press(page, '#cases a[href="/#fleetright"]');
  await expect.poll(() => page.evaluate(() => parseFloat(getComputedStyle(document.getElementById('fleetright')!).getPropertyValue('--iris'))).catch(() => 0), { timeout: 40000 }).toBe(1);
});

// Like a phone tap, or a mouse already resting over the ticket: cold load, NO pointer movement or hover first, one press and release
// (CDP input, so nothing moves the pointer before it) on each ticket; on the phone project a touch tap. The action must happen, and
// the engine must not have started inside the gesture: it starts only once the click has been delivered (lib/engine.ts start). On
// main the engine started on pointerdown, inside the click, so `woke at click` fails there.
for (const [sel, name] of [['.ticket-ride', 'Ride the tram'], ['.first .board:first-child', 'Open the ledger']] as const) {
  for (const wait of [0, 2500]) test(`no-hover ${name}, ${wait ? 'after the page has settled' : 'at once'}: one press and release`, async ({ page }, info) => {
    test.setTimeout(90000);
    await page.addInitScript(() => { addEventListener('click', () => { const w = window as any; w.__clickWoke ??= !!w.__engine?.woke; }, true); });
    const cdp = await cold(page);
    const el = page.locator(sel).first(); await el.waitFor({ state: 'visible' }); if (wait) await page.waitForTimeout(wait);
    const b = (await el.boundingBox())!, x = b.x + b.width / 2, y = b.y + b.height / 2;
    if (info.project.name.startsWith('mobile')) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await page.waitForTimeout(80);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else {
      await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 }); await page.waitForTimeout(100);
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
    }
    if (sel === '.ticket-ride') {
      await expect.poll(() => page.evaluate(() => Math.abs(document.getElementById('artc')!.getBoundingClientRect().top + innerHeight * 0.2 + 2)), { timeout: 40000 }).toBeLessThan(2);
      expect(new URL(page.url()).pathname).toBe('/');
      expect(await page.evaluate(() => (window as any).__clickWoke), 'the engine had started inside the click').toBe(false);
    } else await expect.poll(() => page.evaluate(() => Math.abs(document.getElementById('open-ledger')!.getBoundingClientRect().top - parseFloat(getComputedStyle(document.getElementById('open-ledger')!).scrollMarginTop))), { timeout: 40000 }).toBeLessThan(3);
  });
}
