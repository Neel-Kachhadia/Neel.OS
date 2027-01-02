// Every control a visitor can tap or click is at least 44 x 44 px (WCAG 2.5.5), on both widths, JS on (Still tier).
// The scene's object buttons are sized by their painted object and are checked too.
import { test, expect } from '@playwright/test';

for (const path of ['/?tier=lite', '/ledger']) test(`touch targets are at least 44 x 44 px: ${path}`, async ({ page }) => {
  await page.goto(path); await page.waitForTimeout(800);
  // open every disclosure so the controls inside are measured too
  await page.evaluate(() => { document.querySelectorAll('details').forEach((d) => { d.open = true; }); document.querySelectorAll<HTMLElement>('.after').forEach((d) => { d.dataset.open = ''; }); });
  const small = await page.evaluate(() => {
    const out: string[] = [];
    for (const el of document.querySelectorAll<HTMLElement>('a[href], button, summary, select, input')) {
      if (el.closest('.sr')) continue;
      let hidden = false; for (let a: HTMLElement | null = el; a; a = a.parentElement) { const s = getComputedStyle(a); if (s.display === 'none' || s.visibility === 'hidden') hidden = true; } if (hidden) continue;
      const r = el.getBoundingClientRect(); if (!r.width && !r.height) continue;
      if (r.width < 44 || r.height < 44) out.push(`${el.tagName.toLowerCase()}.${el.className} "${(el.textContent || '').trim().slice(0, 30)}" ${Math.round(r.width)}x${Math.round(r.height)}`);
    }
    return out;
  });
  expect(small, small.join('\n')).toEqual([]);
});
