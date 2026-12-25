// The film "The Third Witness" (/lab/third-witness/film): the four things only the visitor can do, by mouse, touch and keyboard; what happens if
// they don't; Skip; the still version. The clock is stepped by hand and nothing is drawn, so minutes take seconds.
import { expect, test, type Page } from '@playwright/test';

type W = { __film3: { film: { all: boolean; dir: { s: number; wait: string | null; waited: number; hint: boolean; alone: number; done: Set<string>; back(): void }; mark: number[][]; box(): { x: number; y: number; w: number; h: number } }; tick(dt: number): void; hold(on: boolean): void; draws: boolean; act(a: string): void; phase(): string } };
const errors: string[] = [];
async function open(page: Page) { errors.length = 0; page.on('pageerror', (e) => errors.push(e.message)); await page.goto('/lab/third-witness/film'); await page.waitForFunction(() => (window as unknown as W).__film3); /* resting while the pictures arrive: without a graphics card, playing meanwhile takes most of a test's time */ await page.evaluate(() => { const L = (window as unknown as W).__film3; L.hold(true); L.draws = false; }); await page.waitForFunction(() => (window as unknown as W).__film3.film.all, null, { timeout: 25_000 }); }
/** plays on until he asks for this (helping with whatever comes before) or, with no name, up to a story second */
const until = (page: Page, act: string | number) => page.evaluate((act) => { const L = (window as unknown as W).__film3, d = L.film.dir; let n = 0; while (n++ < 9000 && (typeof act === 'number' ? d.s < act : d.wait !== act)) { if (d.wait && d.wait !== act) L.act(d.wait); L.tick(1 / 15); } return d.wait; }, act);
const run = (page: Page, s: number) => page.evaluate((s) => { const L = (window as unknown as W).__film3; for (let i = 0; i < s * 20; i++) L.tick(1 / 20); }, s);
const done = (page: Page) => page.evaluate(() => [...(window as unknown as W).__film3.film.dir.done]);
const box = (page: Page) => page.evaluate(() => { const b = (window as unknown as W).__film3.film.box(), h = innerHeight; return { x: b.x * h, y: b.y * h, w: b.w * h, h: b.h * h }; });

test('it is a lab page: not for search engines, not in the sitemap', async ({ page, request }) => {
  await page.goto('/lab/third-witness/film'); await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/); expect(await (await request.get('/sitemap.xml')).text()).not.toContain('third-witness');
});

test('a hand helps him: tap, wipe, carry, press; the wipe signs the ledger and stays on the device', async ({ page, isMobile }) => {
  await open(page); const size = page.viewportSize()!, sent: string[] = []; page.on('request', (r) => { if (r.method() !== 'GET') sent.push(r.url()); });
  const cdp = isMobile ? await page.context().newCDPSession(page) : null, at = (x: number, y: number) => [{ x, y }];
  const down = (x: number, y: number) => (cdp ? cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(x, y) }) : page.mouse.move(x, y).then(() => page.mouse.down())), move = async (x: number, y: number) => { if (cdp) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(x, y) }); else await page.mouse.move(x, y); await run(page, 0.05); }, up = () => (cdp ? cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) : page.mouse.up());
  await until(page, 'tap'); await down(size.width * 0.7, size.height * 0.4); await up(); expect(await done(page)).toEqual(['tap']);
  await until(page, 'wipe'); const b = await box(page); await down(b.x + 8, b.y + 8); for (let i = 1; i <= 14; i++) await move(b.x + (i % 2 ? b.w * 0.95 : b.w * 0.1), b.y + (b.h * i) / 14); await up(); await run(page, 1); expect(await done(page)).toContain('wipe');
  await until(page, 'carry'); await expect(page.locator('.twf-slip')).toHaveCSS('opacity', '1'); await down(size.width * 0.3, size.height * 0.68); for (let i = 1; i <= 10; i++) await move(size.width * (0.3 + 0.05 * i), size.height * 0.68); await up(); expect(await done(page)).toContain('carry');
  await until(page, 'press'); await down(size.width / 2, size.height * 0.55); expect(await done(page)).toContain('press'); await up();
  await until(page, 131); await expect(page.locator('.twf-you path')).toHaveAttribute('d', /^M.+Q/); expect(await page.evaluate(() => JSON.parse(localStorage.getItem('witness-mark')!).length)).toBeGreaterThan(4); expect(sent).toEqual([]);
  await until(page, 135); await expect(page.locator('.twf-name')).toBeVisible(); await expect(page.locator('.twf-role')).toHaveText('Backend engineer'); await until(page, 147); await expect(page.locator('.twf')).toHaveAttribute('data-phase', 'site'); await expect(page.locator('.twf-hang')).toHaveCount(0); expect(errors).toEqual([]);
});

test('the keyboard does all four, and each is said aloud', async ({ page }) => {
  await open(page); const live = page.locator('.twf [aria-live]');
  for (const [act, key] of [['tap', 'Space'], ['wipe', 'Space'], ['carry', 'ArrowRight'], ['press', 'Enter']] as const) { await until(page, act); await page.keyboard.press(key); await run(page, act === 'tap' || act === 'press' ? 0.1 : 1.6); expect(await done(page)).toContain(act); await expect(live).not.toBeEmpty(); }
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test('nobody helps: at least eight seconds and one hint, he waits, the half tram hangs over the site, and it can be freed', async ({ page }) => {
  await open(page); await until(page, 'carry'); await run(page, 8); expect(await page.evaluate(() => (window as unknown as W).__film3.film.dir.alone)).toBeLessThan(0); await expect(page.locator('.twf-hint')).toHaveAttribute('data-up', '1'); await expect(page.locator('.twf-hint')).toHaveCount(1);
  await run(page, 6); await expect(page.locator('.twf-line')).toHaveText('1958Then I’ll wait.'); await run(page, 12); await expect(page.locator('.twf')).toHaveAttribute('data-phase', 'waiting'); const tram = page.locator('.twf-hang'); await expect(tram).toBeVisible(); await expect(page.frameLocator('.twf-site iframe').locator('h1').first()).toBeAttached();
  await tram.click(); await expect(page.locator('.twf')).toHaveAttribute('data-phase', 'film'); await run(page, 1); expect(await until(page, 'carry')).toBe('carry'); await page.keyboard.press('ArrowRight'); await run(page, 1.5); expect(await done(page)).toContain('carry');
});

test('the board: his name whole, then what he does; the ledger is under nothing; at every size', async ({ page }) => {
  await open(page); await page.evaluate(() => { document.head.insertAdjacentHTML('beforeend', '<style>.twf *{animation:none!important;transition:none!important}</style>'); }); const sizes = [[320, 568], [360, 640], [390, 844], [430, 932], [600, 960], [768, 1024], [844, 390], [1024, 768], [1280, 600], [1280, 720], [1440, 900], [1920, 1080], [2560, 1080]] as const;
  const look = () => page.evaluate(() => { const r = (q: string) => { const b = document.querySelector(q)!.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom }; }, inside = (a: ReturnType<typeof r>, o: ReturnType<typeof r>) => a.l >= o.l - 0.5 && a.r <= o.r + 0.5 && a.t >= o.t - 0.5 && a.b <= o.b + 0.5, win = { l: 0, r: innerWidth, t: 0, b: innerHeight }; const range = (q: string) => { const g = document.createRange(); g.selectNodeContents(document.querySelector(q)!); const b = g.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom }; };
    const book = document.querySelector('.twf-page') ? r('.twf-page') : null, tools = r('.twf-tools'); return { name: inside(range('.twf-name span'), r('.twf-board')), role: inside(range('.twf-role'), r('.twf-board')), board: inside(r('.twf-board'), win), under: r('.twf-role').t >= r('.twf-name').b - 1, page: !book || (inside(book, win) && (book.b <= tools.t || book.r <= tools.l)), said: !book || range('.twf-count').r <= r('.twf-page ol').l + 1 }; });
  await until(page, 131); for (const [width, height] of sizes) { await page.setViewportSize({ width, height }); await run(page, 0.05); const q = await look(); expect(q.page, `ledger ${width}x${height}`).toBe(true); expect(q.said, `its words ${width}x${height}`).toBe(true); }
  await until(page, 142.2); for (const [width, height] of sizes) { await page.setViewportSize({ width, height }); await run(page, 0.02); const q = await look(); expect(q, `board ${width}x${height}`).toMatchObject({ name: true, role: true, board: true, under: true }); }
});

test('the message is 68 years old on the phone; sound is off until it is asked for', async ({ page }) => {
  await open(page); await expect(page.locator('.twf-phone small')).toHaveText('68 years ago'); const b = page.getByRole('button', { name: 'Sound: off' }); await expect(b).toHaveAttribute('aria-pressed', 'false'); await b.click(); await expect(page.getByRole('button', { name: 'Sound: on' })).toHaveAttribute('aria-pressed', 'true'); await run(page, 3); expect(errors).toEqual([]);
});

test('Skip opens the site at once, with no tram', async ({ page }) => {
  await open(page); await run(page, 3); await page.getByRole('button', { name: 'Skip' }).click(); await expect(page.locator('.twf')).toHaveAttribute('data-phase', 'site'); await expect(page.locator('.twf-hang')).toHaveCount(0); await expect(page.locator('.twf-site')).toBeVisible();
});

test('reduced motion: the same story in still pictures', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto('/lab/third-witness/film'); for (const n of ['Go on', 'Tap the glass', 'Wipe the flower away', 'Go on', 'Go on', 'Carry the slip across', 'Press the glass', 'Go on', 'Go on', 'Open the site']) { await expect(page.locator('.twf-still img')).toHaveJSProperty('complete', true); await page.getByRole('button', { name: n, exact: true }).click(); }
  await expect(page.locator('.twf')).toHaveAttribute('data-phase', 'site');
});

test('something moves on the glass before the film has loaded, and the picture takes its place', async ({ page }) => {
  let free = () => {}; const gate = new Promise<void>((r) => { free = r; }); await page.route('**/lab/witness/*.webp', async (route) => { await gate; await route.continue(); }); await page.goto('/lab/third-witness/film', { waitUntil: 'commit' });
  await page.waitForFunction(() => (window as unknown as { __first?: number }).__first); free(); await expect(page.locator('.twf-c')).toHaveAttribute('data-on', '1', { timeout: 40_000 });
});
