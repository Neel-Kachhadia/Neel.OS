import { test, expect } from '@playwright/test';
import { CASES } from '../content/site';

test('the menu and the last screen reach résumé and contact; every section has a URL and a share image', async ({ page, request }) => {
  await page.goto('/');
  const more = page.locator('.nav-more > summary'); if (await more.isVisible()) await more.click(); // a phone keeps Résumé and Contact under More
  await expect(page.locator('.topnav a[href="/resume"]:visible')).toHaveCount(1); await expect(page.locator('.topnav a[href="/#contact"]:visible')).toHaveCount(1);
  await expect(page.locator('.first').getByRole('link', { name: 'Ride the tram' })).toHaveAttribute('href', '/#artc'); await expect(page.locator('.first').getByRole('link', { name: 'Open the ledger' })).toHaveAttribute('href', '/#open-ledger');
  for (const name of [/Email/, /Résumé/, /GitHub/, /LinkedIn/]) await expect(page.locator('#contact').getByRole('link', { name })).toBeVisible();
  expect((await request.get('/resume.pdf')).status()).toBe(404); // the PDF is withheld until there is one without the phone number
  await page.goto('/resume'); await expect(page.getByRole('link', { name: 'Download PDF' })).toHaveCount(0);
  expect(await page.locator('main').textContent()).not.toMatch(/\+?91[\s-]?\d{5}|(?<!\d)\d{10}(?!\d)/); await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', /\/resume$/);
  await page.goto('/'); await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', /^https?:\/\/[^/]+\/?$/);
  for (const s of ['', ...CASES.map((c) => c.slug), 'contact', 'ledger']) {
    const html = await (await request.get(`/${s}`)).text(), img = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
    expect(img, s).toBeTruthy(); expect(html, s).toContain('name="twitter:card" content="summary_large_image"'); expect((await request.get(new URL(img!).pathname)).status(), img).toBe(200);
  }
});

test('a link to a case lands with its name, sentence and first board on screen', async ({ page }) => {
  test.setTimeout(process.env.CI ? 180000 : 60000);
  for (const c of CASES) { await page.goto(`/${c.slug}`); const r = page.locator(`#${c.slug}`); for (const sel of ['.room-name', '.lede', '.boards button >> nth=0']) await expect(r.locator(sel), `${c.slug}: ${sel}`).toBeInViewport({ ratio: 1 }); }
});

test('who made what: solo or team, in the words decided', async ({ page }) => {
  await page.goto('/');
  for (const id of ['artc', 'inferscale', 'fleetright', 'bharatterminal']) await expect(page.locator(`#${id} .room-who`)).toHaveText('Solo project');
  await expect(page.locator('#kavachpay .room-who')).toHaveText('Built by a team of four'); await expect(page.locator('#kavachpay .how')).toContainText('Built together by Neel Kachhadia, Arnav Bhandari, Kalp Rambhia and NASHG80.');
  await expect(page.locator('#neurofin .room-who')).toHaveText('Team entry, Amazon 10,000 AI Ideas Challenge');
});
