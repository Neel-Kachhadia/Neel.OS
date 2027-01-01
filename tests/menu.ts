import type { Page } from '@playwright/test';
/** Two clicks to any project: Cases (the tram's route rises from the sill), then its stop. */
export async function toCase(page: Page, id: string) {
  await page.locator('.nav-cases summary').click(); await page.locator(`.route a[href="/#${id}"]`).click();
}
