// Rooms that fill the screen (components/Room.tsx Whole): no panel, every word on the painting, inside the screen, on nothing else, and
// clear of the menu, at every size Neel named; the phone's room is one tall painting. KavachPay's dial starts empty.
import { test, expect, type Page } from '@playwright/test';

const WHOLE: Record<string, RegExp[]> = { kavachpay: [/^Send both/, /^Revoke/, /^Try both/], bharatterminal: [/^Cut the feed/, /^Guess/, /^Refuse the next/], fleetright: [/^Find the/, /^Close a/, /^Inspect/], artc: [/^Stall/, /^Just wait/, /^Stall/], inferscale: [/^Run/, /^Chat first/, /^Run/], neurofin: [/^Sort/, /^Plan/, /^See/] }, SIZES = { desktop: [[1024, 740], [1440, 810], [1920, 1080], [2560, 1400]], phone: [[390, 844], [360, 740]] } as const;
const open = async (p: Page, id: string) => { await p.goto('about:blank'); await p.goto(`/?tier=mid#${id}`); await p.mouse.move(2, 2); await expect(p.locator(`#${id} [data-stage]`)).toHaveAttribute('data-loaded', 'on', { timeout: 30000 }); await p.waitForTimeout(400); };

for (const [id, presses] of Object.entries(WHOLE)) test(`${id}: no panel; its words are whole, apart and clear of the menu at every size, in every state`, async ({ page }, info) => {
  test.setTimeout(120000); const phone = info.project.name === 'mobile-390';
  for (const [w, h] of SIZES[phone ? 'phone' : 'desktop']) {
    await page.setViewportSize({ width: w, height: h }); await open(page, id); await expect(page.locator(`#${id} .panel`)).toHaveCount(0);
    for (const press of [null, ...presses]) {
      if (press) { await page.locator(`#${id}`).getByRole('button', { name: press }).click(); await page.waitForTimeout(500); }
      const r = await page.evaluate((id) => {
        const text = (e: Element) => { const g = document.createRange(); g.selectNodeContents(e); const b = g.getBoundingClientRect(), q = parseFloat(getComputedStyle(e).fontSize) * 0.24; return { t: e.textContent!.slice(0, 24), x: b.left, y: b.top + q, r: b.right, b: b.bottom - q }; }; // (the letters, not the font's empty space over and under them)
        const el = [...document.querySelectorAll(`#${id} .words :is(.room-name, .room-who, .lede, dt:not(.sr), dd, .result, .sim, .stub a)`)].filter((e) => !e.closest('.states') || e.closest('.states')!.clientWidth > 1), btn = [...document.querySelectorAll(`#${id} .words button`)].map((e) => { const b = e.getBoundingClientRect(); return { t: e.textContent!, x: b.left, y: b.top, r: b.right, b: b.bottom }; });
        const n = document.querySelector('.topnav')!.getBoundingClientRect(); return { words: [...el.map(text), ...btn], nav: { t: 'the menu', x: n.left, y: n.top, r: n.right, b: n.bottom }, wide: document.documentElement.scrollWidth > innerWidth };
      }, id);
      const hit = (a: typeof r.nav, b: typeof r.nav) => Math.min(a.r, b.r) - Math.max(a.x, b.x) > 1 && Math.min(a.b, b.b) - Math.max(a.y, b.y) > 1, at = `${w}x${h}${press ? ` after ${press}` : ''}`;
      expect(r.words.length).toBeGreaterThan(8); expect(r.wide, at).toBe(false);
      r.words.forEach((a, i) => { expect.soft(a.x >= 0 && a.r <= w && a.y >= 0, `${a.t} inside the screen at ${at}`).toBe(true); expect.soft(hit(a, r.nav), `${a.t} under the menu at ${at}`).toBe(false); r.words.slice(i + 1).forEach((b) => expect.soft(hit(a, b), `"${a.t}" over "${b.t}" at ${at}`).toBe(false)); });
    }
  }
});

test('KavachPay: the limit\'s needle starts empty, climbs with what is reserved, and stands in the red without a mandate', async ({ page }) => {
  await open(page, 'kavachpay'); const room = page.locator('#kavachpay');
  const needle = () => page.evaluate(() => (window as unknown as { __needle?: number }).__needle ?? -1);
  await expect.poll(needle).toBeCloseTo(0, 1); await expect(room.locator('.kp-dial dd')).toHaveText('Rs. 1,000');
  await room.getByRole('button', { name: 'Send both payments' }).click(); await expect.poll(needle).toBeCloseTo(0.6, 1); await expect(room.locator('.kp-dial dd')).toHaveText('Rs. 400');
  await room.getByRole('button', { name: 'Revoke the mandate' }).click(); await expect.poll(needle).toBeGreaterThan(1); await expect(room.locator('.kp-dial dd')).toHaveText('Rs. 0');
});

test('KavachPay: How it works stands once; it opens the account under the room, and back', async ({ page }) => {
  await open(page, 'kavachpay'); await expect(page.locator('#kavachpay').getByText('How it works')).toHaveCount(1); await expect(page.locator('#kavachpay-how')).toBeHidden(); await page.locator('#kavachpay a[data-how]').click();
  await expect(page.locator('#kavachpay-how .verdict')).toBeVisible(); await expect(page.locator('#kavachpay-how h3')).toBeInViewport();
  await page.locator('#kavachpay-how .how-back a').click(); await expect(page.locator('#kavachpay-how')).toBeHidden(); await expect(page.locator('#kavachpay .kp-send')).toBeInViewport();
});
