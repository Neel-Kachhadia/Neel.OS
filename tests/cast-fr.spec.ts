import { test, expect, type Page } from '@playwright/test';
import { fleetright as fr } from '../content/fleetright';

// Case 3's living room (lib/cast-fr): three travellers on the pavement by the Fleet Lodge. Pressed, one walks to the reception window;
// a key on the manager's board (the plan's spare beds) is handed over and nothing new opens; with the board empty a new plan goes to
// the inspector, is stamped, and only then are exactly the rooms one more guest needs opened. He goes in at the door. The people are
// small here, so the camera pushes in on the desk, the door and the pavement. The room's controls are in the scene, in the first view.
type V = { keys: number; booked: number; opening: number; open: number; plan: boolean[]; need: number; verdict: { at: number; bad: string | null } };
type W = Window & { __cast?: { run: { busy: boolean }; last: { out: string | null; had: boolean } | null; cast: { avoid: () => number[][] } }; __frSim?: { view: () => V; t: number };
  __engine?: any; __frCast?: { drawn: Map<number, unknown> } };
const who = (p: Page) => p.locator('#fleetright .cast-who');
const busy = (p: Page) => p.evaluate(() => !!(window as W).__cast?.run.busy);
const view = (p: Page) => p.evaluate(() => (window as W).__frSim!.view()) as Promise<V>;
const SLOW = process.env.CI ? 2 : 1;

async function open(page: Page, tier = 'high') {
  await page.goto(`/fleetright?tier=${tier}`);
  await page.mouse.move(4, 300); await page.mouse.wheel(0, 1);
  await page.waitForFunction(() => !!(window as W).__cast, null, { timeout: 30000 });
  await expect.poll(() => who(page).count(), { timeout: 15000 }).toBeGreaterThan(0);
  // the buttons follow the live travellers (only where the scene is animated)
  if (tier !== 'lite' && !(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches))) {
    await page.waitForFunction(() => ((window as W).__frCast?.drawn.size ?? 0) > 0, null, { timeout: 15000 }); await page.waitForTimeout(300); }
}
/** Presses traveller n (left to right), by keyboard (the lamp stays off the desk). */
async function ask(page: Page, n = 1, animated = true) {
  const b = who(page).nth(n); await b.focus(); await page.keyboard.press('Enter'); if (animated) await expect.poll(() => busy(page)).toBe(true);
}
const done = async (page: Page) => { await expect.poll(() => busy(page), { timeout: 30000 * SLOW }).toBe(false); return page.evaluate(() => (window as W).__cast!.last!.out); };

test('the travellers: each a button over his figure (44 px at least), named, all three in the frame; no hint in words', async ({ page }) => {
  test.setTimeout(60000 * SLOW);
  await open(page);
  await expect(who(page)).toHaveCount(3);
  await expect(page.getByRole('group', { name: fr.cast.group })).toHaveCount(1);
  const vp = page.viewportSize()!;
  for (let i = 0; i < 3; i++) { const b = who(page).nth(i), r = (await b.boundingBox())!;
    expect(r.width).toBeGreaterThanOrEqual(44); expect(r.height).toBeGreaterThanOrEqual(44); expect(r.x).toBeGreaterThanOrEqual(0); expect(r.x + r.width).toBeLessThanOrEqual(vp.width);
    await expect(b).toHaveAttribute('aria-label', /: ask the desk for a room$/); }
  await expect(page.locator('#fleetright .cast-hint')).toHaveCount(0);
});

test('a key on the board: handed over, the plan stands (no room opens); with the board empty the inspector stamps a new plan first, then exactly the rooms needed open', async ({ page }) => {
  test.setTimeout(240000 * SLOW);
  await open(page);
  const seen = new Set<string>();
  for (let i = 0; i < 6 && seen.size < 2; i++) {
    const v0 = await view(page); await ask(page, i % 3);
    const out = await done(page), v1 = await view(page); seen.add(out!);
    if (v0.keys > 0) { expect(out).toBe('key'); expect(v1.plan.join()).toBe(v0.plan.join()); }
    else { expect(out).toBe('opened'); expect(v1.verdict.at).toBeGreaterThan(v0.verdict.at); expect(v1.verdict.bad).toBeNull(); expect(v1.plan.filter(Boolean).length).toBeGreaterThan(v0.plan.filter(Boolean).length); }
    await expect(page.locator('#fleetright .cast-cap')).toContainText(out === 'key' ? 'A spare key was on the board' : 'The board was empty');
    await expect(page.locator('#fleetright .cast-cap').getByRole('link', { name: fr.cast.link.text })).toHaveAttribute('href', fr.cast.link.href);
    await page.waitForTimeout(4000); // (the camera back, the controls with it)
  }
  expect([...seen].sort()).toEqual(['key', 'opened']);
});

test('a scene: the camera pushes in on the desk, the door and the pavement (about 2x at 1440), and eases back out after', async ({ page }) => {
  test.setTimeout(90000 * SLOW);
  await open(page);
  const cam = () => page.evaluate(() => { const s = (window as W).__engine.stages.find((x: any) => x.scene === 'fleetright'); return { shot: s.cam.shot.x, z: 1 / s.cam.c.front[2] }; });
  let peak = 0; await ask(page, 2);
  await expect.poll(async () => { const c = await cam(); peak = Math.max(peak, c.z); return c.shot; }, { timeout: 8000 }).toBeGreaterThan(0.9);
  const phone = (page.viewportSize()?.width ?? 1440) < 500; expect(peak).toBeGreaterThan(phone ? 1.4 : 1.8); expect(peak).toBeLessThan(2.3);
  await done(page); await expect.poll(async () => (await cam()).shot, { timeout: 15000 }).toBeLessThan(0.05);
});

test('nothing draws over a scene: Reveal all during it stays off until it ends', async ({ page }) => {
  test.setTimeout(90000 * SLOW);
  await open(page);
  await ask(page, 1);
  await page.evaluate(() => { const w = window as unknown as W & { __peak: number }; w.__peak = 0; let prev: number[] | null = null;
    const f = () => { const s = w.__engine.stages.find((x: any) => x.scene === 'fleetright'); if (!w.__cast?.run.busy) return; const now = s.objs.map((o: any) => o.e.x as number);
      if (prev) now.forEach((v: number, i: number) => { w.__peak = Math.max(w.__peak, v - prev![i]); }); prev = now; requestAnimationFrame(f); }; f(); });
  await page.locator('#fleetright').getByRole('button', { name: 'Reveal all' }).evaluate((e: HTMLElement) => e.click());
  await done(page);
  expect(await page.evaluate(() => (window as unknown as { __peak: number }).__peak), 'a reveal rose during the scene').toBeLessThan(0.005);
  await expect.poll(() => page.evaluate(() => Math.max(...(window as W).__engine.stages.find((x: any) => x.scene === 'fleetright').objs.map((o: any) => o.e.x))), { timeout: 5000 }).toBeGreaterThan(0.6);
});

test('the caption never covers the traveller, the desk and its key board, or the inspector\'s booth', async ({ page }) => {
  test.setTimeout(120000 * SLOW);
  await open(page);
  for (const n of [0, 2]) {
    const id = await who(page).nth(n).getAttribute('data-id'); await ask(page, n); await done(page);
    const cap = page.locator('#fleetright .cast-cap'); await expect(cap).toBeVisible(); await page.waitForTimeout(400);
    const got = await page.evaluate((i) => {
      const R = (e: Element) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
      const host = document.querySelector<HTMLElement>('[data-stage="fleetright"] .cam')!, H = host.getBoundingClientRect(), Z = H.width / host.offsetWidth;
      const keep = (window as W).__cast!.cast.avoid().map((q) => [H.left + q[0] * Z, H.top + q[1] * Z, H.left + q[2] * Z, H.top + q[3] * Z]);
      // (he may have gone in at the door by now: then the others on the pavement)
      const me = document.querySelector(`#fleetright .cast-who[data-id="${i}"]`);
      return { cap: R(document.querySelector('#fleetright .cast-cap')!), people: [...(me ? [me] : []), ...document.querySelectorAll('#fleetright .cast-who')].map(R), keep, vw: innerWidth, vh: innerHeight };
    }, id);
    const hit = (p: number[], q: number[]) => p[0] < q[2] && p[2] > q[0] && p[1] < q[3] && p[3] > q[1];
    for (const q of got.people) expect(hit(got.cap, q), 'over a traveller').toBe(false); for (const q of got.keep) expect(hit(got.cap, q), 'over the desk or the booth').toBe(false);
    expect(got.cap[0]).toBeGreaterThanOrEqual(0); expect(got.cap[2]).toBeLessThanOrEqual(got.vw); expect(got.cap[3]).toBeLessThanOrEqual(got.vh);
    await page.waitForTimeout(4000);
  }
});

test('the controls are in the scene, in the first view: the crowd, a bad plan, floor 3; the case file follows; they step aside in a scene', async ({ page }) => {
  test.setTimeout(90000 * SLOW);
  await open(page);
  const g = page.getByRole('group', { name: fr.switches.group }), vp = page.viewportSize()!, r = (await g.boundingBox())!;
  expect(r.x).toBeGreaterThanOrEqual(0); expect(r.x + r.width).toBeLessThanOrEqual(vp.width); expect(r.y).toBeGreaterThanOrEqual(0); expect(r.y + r.height).toBeLessThanOrEqual(vp.height);
  const crowd = g.getByRole('slider', { name: fr.switches.crowd }), stamp = g.getByRole('button', { name: fr.switches.spoil }), lever = g.getByRole('switch', { name: fr.switches.floor });
  for (const c of [crowd, stamp, lever]) { const q = (await c.boundingBox())!; expect(q.height).toBeGreaterThanOrEqual(44); expect(q.width).toBeGreaterThanOrEqual(44); }
  // none of them covers a traveller
  for (const b of await who(page).all()) { const q = (await b.boundingBox())!; expect(q.x >= r.x + r.width || q.x + q.width <= r.x || q.y >= r.y + r.height || q.y + q.height <= r.y, 'the card over a traveller').toBe(true); }
  await crowd.focus(); await page.keyboard.press('ArrowRight'); await expect(page.locator('#fleetright').getByRole('slider', { name: fr.controls.crowd, exact: true })).toHaveValue('46');
  await stamp.click(); await expect(stamp).toHaveAttribute('aria-disabled', 'true');
  await lever.focus(); await page.keyboard.press('Space'); await expect(lever).toHaveAttribute('aria-checked', 'true'); await expect(page.locator('#fleetright .states')).toContainText('closed');
  await page.keyboard.press('Space'); await expect(lever).toHaveAttribute('aria-checked', 'false');
  await ask(page, 1); await expect(g).toBeHidden(); await done(page); await expect(g).toBeVisible({ timeout: 10000 });
});

for (const mode of ['reduced', 'still'] as const) test(`${mode === 'reduced' ? 'reduced motion' : 'the Still tier'}: a traveller asking plays as three still frames, then the caption`, async ({ browser }) => {
  test.setTimeout(90000 * SLOW);
  const ctx = await browser.newContext({ reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference' }), page = await ctx.newPage();
  await page.addInitScript(() => { const seen: string[] = ((window as unknown as { __frames: string[] }).__frames = []);
    const mo = new MutationObserver(() => { const m = document.querySelector('#fleetright .cast-still')?.textContent?.match(/(\d) \/ 3/); if (m && seen.at(-1) !== m[1]) seen.push(m[1]); });
    addEventListener('DOMContentLoaded', () => mo.observe(document.body, { childList: true, subtree: true, characterData: true })); });
  await open(page, mode === 'still' ? 'lite' : 'high');
  await ask(page, 1, false);
  await expect.poll(() => page.evaluate(() => (window as unknown as { __frames: string[] }).__frames.join(' ')), { timeout: 15000 }).toBe('1 2 3');
  await expect(page.locator('#fleetright .cast-cap')).toBeVisible({ timeout: 20000 });
  await ctx.close();
});
