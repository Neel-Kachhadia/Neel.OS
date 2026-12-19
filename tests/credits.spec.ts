import { test, expect } from '@playwright/test';

// The end credits: six cases with number, question and project; KavachPay's team by part; then Case closed with समाप्त and the links.
// Server-rendered: the same with JS off.
for (const js of [true, false]) test(`credits and Case closed (${js ? 'JS on' : 'JS off'})`, async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: js })).newPage();
  await page.goto('/');
  const roll = page.locator('#credits');
  await expect(roll.locator('.roll-cases > li')).toHaveCount(6);
  for (const p of ['ARTC', 'InferScale', 'FleetRight', 'KavachPay', 'BharatTerminal', 'NeuroFin']) await expect(roll.locator('.roll-p', { hasText: p })).toHaveCount(1);
  for (const n of ['Arnav Bhandari', 'NASHG80', 'Kalp Rambhia']) await expect(roll.getByText(n, { exact: true })).toHaveCount(1);
  await expect(roll).toContainText('Built with Next.js · WebGL · TypeScript');
  await expect(roll.locator('.roll-lines li', { hasText: 'Illustrations made with AI tools, art-directed by Neel Kachhadia' })).toHaveCount(1);
  await expect(roll).toContainText('Written, directed and built by Neel Kachhadia');
  await expect(page.getByRole('heading', { name: 'CASE CLOSED' })).toBeVisible();
  await expect(page.locator('#contact .end-deva')).toContainText('समाप्‍त') // प्‍त with a joiner (tests/devanagari.spec.ts);
  await page.close();
});

// J20 (jury 2026-12-16): the ride's end says what the Stock Register is and opens it
test('J20: the credits explain the Stock Register in one line and link to it', async ({ page }) => {
  const { roll } = await import('../content/site');
  await page.goto('/#credits');
  const p = page.locator('#credits .roll-reg'); await expect(p).toContainText(roll.register.say);
  await p.getByRole('link', { name: roll.register.link }).click();
  await expect.poll(() => page.evaluate(() => Math.abs(document.getElementById('register')!.getBoundingClientRect().top)), { timeout: 10000 }).toBeLessThan(80);
});
