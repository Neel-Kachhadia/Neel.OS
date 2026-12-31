import type { Page } from '@playwright/test';
/** Two clicks to any project: Cases (the six projects in the ledger), then its name. */
export async function toCase(page: Page, id: string) {
  await page.locator('.topnav a[href="/#cases"]').click(); await page.locator(`#cases a[href="/#${id}"]`).click();
}
