// The new opening of "The Third Witness" (/lab/third-witness/petal): what a visitor can do with it. The page's clock is stepped by the test, so nothing waits.
import { expect, test, type Page } from '@playwright/test';
const URL_ = '/lab/third-witness/petal';
/** the page draws in software here: it stops drawing as soon as it is there, and only its story goes on */
async function open(p: Page) { await p.goto(URL_); await p.waitForFunction(() => window.__petal, null, { timeout: 25000 }); await p.evaluate(() => { const L = window.__petal!; L.hold(true); L.draws = false; }); await p.waitForFunction(() => window.__petal?.petal.all, null, { timeout: 45000 }); await p.evaluate(() => { const L = window.__petal!; L.hold(true); L.draws = false; }); }
/** on to her wait, or to where he waits */
const to = (p: Page, hold: 'petal' | 'wipe' | 'end') => p.evaluate((h) => { const L = window.__petal!, st = L.petal.story; let n = 0; while (n++ < 6000 && !L.over() && (h === 'end' || st.hold !== h)) L.tick(1 / 30); return { s: st.s, hold: st.hold, by: st.by, over: L.over() }; }, hold);
/** a real finger or mouse on the glass, through the gap */
async function draws(p: Page, pts: [number, number][]) { const at = await p.evaluate((q) => { const f = window.__petal!.petal, F = f.marks.flower, c = f.cam; return q.map(([x, y]) => [(f.asp / 2 + (F.x + x * F.len - c[0]) * c[2]) * innerHeight, (0.5 + (F.y + y * F.len - c[1]) * c[2]) * innerHeight]); }, pts); await p.mouse.move(at[0][0], at[0][1]); await p.mouse.down(); for (const [x, y] of at.slice(1)) await p.mouse.move(x, y, { steps: 4 }); await p.mouse.up(); }
const PETAL: [number, number][] = [[0.2, -0.3], [0.2, -0.8], [0.45, -1.15], [0.75, -1.0], [0.7, -0.6], [0.22, -0.3]];

test('a stroke in the gap is the fifth petal, kept as it was drawn', async ({ page }) => {
  await open(page); expect((await to(page, 'petal')).hold).toBe('petal'); await draws(page, PETAL);
  const r = await page.evaluate(() => { const L = window.__petal!, f = L.petal; for (let i = 0; i < 60; i++) L.tick(1 / 30); return { by: f.story.by, shapes: f.marks.shapes.filter((s) => s.who === 'you').length, pts: f.marks.lines.filter((l) => l.who === 'you')[0].pts.length, kept: JSON.parse(localStorage.getItem('witness-petal') ?? 'null'), scroll: scrollY }; });
  expect(r.by).toBe('you'); expect(r.shapes).toBe(1); expect(r.kept.by).toBe('you'); expect(r.kept.lines[0].pts.length).toBe(r.pts); expect(r.scroll).toBe(0);
  await to(page, 'wipe'); await expect(page.locator('.ptl-pane')).toBeVisible();
});
test('a single tap makes a small petal; a quick stroke across the gap counts', async ({ page }) => {
  await open(page); await to(page, 'petal'); await draws(page, [[0.45, -0.72]]); expect(await page.evaluate(() => { const L = window.__petal!; for (let i = 0; i < 45; i++) L.tick(1 / 30); return [L.petal.story.by, L.petal.marks.shapes.filter((s) => s.who === 'you').length]; })).toEqual(['you', 1]);
  const quick = await page.evaluate(() => { const m = window.__petal!.petal.marks, f = m.flower, l = m.start('you', f.x - f.len, f.y - f.len * 1.6, 0.01); m.to(l, f.x + f.len * 1.9, f.y + f.len * 0.1, 0.05); return m.fifth(l); }); expect(quick).toBe(true);
});
test('nobody draws: she does it herself, he asks differently, one hint, and it ends', async ({ page }) => {
  await open(page); await to(page, 'petal'); const w = await to(page, 'wipe'); expect(w.by).toBe('she'); expect(await page.evaluate(() => window.__petal!.petal.marks.lines.filter((l) => l.who === 'she').length)).toBe(8);
  await page.evaluate(() => { const L = window.__petal!; for (let i = 0; i < 30 * 12.5; i++) L.tick(1 / 30); }); await expect(page.locator('.ptl-hint')).toHaveAttribute('data-up', '1');
  expect((await to(page, 'end')).over).toBe(true); await expect(page.getByRole('button', { name: 'Again' })).toBeVisible();
});
test('keyboard only: Space draws, Space again wipes', async ({ page }) => {
  await open(page); await to(page, 'petal'); await page.locator('.ptl-pane').focus(); await page.keyboard.press('Space'); await page.evaluate(() => { const L = window.__petal!; for (let i = 0; i < 90; i++) L.tick(1 / 30); }); expect(await page.evaluate(() => window.__petal!.petal.story.by)).toBe('you');
  await to(page, 'wipe'); await page.keyboard.press('Space'); await page.evaluate(() => { const L = window.__petal!; for (let i = 0; i < 90; i++) L.tick(1 / 30); }); expect(await page.evaluate(() => window.__petal!.petal.story.wiped)).toBe(true); await expect(page.locator('.ptl-line')).toContainText('I can hear a tram');
});
test('Pause, Skip and Again', async ({ page }) => {
  await open(page); await page.getByRole('button', { name: 'Pause' }).click(); await expect(page.getByRole('button', { name: 'Play' })).toBeVisible(); await page.getByRole('button', { name: 'Skip' }).click(); await page.getByRole('button', { name: 'Again' }).click(); await page.waitForFunction(() => window.__petal && !window.__petal.over()); await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
});
test('reduced motion: the same story in still pictures', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto(URL_); const card = page.locator('.ptl-card'); await expect(card).toContainText('Bombay, 1958', { timeout: 45000 }); expect(await page.evaluate(() => window.__petal!.petal.calm)).toBe(true); /* and the view doesn't drift */ await card.getByRole('button', { name: 'Go on' }).click(); await card.getByRole('button', { name: 'Draw the fifth petal' }).click(); await expect(card).toContainText('She grins');
  for (let i = 0; i < 4; i++) await card.getByRole('button', { name: 'Go on' }).click(); await card.getByRole('button', { name: 'Go on' }).click(); await expect(card).toContainText('You drew that?'); await card.getByRole('button', { name: 'Go on' }).click(); await card.getByRole('button', { name: 'Go on' }).click(); await card.getByRole('button', { name: 'Wipe the glass' }).click(); await expect(card).toContainText('no trams here'); await card.getByRole('button', { name: 'Go on' }).click(); await expect(page.getByRole('button', { name: 'Again' })).toBeVisible();
});
test('not for search engines, and nothing on it wider than the screen', async ({ page }) => { await page.goto(URL_); await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true); });
