import { test, expect, type Page } from '@playwright/test';
import { kavachpay as kp } from '../content/kavachpay';

// Case 4's living room (lib/cast-kp): the agent and its two runners wait at the cage, each with a chit whose amount is readable by his
// hand before he is pressed; pressed, one walks up and hands it in, and the teller decides it as the room is set (paid; a person confirms
// first over the cap; refused at the limit; refused while the mandate is revoked), with a sealed receipt and a caption. The room's
// controls are in the scene, in the first view. Nothing draws over a scene. Reduced motion and Still play three frames.
type W = Window & { __cast?: { run: { busy: boolean }; last: { who: number; out: string | null } | null }; __kpSim?: { view: () => { spent: number; held: number; people: unknown[] } };
  __engine?: any };
const queue = (p: Page) => p.locator('#kavachpay .cast-who');
const busy = (p: Page) => p.evaluate(() => !!(window as W).__cast?.run.busy);
const SLOW = process.env.CI ? 2 : 1;
const AMT = ['Rs. 400', 'Rs. 200', 'Rs. 300'];
const HOLD_OUT = 4000; // (the camera and the controls are back a little after the caption: lib/cast HOLD)

async function open(page: Page, tier = 'high') {
  await page.goto(`/kavachpay?tier=${tier}`);
  await page.mouse.move(4, 300); await page.mouse.wheel(0, 1);
  await page.waitForFunction(() => !!(window as W).__cast, null, { timeout: 30000 });
  await expect.poll(() => queue(page).count(), { timeout: 15000 }).toBeGreaterThan(0);
  // the buttons follow the live queue (at first they stand where the painting has its people, for a frame or two)
  // (only where the scene is animated: the Still tier and reduced motion keep the painting's people)
  if (tier !== 'lite' && !(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches))) {
    await page.waitForFunction(() => ((window as unknown as { __kpCast?: { drawn: Map<number, unknown> } }).__kpCast?.drawn.size ?? 0) > 0, null, { timeout: 15000 }); await page.waitForTimeout(300); }
}
/** A real tap (or click) at the middle of a control, once it has stopped moving with the camera. */
async function tapStill(page: Page, l: ReturnType<Page['locator']>) {
  // (within a few px: the camera's slow drift never quite stops)
  let prev: number[] | null = null; await expect.poll(async () => { const b = await l.boundingBox(); const k = b ? [b.x, b.y] : null; const same = !!k && !!prev && Math.hypot(k[0] - prev[0], k[1] - prev[1]) < 4; prev = k; return same; }, { intervals: [300], timeout: 15000 }).toBe(true);
  const b = (await l.boundingBox())!, x = b.x + b.width / 2, y = b.y + b.height / 2;
  if ((page.viewportSize()?.width ?? 1440) < 500) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y);
}
/** Presses the person with chit `amount` (by keyboard: the lamp stays off the cage). */
async function hand(page: Page, amount: string, animated = true) {
  const b = page.locator('#kavachpay .cast-who', { has: page.locator('.cast-tag', { hasText: amount }) });
  await b.focus(); await page.keyboard.press('Enter'); if (animated) await expect.poll(() => busy(page)).toBe(true); // (still frames: no player)
}
const done = async (page: Page) => { await expect.poll(() => busy(page), { timeout: 30000 * SLOW }).toBe(false); return page.evaluate(() => (window as W).__cast!.last!.out); };

test('the queue: each person a button over his figure, his chit\'s amount readable by his hand before he is pressed, and in his name', async ({ page }) => {
  test.setTimeout(60000 * SLOW);
  await open(page);
  const n = await queue(page).count(), phone = (page.viewportSize()?.width ?? 1440) < 500; expect(n, 'all three in the frame, on a phone too').toBe(3); void phone;
  await expect(page.getByRole('group', { name: kp.cast.group })).toHaveCount(1);
  const vp = page.viewportSize()!;
  for (let i = 0; i < n; i++) { const b = queue(page).nth(i), tag = b.locator('.cast-tag'), t = (await tag.textContent())!;
    expect(AMT).toContain(t); await expect(b).toHaveAttribute('aria-label', new RegExp(`with a chit for ${t.replace('.', '\\.')}`));
    const r = (await tag.boundingBox())!; expect(r.x).toBeGreaterThanOrEqual(0); expect(r.x + r.width).toBeLessThanOrEqual(vp.width); expect(r.y).toBeGreaterThanOrEqual(0); expect(r.y + r.height).toBeLessThanOrEqual(vp.height);
    expect(parseFloat(await tag.evaluate((e) => getComputedStyle(e).fontSize))).toBeGreaterThanOrEqual(15);
    const q = (await b.boundingBox())!; expect(q.width).toBeGreaterThanOrEqual(44); expect(q.height).toBeGreaterThanOrEqual(44); }
  // no hint in words (the tags are the chits' amounts); where nothing hovers, the queue wears the warm rim
  await expect(page.locator('#kavachpay .cast-hint')).toHaveCount(0);
  if (phone) await expect.poll(() => page.evaluate(() => document.querySelector('#kavachpay .cast')?.getAttribute('data-cue'))).toBe('rim');
  else { await queue(page).first().focus(); await page.keyboard.press('ArrowRight'); await expect.poll(() => page.evaluate(() => document.querySelector('#kavachpay .cast')?.getAttribute('data-cue'))).toBe('rim'); }
  // the queue brings the chits now: the agent's own walks have stopped
  await expect.poll(() => page.evaluate(() => (window as W).__kpSim!.view().people.length), { timeout: 15000 }).toBe(0);
});

test('a runner\'s Rs. 200: held against the limit, then paid, the dial moves; his tag goes with the chit and comes back after', async ({ page }) => {
  test.setTimeout(90000 * SLOW);
  await open(page);
  await expect.poll(() => page.evaluate(() => { const v = (window as W).__kpSim!.view(); return v.spent + v.held; }), { timeout: 20000 }).toBe(0); // (the warm-up rolls out)
  await hand(page, 'Rs. 200');
  await expect(page.locator('#kavachpay .cast-tag', { hasText: 'Rs. 200' })).toHaveCount(0, { timeout: 10000 }); // handed in
  await expect.poll(() => page.evaluate(() => { const v = (window as W).__kpSim!.view(); return v.spent + v.held; }), { timeout: 15000 * SLOW }).toBe(2);
  expect(await done(page)).toBe('allow');
  const cap = page.locator('#kavachpay .cast-cap'); await expect(cap).toContainText(kp.cast.captions.allow.replace('{who}', 'Runner 1').replace('{amount}', 'Rs. 200'));
  await expect(cap.getByRole('link', { name: kp.cast.link.text })).toHaveAttribute('href', kp.cast.link.href);
  await expect(page.locator('#kavachpay .cast-tag', { hasText: 'Rs. 200' })).toHaveCount(1);
});

test('the agent\'s Rs. 400 is over the cap: a person confirms first; with the mandate revoked from the scene\'s lever, refused', async ({ page }) => {
  test.setTimeout(120000 * SLOW);
  await open(page);
  await hand(page, 'Rs. 400'); expect(await done(page)).toBe('stepup');
  await expect(page.locator('#kavachpay .cast-cap')).toContainText('a person confirmed it');
  await page.getByRole('switch', { name: kp.switches.revoked }).click();
  await expect(page.locator('#kavachpay .states')).toHaveText('Mandate: revoked');
  await hand(page, 'Rs. 300'); expect(await done(page)).toBe('revoked');
  await expect(page.locator('#kavachpay .cast-cap')).toContainText(kp.cast.captions.revoked);
});

test('the controls are in the scene, in the first view: the limit check, a burst, the mandate; the case file follows; they step aside in a scene', async ({ page }) => {
  test.setTimeout(90000 * SLOW);
  await open(page);
  const home = await page.evaluate(() => scrollY);
  const g = page.getByRole('group', { name: kp.switches.group }), vp = page.viewportSize()!, r = (await g.boundingBox())!;
  expect(r.x).toBeGreaterThanOrEqual(0); expect(r.x + r.width).toBeLessThanOrEqual(vp.width); expect(r.y).toBeGreaterThanOrEqual(0); expect(r.y + r.height).toBeLessThanOrEqual(vp.height);
  const wall = g.getByRole('radio', { name: kp.switches.wall }), naive = g.getByRole('radio', { name: kp.switches.naive }), lever = g.getByRole('switch', { name: kp.switches.revoked }), stamp = g.getByRole('button', { name: kp.switches.burst });
  await expect(wall).toBeChecked();
  for (const c of [wall, naive, lever, stamp]) { const q = (await c.boundingBox())!; expect(q.height).toBeGreaterThanOrEqual(44); expect(q.width).toBeGreaterThanOrEqual(44); }
  await naive.check(); await expect(page.locator('#kavachpay').getByRole('button', { name: 'Check, then pay' })).toHaveAttribute('aria-pressed', 'true');
  await wall.focus(); await page.keyboard.press('Space'); await expect(wall).toBeChecked();
  await stamp.click(); await expect(stamp).toHaveAttribute('aria-disabled', 'true');
  await expect(page.locator('#kavachpay [role=status]')).toContainText('A burst');
  await expect(stamp).toHaveAttribute('aria-disabled', 'false', { timeout: 20000 }); // (the burst over: the camera still again)
  await lever.focus(); await page.keyboard.press('Space'); await expect(lever).toHaveAttribute('aria-checked', 'true'); await expect(page.locator('#kavachpay .states')).toHaveText('Mandate: revoked');
  await page.evaluate((y) => scrollTo(0, y), home); await tapStill(page, lever); await expect(lever).toHaveAttribute('aria-checked', 'false'); // (a tap in the first view)
  await hand(page, 'Rs. 200'); await expect(g).toBeHidden(); await done(page); await expect(g).toBeVisible({ timeout: 10000 });
});

test('nothing draws over a scene: Reveal all pinned during it stays off until it ends', async ({ page }) => {
  test.setTimeout(90000 * SLOW);
  await open(page);
  await hand(page, 'Rs. 200');
  // (no reveal rises while it plays: one already fading as it began may finish fading)
  await page.evaluate(() => { const w = window as unknown as W & { __peak: number }; w.__peak = 0; let prev: number[] | null = null;
    const f = () => { const s = w.__engine.stages.find((x: any) => x.scene === 'kavachpay'); if (!w.__cast?.run.busy) return; const now = s.objs.map((o: any) => o.e.x as number);
      if (prev) now.forEach((v: number, i: number) => { w.__peak = Math.max(w.__peak, v - prev![i]); }); prev = now; requestAnimationFrame(f); }; f(); });
  await page.locator('#kavachpay').getByRole('button', { name: 'Reveal all' }).evaluate((e: HTMLElement) => e.click());
  await done(page);
  expect(await page.evaluate(() => (window as unknown as { __peak: number }).__peak), 'a reveal rose during the scene').toBeLessThan(0.005);
  await expect.poll(() => page.evaluate(() => Math.max(...(window as W).__engine.stages.find((x: any) => x.scene === 'kavachpay').objs.map((o: any) => o.e.x))), { timeout: 5000 }).toBeGreaterThan(0.6);
});

for (const mode of ['reduced', 'still'] as const) test(`${mode === 'reduced' ? 'reduced motion' : 'the Still tier'}: a chit handed in plays as three still frames, then the caption`, async ({ browser }) => {
  test.setTimeout(90000 * SLOW);
  const ctx = await browser.newContext({ reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference' }), page = await ctx.newPage();
  await page.addInitScript(() => { const seen: string[] = ((window as unknown as { __frames: string[] }).__frames = []);
    const mo = new MutationObserver(() => { const m = document.querySelector('#kavachpay .cast-still')?.textContent?.match(/(\d) \/ 3/); if (m && seen.at(-1) !== m[1]) seen.push(m[1]); });
    addEventListener('DOMContentLoaded', () => mo.observe(document.body, { childList: true, subtree: true, characterData: true })); });
  await open(page, mode === 'still' ? 'lite' : 'high');
  await expect(queue(page).first().locator('.cast-tag')).toBeVisible();
  await hand(page, 'Rs. 200', false);
  await expect.poll(() => page.evaluate(() => (window as unknown as { __frames: string[] }).__frames.join(' ')), { timeout: 15000 }).toBe('1 2 3');
  await expect(page.locator('#kavachpay .cast-cap')).toBeVisible({ timeout: 20000 });
  await ctx.close();
});

test('the caption never covers the person it is about, his chit\'s tag, the teller or the cage (each in the queue, at this width)', async ({ page }) => {
  test.setTimeout(150000 * SLOW);
  await open(page);
  for (const amt of ['Rs. 200', 'Rs. 400', 'Rs. 300']) {
    await hand(page, amt); await done(page);
    const cap = page.locator('#kavachpay .cast-cap'); await expect(cap).toBeVisible(); await page.waitForTimeout(400);
    const got = await page.evaluate((a) => {
      const R = (e: Element) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
      const c = document.querySelector('#kavachpay .cast-cap')!, host = document.querySelector<HTMLElement>('[data-stage="kavachpay"] .cam')!, H = host.getBoundingClientRect(), Z = H.width / host.offsetWidth;
      const b = [...document.querySelectorAll('#kavachpay .cast-who')].find((e) => e.querySelector('.cast-tag')?.textContent === a)!;
      const cage = ((window as unknown as { __cast: { cast: { avoid: () => number[][] } } }).__cast.cast.avoid()).map((q) => [H.left + q[0] * Z, H.top + q[1] * Z, H.left + q[2] * Z, H.top + q[3] * Z]);
      return { cap: R(c), tags: [...document.querySelectorAll('#kavachpay .cast-tag')].map(R), keep: { person: R(b), tag: R(b.querySelector('.cast-tag')!), cage: cage[0] }, vw: innerWidth, vh: innerHeight };
    }, amt);
    const hit = (p: number[], q: number[]) => p[0] < q[2] && p[2] > q[0] && p[1] < q[3] && p[3] > q[1];
    for (const [k, q] of Object.entries(got.keep)) expect(hit(got.cap, q), `${amt}: the caption over the ${k}`).toBe(false);
    for (const t of got.tags) expect(hit(got.cap, t), `${amt}: the caption over a chit`).toBe(false);
    expect(got.cap[0]).toBeGreaterThanOrEqual(0); expect(got.cap[2]).toBeLessThanOrEqual(got.vw); expect(got.cap[1]).toBeGreaterThanOrEqual(0); expect(got.cap[3]).toBeLessThanOrEqual(got.vh);
    await page.waitForTimeout(HOLD_OUT);
  }
});
