import { test, expect, type Page } from '@playwright/test';

// The tram between cases: half a screen of ride to the case's building (title card on its signboard), then the iris on its door.
// The Cases menu, hash links and section URLs land in the opened room, never on the ride.
const iris = (p: Page, id: string) => p.evaluate((id) => parseFloat(getComputedStyle(document.getElementById(id)!).getPropertyValue('--iris')), id);
const at = (p: Page, id: string, k: number) => p.evaluate(([id, k]) => scrollTo(0, document.getElementById(id as string)!.offsetTop + innerHeight * (k as number)), [id, k] as const);

test('direct jumps land in the opened room', async ({ page }) => {
  await page.goto('/#fleetright');
  await expect.poll(() => iris(page, 'fleetright')).toBe(1);
  await page.goto('/kavachpay');
  await expect.poll(() => iris(page, 'kavachpay')).toBe(1);
  // the Cases menu
  await page.locator('.menu summary').click(); await page.locator('.menu a[href="/#neurofin"]').click();
  await expect.poll(() => iris(page, 'neurofin')).toBe(1);
  expect(await page.evaluate(() => (scrollY - document.getElementById('neurofin')!.offsetTop) / innerHeight)).toBeGreaterThan(1.29);
});

test('the ride: the sign on the building, the iris shut; then the door opens', async ({ page }) => {
  await page.goto('/?tier=mid');
  await at(page, 'inferscale', 0.25); await page.waitForTimeout(400);
  expect(await iris(page, 'inferscale')).toBe(0);
  await expect(page.locator('#inferscale .iris canvas')).toHaveCount(1);
  const b = await page.locator('#inferscale .tc-board').boundingBox(), vw = page.viewportSize()!.width;
  expect(Math.abs(b!.x + b!.width / 2 - vw / 2)).toBeLessThan(vw * 0.2); // nearly arrived
  await at(page, 'inferscale', 0.9); await page.waitForTimeout(300);
  const mid = await iris(page, 'inferscale'); expect(mid).toBeGreaterThan(0.3); expect(mid).toBeLessThan(0.7);
  await at(page, 'inferscale', 1.35); await page.waitForTimeout(300);
  expect(await iris(page, 'inferscale')).toBe(1);
});

test('Still: the building drawn once, then a cut', async ({ page }) => {
  await page.goto('/?tier=lite');
  for (const [k, want] of [[0.6, 0], [0.8, 1]] as const) { await at(page, 'artc', k); await page.waitForTimeout(300); expect(await iris(page, 'artc')).toBe(want); }
});
