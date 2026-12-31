// Save as PDF: the résumé prints itself on one clean A4 page, without the menu, the buttons or a phone number.
import { test, expect } from '@playwright/test';

test('the résumé saves as one A4 page', async ({ page }, info) => {
  await page.addInitScript(() => { (window as any).__prints = 0; window.print = () => { (window as any).__prints++; }; });
  await page.goto('/resume'); await page.evaluate(() => document.fonts.ready); await page.getByRole('button', { name: 'Save as PDF' }).click(); expect(await page.evaluate(() => (window as any).__prints)).toBe(1);
  await page.emulateMedia({ media: 'print' }); for (const sel of ['.topnav', '.copy-row', '.save-row', '.skip']) await expect(page.locator(sel)).toBeHidden();
  const text = await page.locator('main').innerText(); expect(text).not.toMatch(/\+?91[\s-]?\d{5}|(?<!\d)\d{10}(?!\d)/); expect(text).toContain('Software Development Intern');
  if (info.project.name === 'mobile-390') return; // (one engine makes the PDF)
  const pdf = await page.pdf({ preferCSSPageSize: true }), raw = pdf.toString('latin1'); expect(raw.match(/\/Type\s*\/Page(?!s)/g)?.length, 'pages').toBe(1);
  const box = raw.match(/\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)/)!; expect(Math.round(+box[1])).toBeGreaterThanOrEqual(594); expect(Math.round(+box[1])).toBeLessThanOrEqual(596); expect(Math.round(+box[2])).toBeGreaterThanOrEqual(841); expect(Math.round(+box[2])).toBeLessThanOrEqual(843);
});
