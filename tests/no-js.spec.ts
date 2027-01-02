import { test, expect } from '@playwright/test';
import { PROJECTS } from '../content';

test.use({ javaScriptEnabled: false });

test('content is server-rendered and readable with JavaScript off', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Neel Kachhadia');
  await expect(page.locator('.painting img').first()).toBeVisible();
  for (const p of PROJECTS) {
    await expect(page.locator(`#${p.slug} h2`).first()).toBeVisible();
    await expect(page.locator(`#${p.slug} a[href*="/blob/"]`).first()).toHaveAttribute('href', /\/blob\/[0-9a-f]{40}\/README\.md\?plain=1#L\d+$/);
  }
  for (const n of ['Email me', 'Résumé', 'LinkedIn', 'GitHub']) await expect(page.locator('#contact').getByRole('link', { name: n })).toBeVisible();
});
