import { test, expect } from '@playwright/test';
import { CASES } from '../content/site';

test('nav, hero links and end card reach résumé and contact; every section has a URL and a share image', async ({ page, request }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Site' });
  if (await page.locator('.more > summary').isVisible()) await page.locator('.more > summary').click(); // under 600 px: Résumé, Contact, Effects in ☰
  await expect(nav.getByRole('link', { name: /Résumé/ })).toHaveAttribute('href', '/resume');
  await expect(nav.getByRole('link', { name: 'Contact' })).toBeVisible();
  await expect(nav.getByRole('combobox')).toBeVisible(); // Effects, reachable from the top
  // the poster's tickets: the film, or the quick read (the one-line summary is the meta description, tests/hero-fit.spec.ts)
  await expect(page.locator('.hero-tickets').getByRole('link', { name: /Ride the tram/ })).toHaveAttribute('href', '/#artc');
  await expect(page.locator('.hero-tickets').getByRole('link', { name: /Open the ledger/ })).toHaveAttribute('href', '/ledger');
  for (const name of [/Email/, /Résumé/, /GitHub/, /LinkedIn/]) await expect(page.locator('#contact').getByRole('link', { name })).toBeVisible();
  // the PDF is withheld until there is one without the phone number: no file, no Download PDF button
  expect((await request.get('/resume.pdf')).status()).toBe(404);
  // the web résumé: no phone number, a way back; one canonical URL per page
  await page.goto('/resume');
  await expect(page.getByRole('link', { name: 'Download PDF' })).toHaveCount(0);
  expect(await page.locator('main').textContent()).not.toMatch(/\+?91[\s-]?\d{5}|\d{10}/);
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', /\/resume$/);
  await page.goto('/');
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', /^https?:\/\/[^/]+\/?$/);
  for (const c of CASES.slice(2)) { await expect(page.locator(`#${c.slug} .tc-no`)).toHaveText(c.caseNo); await expect(page.locator(`#${c.slug} h2`)).toBeVisible(); }
  for (const s of ['', ...CASES.map((c) => c.slug), 'contact', 'ledger']) {
    const html = await (await request.get(`/${s}`)).text(), img = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
    expect(img, s).toBeTruthy(); expect(html, s).toContain('name="twitter:card" content="summary_large_image"');
    expect((await request.get(new URL(img!).pathname)).status(), img).toBe(200);
  }
});

test('reduced motion: Auto resolves to Reduced; Then / Now is a quick cross-fade, announced', async ({ browser }) => {
  const page = await (await browser.newContext({ reducedMotion: 'reduce' })).newPage();
  await page.goto('/#artc');
  await expect(page.locator('html')).toHaveClass(/\brm\b/);
  await expect(page.locator('html')).not.toHaveAttribute('data-tier', 'high');
  const watch = page.locator('#artc .tn-watch'); await expect(watch).toHaveAttribute('aria-pressed', 'false');
  await watch.click(); await expect(watch).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#artc .now-still')).toHaveAttribute('data-on', '');
  await expect(page.locator('#artc .now-still')).toHaveCSS('opacity', '1');
  await expect(page.locator('#artc .stage [role=status]')).toContainText('Ask twice, keep the first answer');
});

test('every case is a painted room now; solo projects say so, the team project credits its team', async ({ page }) => {
  await page.goto('/');
  // the readable case file stood in for a case until its scene was built; all six are built
  await expect(page.locator('.case-file')).toHaveCount(0);
  for (const id of ['artc', 'inferscale', 'fleetright', 'kavachpay', 'bharatterminal', 'neurofin']) await expect(page.locator(`#${id}.scene-room`)).toHaveCount(1);
  for (const id of ['bharatterminal', 'neurofin']) await expect(page.locator(`#${id} .case-role`)).toHaveText('Solo project');
  await expect(page.locator('#kavachpay .credits dt')).toHaveCount(4);
});
