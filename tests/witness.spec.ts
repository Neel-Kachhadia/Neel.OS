// "The Third Witness" (/lab/third-witness; STORY.md, being tested). What he does is timed on the page's own clock, stepped by hand, so a slow
// machine gives the same answer as a fast one; the picture itself is judged on the real GPU with scripts/witness/lab.mjs.
import { test, expect, type Page } from '@playwright/test';

const URL_ = '/lab/third-witness', LINE = 'You saw that, didn’t you?';
type Beat = { t: number; think: number; lids: number; turn: number; z: number; mood: string };
type W = { __witness: { man: { t: number; saw: number; said: number; wipedAt: number; pose: Beat; heard: { hint: boolean; line: boolean; knocks: number; lost: boolean } }; tick: (dt: number) => void; hold: (on: boolean) => void; draws: boolean; hand: { there: boolean; x: number } } };

/** CI draws in software, very slowly: only the wiping test has the picture drawn */
async function open(page: Page, draws = false) { const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message)); await page.goto(URL_); await page.waitForFunction(() => (window as unknown as { __witness?: { all: number } }).__witness?.all, null, { timeout: 30000 }); await page.evaluate(() => (window as unknown as W).__witness.hold(true)); await page.evaluate((d) => { (window as unknown as W).__witness.draws = d; }, draws); return errors; }
/** steps the clock n seconds, twenty steps to a second; the hand goes to and fro at `at` (0..1 of the window) if it is given */
const run = (page: Page, secs: number, at?: [number, number, number], kind = 'mouse') => page.evaluate(([secs, at, kind]) => {
  const w = (window as unknown as W).__witness, pn = document.querySelector('.wit-pane')!, log: Beat[] = [], N = Math.round((secs as number) * 20);
  for (let i = 0; i < N; i++) {
    if (at) { const [x, y, r] = at as number[], o = { bubbles: true, isPrimary: true, pointerId: 1, pointerType: kind as string, clientX: (x + r * Math.sin(i * 0.7)) * innerWidth, clientY: (y + r * 0.5 * Math.sin(i * 0.31)) * innerHeight }; if (kind === 'touch' && i === 0) pn.dispatchEvent(new PointerEvent('pointerdown', o)); pn.dispatchEvent(new PointerEvent('pointermove', o)); }
    w.tick(0.05); const p = w.man.pose; log.push({ t: w.man.t, think: p.think, lids: p.lids, turn: p.turn, z: p.z, mood: p.mood });
  } return log;
}, [secs, at ?? null, kind] as const);
const state = (page: Page) => page.evaluate(() => { const { man } = (window as unknown as W).__witness; return { saw: man.saw, said: man.said, wiped: man.wipedAt, ...man.heard }; });

test('he sees the hand: eyes first, one blink, then the head, then he stops; two knocks and the line', async ({ page }) => {
  test.setTimeout(90000); const errors = await open(page), log = await run(page, 13, [0.7, 0.6, 0.004]), { saw, said, knocks } = await state(page);
  expect(saw).toBeGreaterThan(3); expect(said).toBeGreaterThan(saw); expect(knocks).toBe(2);
  const first = (f: (b: Beat, i: number) => boolean) => { const b = log.find((q, i) => q.t > saw + 0.11 && f(q, i)); expect(b).toBeTruthy(); return b!.t - saw; };
  const eyes = first((b) => b.think === 0), blink = first((b) => b.t > saw + 0.45 && b.lids > 0.6), head = first((b) => b.turn > -0.8), stopped = first((b, i) => i > 0 && Math.abs(log[i - 1].z - b.z) < 0.001);
  expect(eyes).toBeGreaterThan(0.2); expect(eyes).toBeLessThan(0.5); expect(blink).toBeGreaterThan(eyes); expect(head).toBeGreaterThan(blink); expect(stopped).toBeGreaterThan(head); expect(stopped).toBeLessThan(2.4);
  await expect(page.locator('.wit-line')).toHaveText(LINE); expect(errors).toEqual([]);
});

test('no instruction for four seconds after he speaks, then one small hint, and it goes once the glass is wiped', async ({ page }) => {
  test.setTimeout(90000); await open(page); await run(page, 9); for (let i = 0; i < 12 && (await state(page)).said < 0; i++) await run(page, 0.5);
  expect((await state(page)).said).toBeGreaterThan(0); await run(page, 3.2); expect((await state(page)).hint).toBe(false); await expect(page.locator('.wit-hint')).toHaveAttribute('data-up', '0');
  await run(page, 1.2); expect((await state(page)).hint).toBe(true); await expect(page.locator('.wit-hint')).toHaveAttribute('data-up', '1');
  await run(page, 1.5, [0.5, 0.4, 0.2]); expect((await state(page)).hint).toBe(false); await expect(page.locator('[aria-live=polite]')).toContainText('2026');
});

test('wiped glass shows the other year, and the rain covers it again', async ({ page }) => {
  test.setTimeout(120000); await page.setViewportSize({ width: 480, height: 300 }); await open(page); const draws = (d: boolean) => page.evaluate((d) => { (window as unknown as W).__witness.draws = d; }, d);
  await run(page, 14, [0.72, 0.6, 0.002]); await draws(true);
  // his hat against the other man's hair: the canvas is read straight after a step
  const look = () => page.evaluate(() => { const w = (window as unknown as W).__witness, cv = document.querySelector<HTMLCanvasElement>('.wit canvas')!; w.tick(0.001); const c = document.createElement('canvas'); c.width = 48; c.height = 32; const g = c.getContext('2d')!; g.drawImage(cv, cv.width * 0.3, cv.height * 0.15, cv.width * 0.4, cv.height * 0.35, 0, 0, 48, 32); return [...g.getImageData(0, 0, 48, 32).data]; });
  const far = (a: number[], b: number[]) => a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / a.length;
  const before = await look(); await run(page, 2, [0.5, 0.32, 0.22]); const wiped = await look(); await run(page, 16); const after = await look();
  expect(far(before, wiped)).toBeGreaterThan(5); expect(far(before, after)).toBeLessThan(far(before, wiped) * 0.6);
});

test('the visitor leaves: he looks to both sides for them; back: he finds them again', async ({ page, isMobile }) => {
  test.skip(!!isMobile, 'a lifted finger has not gone away'); test.setTimeout(90000); await open(page); await run(page, 13, [0.7, 0.55, 0.01]);
  await page.evaluate(() => document.documentElement.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' })));
  const log = await run(page, 7); expect((await state(page)).lost).toBe(true); expect(Math.max(...log.map((b) => b.turn))).toBeGreaterThan(0.8); expect(Math.min(...log.map((b) => b.turn))).toBeLessThan(-0.8);
  await expect(page.locator('[aria-live=polite]')).toContainText('looks around'); const back = await run(page, 2.5, [0.6, 0.5, 0.01]); expect((await state(page)).lost).toBe(false); expect(Math.abs(back.at(-1)!.turn)).toBeLessThan(0.4);
});

test('the man of 2026 never looks at us: his eyes cross the middle, they do not rest there', async ({ page }) => {
  test.setTimeout(90000); await open(page); await run(page, 13, [0.7, 0.55, 0.01]); let near = 0; const N = 24;
  for (let i = 0; i < N; i++) { await run(page, 0.5, [0.5, 0.36, 0.2]); near += await page.evaluate(() => (Math.abs((window as unknown as { __witness: { other: { look: number[] } } }).__witness.other.look[0]) < 0.45 ? 1 : 0)); }
  expect(near).toBeLessThanOrEqual(2);
});

test('the first picture is in the page itself: it moves with every script file and picture held back', async ({ page }) => {
  await page.route(/\/_next\/static\/.*\.js|\/lab\/witness\//, (r) => r.abort()); await page.goto(URL_, { waitUntil: 'commit' }); await page.waitForFunction(() => (window as unknown as { __first?: number }).__first);
  const look = () => page.evaluate(() => { const c = document.querySelector<HTMLCanvasElement>('#wit-first')!; return [...c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data].reduce((a, v, i) => (a * 31 + v * (i % 7)) % 1e9, 0); }); const a = await look(); await page.waitForTimeout(600); expect(await look()).not.toBe(a);
});

test('a finger wipes, and lifting it is not leaving', async ({ page }) => {
  test.setTimeout(90000); await open(page); await run(page, 13); await run(page, 1.5, [0.5, 0.4, 0.2], 'touch'); expect((await state(page)).wiped).toBeGreaterThan(0);
  await page.evaluate(() => document.querySelector('.wit-pane')!.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch', pointerId: 1 }))); await run(page, 2); expect((await state(page)).lost).toBe(false);
});

test('the keyboard: Space wipes right across', async ({ page }) => {
  test.setTimeout(90000); await open(page); await run(page, 13); await page.keyboard.press('Tab'); await expect(page.locator('.wit-pane')).toBeFocused(); await page.keyboard.press('Space'); await run(page, 2);
  expect((await state(page)).wiped).toBeGreaterThan(0); await expect(page.locator('[aria-live=polite]')).toContainText('2026');
});

test('reduced motion: two still pictures and two buttons, nothing moving', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto(URL_); const then = page.getByRole('button', { name: '1958' }), now = page.getByRole('button', { name: '2026' });
  await expect(then).toHaveAttribute('aria-pressed', 'true'); await expect(page.locator('.wit canvas')).toHaveCount(0); await expect(page.locator('.wit-line')).toHaveText(LINE);
  await now.focus(); await page.keyboard.press('Enter'); await expect(now).toHaveAttribute('aria-pressed', 'true'); await expect(page.getByAltText(/Mumbai, 2026/)).toHaveCSS('opacity', '1');
  for (const b of [then, now]) { const r = (await b.boundingBox())!; expect(Math.min(r.width, r.height)).toBeGreaterThanOrEqual(44); }
  expect(await page.evaluate(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0))).toBe(true);
});

test('a lab page: not for search engines, not in the sitemap, not linked from the site', async ({ page, request }) => {
  await page.goto(URL_); await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/); expect(await (await request.get('/sitemap.xml')).text()).not.toContain('third-witness'); expect(await (await request.get('/')).text()).not.toContain('third-witness');
});
