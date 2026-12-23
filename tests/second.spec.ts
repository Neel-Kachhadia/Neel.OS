// "10:31" (?film=second; components/Film.tsx, public/film/second/*.js): shown only when asked for, on every such visit; the hanging drop is there before any of
// its code; Skip comes with the hero and ARTC; twelve still pictures wherever it cannot move; the visitor's part has three endings and never loses.
// CI draws in software, where the film itself chooses its still pictures; the moving film is played on the real GPU by scripts/second-real.mjs.
import { test, expect, type Page } from '@playwright/test';
import { gzipSync } from 'node:zlib';
import { readFileSync, statSync } from 'node:fs';
import vm from 'node:vm';

type W = { __film: { over: boolean; still: boolean; log: { pages: number[]; how?: string } }; __said: string[] };
const region = (page: Page) => page.getByRole('region', { name: /10:31/ });
const over = (page: Page) => expect(page.locator('html')).not.toHaveClass(/film/, { timeout: 60000 });
const how = (page: Page) => page.evaluate(() => (window as unknown as W).__film.log.how);
const listen = (page: Page) => page.addInitScript(() => { const w = window as unknown as W; w.__said = []; let last = ''; new MutationObserver(() => { const s = document.querySelector('#film [role=status]')?.textContent ?? ''; if (s && s !== last) w.__said.push(s); last = s; }).observe(document, { childList: true, characterData: true, subtree: true }); });

test('reduced motion: the whole story in twelve still pictures, each said once, then the site; and again when asked again', async ({ page }) => {
  test.setTimeout(120000);
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message)); const asked: string[] = []; page.on('request', (r) => { if (r.url().includes('/film/')) asked.push(new URL(r.url()).pathname); });
  await page.emulateMedia({ reducedMotion: 'reduce' }); await listen(page); await page.goto('/?film=second');
  await expect(region(page)).toBeVisible(); await expect(page.locator('main')).toHaveAttribute('inert', ''); await expect(page.locator('.intro-title')).toBeHidden();
  await over(page); expect(await how(page)).toBe('end');
  const said = await page.evaluate(() => (window as unknown as W).__said); expect(said).toHaveLength(12);
  for (const line of ['You lend him your minute. He runs.', 'Now.', 'Nobody noticed. Except you.']) expect(said.filter((s) => s.startsWith(line))).toHaveLength(1);
  expect(asked.filter((u) => u.endsWith('.avif'))).toHaveLength(12); expect(asked.filter((u) => /film\.js|cast\.bin/.test(u))).toEqual([]); // none of the moving film
  await expect(page.locator('[inert]')).toHaveCount(0); await expect(page.getByRole('heading', { level: 1 })).toBeVisible(); expect(await page.evaluate(() => scrollY)).toBe(0); expect(errors).toEqual([]);
  await page.goto('/?film=second'); await expect(region(page)).toBeVisible();
});

for (const path of ['/', '/artc?film=second', '/?film=second#fleetright', '/ledger?film=second', '/resume?film=second']) test(`10:31 is not shown at ${path}, and nothing of it is fetched`, async ({ page }) => {
  const asked: string[] = []; page.on('request', (r) => { if (r.url().includes('/film/second')) asked.push(r.url()); });
  await page.goto(path, { waitUntil: 'load' }); await page.waitForTimeout(600); await expect(region(page)).toHaveCount(0); expect(asked).toEqual([]);
});

test('10:31: the drop is on screen without the film’s code; Skip only once the hero and ARTC are in, and big enough to press', async ({ page }) => {
  test.setTimeout(60000);
  let let_: () => void = () => {}; const gate = new Promise<void>((r) => { let_ = r; }); await page.route('**/props/artc.json', async (r) => { await gate; await r.continue(); }); await page.route('**/made/film.js', (r) => r.abort());
  await page.goto('/?film=second'); await expect(region(page)).toHaveAccessibleName(/loading/); const skip = page.getByRole('button', { name: 'Skip' });
  await page.waitForTimeout(1200); await expect(skip).toBeHidden(); await page.keyboard.press('Escape'); expect(await page.evaluate(() => (window as unknown as W).__film.over)).toBe(false);
  let_(); await expect(skip).toBeVisible(); await expect(region(page)).not.toHaveAccessibleName(/loading/);
  const b = (await skip.boundingBox())!; expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(44); await skip.click(); await over(page); expect(await how(page)).toBe('skip'); await expect(page.locator('.intro-title')).toBeVisible();
});
for (const key of ['Enter', 'Escape']) test(`${key} skips 10:31 once it can; Space does not, and does not scroll`, async ({ page }) => {
  await page.goto('/?film=second'); await expect(page.getByRole('button', { name: 'Skip' })).toBeVisible({ timeout: 30000 }); await page.keyboard.press('Space'); expect(await page.evaluate(() => [scrollY, (window as unknown as W).__film.over])).toEqual([0, false]);
  await page.keyboard.press(key); await over(page); expect(await how(page)).toBe('skip');
});

test('10:31: when its start cannot load it never holds the site', async ({ page }) => {
  await page.route('**/made/start.js', (r) => r.abort()); await page.goto('/?film=second'); await over(page); await expect(page.locator('.intro-title')).toBeVisible(); await expect(page.locator('[inert]')).toHaveCount(0);
});

// the visitor's part, on the film's own clock (public/film/second/play.js), without a picture
type Hand = { down: boolean; at: null; touch: boolean }; type Clock = { s: { T: number; how: string; slip: number }; step: (dt: number, hand: Hand) => number };
function play(press: (asked: number, go: number) => boolean, fps = 60) { const g: Record<string, unknown> = { Math, console }; vm.createContext(g); for (const f of ['gl', 'map', 'play']) vm.runInContext(readFileSync(`public/film/second/${f}.js`, 'utf8'), g);
  const S = g.Second as { Clock: (from: number, o: object) => Clock; MARK: Record<'ask' | 'run' | 'go' | 'end', number> }, K = S.MARK, c = S.Clock(1.2, { calm: false, phone: false }); let t = 0; while (c.s.T < K.end - 0.2 && t < 200) { c.step(1 / fps, { down: press(c.s.T - K.ask, c.s.T - K.go), at: null, touch: false }); t += 1 / fps; } return { wait: t - (K.end - 0.2 - 1.2), how: c.s.how, left: K.end - 0.2 - c.s.T, slip: c.s.slip }; }
test('10:31: held, let go early or never pressed, it always ends; the wait is short; the same at 30 and 144 frames a second', async () => {
  for (const fps of [30, 60, 144]) {
    const held = play((asked, go) => asked > 0 && go < 0.2, fps), slip = play((asked) => asked > 0 && asked < 2, fps), never = play(() => false, fps);
    expect([held.how, slip.how, never.how]).toEqual(['held', 'slip', 'jam']); for (const r of [held, slip, never]) { expect(r.left).toBeLessThanOrEqual(0); expect(r.wait).toBeLessThan(5); } expect(never.wait).toBeGreaterThan(4); expect(held.slip).toBe(0); expect(slip.slip).toBeGreaterThan(0);
  }
});

test('10:31 weights: what starts it at most 60 KB; its people packed; the stills light', async () => {
  const gz = (f: string) => gzipSync(readFileSync('public/film/second/' + f)).length, start = gz('made/start.js'), film = gz('made/film.js'), cast = statSync('public/film/second/cast.bin').size, drop = statSync('public/film/second/drop.avif').size;
  const st = (s: string) => Array.from({ length: 12 }, (_, i) => statSync(`public/film/second/still-${i + 1}${s}.avif`).size).reduce((a, b) => a + b, 0);
  console.log(`10:31: start ${(start / 1024).toFixed(1)} KB + drop ${Math.round(drop / 1024)} KB; film ${(film / 1024).toFixed(1)} KB; people ${Math.round(cast / 1024)} KB; stills ${Math.round(st('') / 1024)} KB wide, ${Math.round(st('-p') / 1024)} KB phone`);
  expect(start).toBeLessThan(6 * 1024); expect(film).toBeLessThanOrEqual(68 * 1024); expect(cast).toBeLessThan(2.6 * 1024 * 1024); expect(Math.max(st(''), st('-p'))).toBeLessThan(1100 * 1024);
});
