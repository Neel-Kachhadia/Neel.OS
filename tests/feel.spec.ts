import { test, expect, type Page } from '@playwright/test';
import { bharatterminal as bt } from '../content/bharatterminal';
import { keyOf } from '../lib/cast';

// prototype-feel, on BharatTerminal: the lamp gives way to a warm light (the plain cursor, no lamp ring; the X-ray only on a click or
// keyboard focus, never on hover); the mouse tilts the room; a broker's order shows a comic close-up of his hand as he signals (its
// words read out, Esc puts it away), and the caption is a narration box whose key words end inked in oxblood. ?lamp: the room as on main.
type W = Window & { __engine?: { woke: boolean; obj: (id: string) => { e: { x: number }; pinned: boolean } | null }; __cast?: { run: { busy: boolean } } };
const stage = '[data-stage="bharatterminal"]';

async function open(page: Page, q = '') {
  await page.goto(`/bharatterminal?tier=high${q}`);
  await page.waitForFunction(() => !!(window as W).__cast, null, { timeout: 30000 });
  await page.mouse.move(4, 300); await page.mouse.wheel(0, 1);
  await page.waitForFunction(() => !!(window as W).__engine?.woke);
  await expect.poll(() => page.locator('#bharatterminal .cast-who').count(), { timeout: 15000 }).toBeGreaterThan(10);
}
const reveal = (page: Page, id: string) => page.evaluate((i) => (window as W).__engine!.obj(i)?.e.x ?? -1, id);
const firstObj = (page: Page) => page.locator(`${stage} [data-object]`).first();

test('the key words of a caption: the longest run of figures and capitals', () => {
  const k = (t: string) => { const r = keyOf(t); return r ? t.slice(r[0], r[1]) : null; };
  expect(k('Your buy of 100 MAHINDRA came through the feed, so the board moved (prices invented).')).toBe('100 MAHINDRA');
  expect(k('Your sell of 1,000 BOM. DYEING was struck with the feed cut: the board shows only a guess, stamped GUESSED.')).toBe('1,000 BOM. DYEING');
  expect(k('nothing here to ink')).toBeNull();
});

test('the warm light: the room opts in, no lamp ring over it, and hovering an object never X-rays it; a click does', async ({ page }) => {
  test.setTimeout(process.env.CI ? 120000 : 60000); // (CI's software GL runs this room at a frame or two a second)
  test.skip((page.viewportSize()?.width ?? 0) < 500, 'a mouse');
  await open(page);
  await expect(page.locator(stage)).toHaveAttribute('data-feel', '');
  const o = firstObj(page), id = (await o.getAttribute('data-object'))!; await o.scrollIntoViewIfNeeded();
  const b = (await o.boundingBox())!; await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 4 }); await page.waitForTimeout(900);
  expect(await reveal(page, id)).toBeLessThan(0.05);
  await expect(page.locator('.lamp-ring')).toBeHidden();
  await o.click({ force: true }); await expect(o).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => reveal(page, id)).toBeGreaterThan(0.5);
});

test('the tilt: with the pointer to a corner the room turns toward it in perspective, ', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) < 500, 'a mouse');
  await open(page);
  // (off on a software renderer, as on CI: the light and the tilt need a GPU; the room then stays as on main)
  const soft = await page.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'), d = g?.getExtension('WEBGL_debug_renderer_info');
    return !g || !d || /swiftshader|llvmpipe|software|basic render/i.test(String(g.getParameter(d.UNMASKED_RENDERER_WEBGL))); });
  test.skip(soft, 'needs a GPU');
  const cam = page.locator(`${stage} .cam`);
  await page.mouse.move(1380, 160, { steps: 6 });
  await expect.poll(() => cam.evaluate((e) => e.style.transform), { timeout: 5000 }).toContain('matrix3d');
});

test('the order: a close-up of his hand as he signals, its words read out; Esc puts it away; the caption inks its key words', async ({ page }) => {
  test.setTimeout(process.env.CI ? 240000 : 120000); // (an order's caption can take up to 24 s: it waits for the board; CI's software GL is slow)
  await open(page);
  const phone = (page.viewportSize()?.width ?? 1440) < 500, who = page.locator('#bharatterminal .cast-who[data-id="10"]');
  await who.scrollIntoViewIfNeeded(); if (phone) await who.tap({ force: true }); else await who.click({ force: true });
  const slip = page.getByRole('dialog', { name: bt.cast.slip.title }); await expect(slip).toBeVisible();
  await slip.getByRole('button', { name: bt.cast.slip.give }).focus(); await page.keyboard.press('Enter'); // (on a phone the room's own panel lies under the slip's foot)
  const panel = page.locator('.cast-panel'); await expect(panel).toBeVisible({ timeout: 30000 }); // (the scene's clock moves at most 0.1 s a frame: at CI's frame or two a second it reaches the close-up ~16 s in)
  await expect(panel.locator('figcaption')).toContainText(bt.cast.panel!.text.split(':')[0]);
  await expect(page.locator('#bharatterminal .cast-say')).toContainText(bt.cast.panel!.text.split(':')[0]);
  if (!phone) { await page.keyboard.press('Escape'); await expect(panel).toHaveCount(0); }
  const cap = page.locator('#bharatterminal .cast-cap'); await expect(cap).toBeVisible({ timeout: 60000 });
  const key = cap.locator('mark.narr-key'); await expect(key).toHaveText(/\d/); await expect(key).toHaveAttribute('data-on', 'true', { timeout: 4000 });
});

test('reduced motion: the close-up on the first still frame, and the key words inked at once', async ({ page }) => {
  test.setTimeout(120000);
  await page.emulateMedia({ reducedMotion: 'reduce' }); await open(page);
  const who = page.locator('#bharatterminal .cast-who[data-id="10"]'); await who.scrollIntoViewIfNeeded(); await who.focus(); await page.keyboard.press('Enter');
  const slip = page.getByRole('dialog', { name: bt.cast.slip.title }); await expect(slip).toBeVisible();
  await slip.getByRole('button', { name: bt.cast.slip.give }).focus(); await page.keyboard.press('Enter');
  await expect(page.locator('.cast-panel')).toBeVisible({ timeout: 5000 });
  // (read in one step while it is there: it shows only on the first still frame, and a detached element has no style)
  await expect.poll(() => page.evaluate(() => { const e = document.querySelector('.cast-panel'); return e ? getComputedStyle(e).animationName : 'gone'; })).toMatch(/^(none|gone)$/);
  const key = page.locator('#bharatterminal .cast-cap mark.narr-key'); await expect(key).toBeVisible({ timeout: 30000 }); await expect(key).toHaveAttribute('data-on', 'true');
});

test('?lamp: the room as on main (the lamp, no warm light)', async ({ page }) => {
  await open(page, '&lamp');
  await expect(page.locator(stage)).not.toHaveAttribute('data-feel', '');
});
