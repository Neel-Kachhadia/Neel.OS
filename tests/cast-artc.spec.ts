import { test, expect, type Page } from '@playwright/test';
import { artc } from '../content/artc';

// Case 1's living room (lib/cast-artc): the people in A2's queue are buttons over their figures; pressed, one hands in a telegram
// form and the scene follows the room's switches: A2 healthy (sent at once), A2 stalled with copies on (the boy runs a carbon copy
// to A3, which sends first; A2's copy goes on the spike), copies off (it waits in A2's pile). The caption names the outcome and stays
// inside the stage; the lamp over a person lights him and X-rays nothing behind him; reduced motion and Still play three frames.
type W = Window & { __cast?: { run: { busy: boolean }; last: { q: number; out: string } | null };
  __artcCast?: { lie: { form: string }; acts: Map<number, { dx?: number }>; drawn: Map<number, unknown> };
  __engine?: { stages: { scene: string; objs: { id: string; on: boolean }[] }[] }; __lieLog?: string[] };
const queue = (p: Page) => p.locator('#artc .cast-who');
const busy = (p: Page) => p.evaluate(() => !!(window as W).__cast?.run.busy);
const SLOW = process.env.CI ? 2 : 1;

async function open(page: Page, tier = 'high') {
  await page.goto(`/artc?tier=${tier}`);
  await page.mouse.move(4, 300); await page.mouse.wheel(0, 1); // the first interaction starts the scene's GL
  await page.waitForFunction(() => !!(window as W).__cast, null, { timeout: 30000 });
  await expect.poll(() => queue(page).count(), { timeout: 15000 }).toBeGreaterThan(0);
  await expect.poll(async () => (await queue(page).first().boundingBox())?.y ?? -1, { message: 'placed over their figures' }).toBeGreaterThan(0);
  // where the form lies, each time it moves (recorded in the page: a slow machine's polls could miss a step)
  await page.evaluate(() => { const w = window as W; w.__lieLog = []; const f = () => { const l = w.__artcCast?.lie.form; if (l && w.__lieLog!.at(-1) !== l) w.__lieLog!.push(l); requestAnimationFrame(f); }; f(); });
}
/** Presses the person nearest the middle of the queue whose button is on top, by keyboard (the lamp stays off the counters). */
async function hand(page: Page) {
  const id = await page.evaluate(() => { const all = [...document.querySelectorAll<HTMLElement>('#artc .cast-who')].filter((e) => { const r = e.getBoundingClientRect(); return r.y > 50 && document.elementFromPoint(r.x + r.width / 2, r.y + r.height * 0.5) === e; });
    return +(all[Math.floor(all.length / 2)] ?? document.querySelector<HTMLElement>('#artc .cast-who'))!.dataset.id!; });
  await page.locator(`#artc .cast-who[data-id="${id}"]`).focus(); await page.keyboard.press('Enter');
  await expect.poll(() => busy(page)).toBe(true);
  return id;
}
const plate = (page: Page, name: string) => page.getByRole('button', { name }).evaluate((b: HTMLElement) => b.click());

test('the queue: a button over each person in it, one keyboard stop for the lot (arrows move along), named, the hint in its name until pressed', async ({ page }) => {
  await open(page);
  const n = await queue(page).count(); expect(n, 'A2 is stalled at first: a queue of three or more').toBeGreaterThanOrEqual(3);
  await expect(page.getByRole('group', { name: artc.cast.group })).toHaveCount(1);
  await expect(page.locator('#artc .cast-who[tabindex="0"]')).toHaveCount(1);
  const first = page.locator('#artc .cast-who[tabindex="0"]'); await expect(first).toHaveAttribute('aria-label', new RegExp(`in the queue: hand in a form \\(${artc.cast.hint}\\)$`));
  await expect(first).not.toHaveAttribute('aria-expanded', /.*/); // (no slip to open: pressed, the scene plays)
  // (all at once: the queue grows and shrinks with A2's pile)
  const boxes = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#artc .cast-who')].map((e) => { const r = e.getBoundingClientRect(); return [r.width, r.height]; }));
  for (const [w, h] of boxes) { expect(w).toBeGreaterThanOrEqual(44); expect(h).toBeGreaterThanOrEqual(44); }
  const a = await first.getAttribute('data-id'); await first.focus(); await page.keyboard.press('ArrowRight');
  const b = await page.evaluate(() => (document.activeElement as HTMLElement).dataset.id); expect(b).not.toBe(a);
  await page.keyboard.press('ArrowLeft'); expect(await page.evaluate(() => (document.activeElement as HTMLElement).dataset.id)).toBe(a);
});

test('the lamp over a person in the queue lights him, and X-rays nothing behind him (A2 stays painted)', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 1440) < 500, 'a pointer lamp: desktop');
  await open(page);
  const b = (await queue(page).first().boundingBox())!; await page.mouse.move(b.x + b.width / 2, b.y + b.height * 0.5); await page.waitForTimeout(600);
  const a2 = () => page.evaluate(() => (window as W).__engine!.stages.find((s) => s.scene === 'artc')!.objs.find((o) => o.id === 'a2')!.on);
  expect(await a2(), 'over a person: no X-ray').toBe(false);
  await page.mouse.move(b.x + b.width / 2, b.y - b.height * 0.35); // over the counter's window, above the queue
  await expect.poll(a2, { message: 'over the counter itself: the X-ray' }).toBe(true);
});

test('A2 stalled, copies on: the form waits on A2\'s sill, a copy is run to A3 and sent, A2\'s copy goes on the spike; then the caption', async ({ page }) => {
  test.setTimeout(90000 * SLOW);
  await open(page); await hand(page);
  await page.locator('#artc .cast-who').first().dispatchEvent('click'); // a press during the scene is ignored
  await expect(page.locator('#artc .cast-cap')).toHaveCount(0);
  await expect.poll(() => busy(page), { timeout: 30000 * SLOW }).toBe(false);
  expect(await page.evaluate(() => (window as W).__lieLog!.join(' '))).toBe('none sill spike none');
  const cap = page.locator('#artc .cast-cap'); await expect(cap).toContainText(artc.cast.captions.hedged);
  const r = (await cap.boundingBox())!, vp = page.viewportSize()!; expect(r.x).toBeGreaterThanOrEqual(0); expect(r.x + r.width).toBeLessThanOrEqual(vp.width); expect(r.y).toBeGreaterThanOrEqual(0);
  await expect(cap.getByRole('link', { name: artc.cast.link.text })).toHaveAttribute('href', artc.cast.link.href);
  await expect(page.locator('#artc .cast-say')).toContainText(artc.cast.captions.hedged);
});

test('copies off: the form waits in A2\'s pile; A2 healthy: A2 sends it at once', async ({ page }) => {
  test.setTimeout(120000 * SLOW);
  await open(page);
  const home = await page.evaluate(() => scrollY), back = async () => { await page.evaluate((y) => scrollTo(0, y), home); await page.waitForTimeout(1200); };
  await plate(page, 'Turn copies off'); await back(); await hand(page);
  await expect.poll(() => busy(page), { timeout: 30000 * SLOW }).toBe(false);
  expect(await page.evaluate(() => (window as W).__lieLog!.join(' '))).toBe('none sill pile none');
  await expect(page.locator('#artc .cast-cap')).toContainText(artc.cast.captions.waits);
  await plate(page, 'Recover A2'); await back();
  await expect.poll(() => queue(page).count(), { timeout: 15000 }).toBe(1); // healthy: one at the window, the rest served
  await page.evaluate(() => { (window as W).__lieLog = []; }); await hand(page);
  await expect.poll(() => busy(page), { timeout: 30000 * SLOW }).toBe(false);
  expect(await page.evaluate(() => (window as W).__lieLog!.join(' '))).toBe('none sill none');
  await expect(page.locator('#artc .cast-cap')).toContainText(artc.cast.captions.healthy);
});

for (const mode of ['reduced', 'still'] as const) test(`${mode === 'reduced' ? 'reduced motion' : 'the Still tier'}: the form handed in plays as three still frames, then the caption`, async ({ browser }) => {
  test.setTimeout(90000 * SLOW);
  const ctx = await browser.newContext({ reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference' }), page = await ctx.newPage();
  await page.addInitScript(() => { const seen: string[] = ((window as unknown as { __frames: string[] }).__frames = []);
    const mo = new MutationObserver(() => { const m = document.querySelector('#artc .cast-still')?.textContent?.match(/(\d) \/ 3/); if (m && seen.at(-1) !== m[1]) seen.push(m[1]); });
    addEventListener('DOMContentLoaded', () => mo.observe(document.body, { childList: true, subtree: true, characterData: true })); });
  await open(page, mode === 'still' ? 'lite' : 'high');
  await page.locator('#artc .cast-who[tabindex="0"]').focus(); await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => (window as unknown as { __frames: string[] }).__frames.join(' ')), { timeout: 15000 }).toBe('1 2 3');
  await expect(page.locator('#artc .cast-cap')).toContainText(artc.cast.captions.hedged, { timeout: 20000 });
  await expect(page.locator('#artc .cast-still')).toHaveCount(0);
  await ctx.close();
});
