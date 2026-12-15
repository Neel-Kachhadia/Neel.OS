import { test, expect } from '@playwright/test';

// The poster your visit made: the visit is noted in this tab only (sessionStorage), the name is plain text (24 characters at most),
// the poster is drawn on request with a text version beside it, and nothing is sent anywhere.
test('the visit poster: drawn from this visit, plain-text name, this tab only', async ({ page }) => {
  test.setTimeout(60000);
  const sent: string[] = []; page.on('request', (r) => { if (r.method() !== 'GET') sent.push(r.url()); });
  await page.goto('/?tier=lite#artc');
  await expect.poll(() => page.evaluate(() => JSON.parse(sessionStorage.getItem('dsf.visit') ?? '{}').cases ?? [])).toContain('artc');
  await page.locator('#artc .controls button').first().click();
  await page.locator('#artc').getByRole('button', { name: 'Show Mumbai today' }).first().click(); // (Then / Now: the page turned)
  await expect.poll(() => page.evaluate(() => JSON.parse(sessionStorage.getItem('dsf.visit') ?? '{}').techniques ?? [])).toContain('Then & now');
  await page.locator('#contact').scrollIntoViewIfNeeded();
  const input = page.getByLabel('Starring');
  await input.fill('<b>Ada</b> Lovelace of the Dalal Street Ledger');
  expect((await input.inputValue()).length).toBeLessThanOrEqual(24);
  // cleaned as typed once the end card is live (it hydrates as it approaches; text typed before that is cleaned when it does)
  await expect(input).toHaveValue('bAda/b Lovelace of t');
  await page.getByRole('button', { name: 'Make the poster' }).click();
  const img = page.locator('.poster-out img');
  await expect(img).toBeVisible();
  expect(await img.evaluate((i: HTMLImageElement) => [i.naturalWidth, i.naturalHeight])).toEqual([1080, 1350]);
  await expect(page.locator('.poster-facts')).toContainText('Cases opened: ARTC');
  await expect(page.locator('.poster-facts')).toContainText('Starring bAda/b Lovelace');
  await expect(page.locator('.poster b')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Download PNG' })).toHaveAttribute('download', 'dalal-street-ledger-poster.png');
  expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('dsf')))).toEqual([]);
  expect(sent).toEqual([]);
});

test('a case skipped past by a jump is not counted as opened', async ({ page }) => {
  await page.goto('/?tier=lite#artc');
  await expect.poll(() => page.evaluate(() => JSON.parse(sessionStorage.getItem('dsf.visit') ?? '{}').cases ?? [])).toContain('artc');
  await page.goto('/?tier=lite#neurofin');
  await expect.poll(() => page.evaluate(() => JSON.parse(sessionStorage.getItem('dsf.visit') ?? '{}').cases ?? [])).toContain('neurofin');
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => JSON.parse(sessionStorage.getItem('dsf.visit')!).cases)).toEqual(['artc', 'neurofin']);
});

test('an empty visit: no stamp, an invitation to open the cases', async ({ page }) => {
  await page.goto('/?tier=lite');
  await page.evaluate(() => sessionStorage.clear());
  await page.goto('/?tier=lite#credits');
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: 'Make the poster' }).click();
  await expect(page.locator('.poster-out img')).toBeVisible();
  await expect(page.locator('.poster-facts')).toContainText('No case opened yet');
  await expect(page.locator('.poster-facts')).not.toContainText('Cases closed');
});
