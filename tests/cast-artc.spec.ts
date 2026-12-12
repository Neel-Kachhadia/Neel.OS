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
  // the buttons follow the live queue (at first they stand where the painting has its people, for a frame or two)
  // (only where the scene is animated: the Still tier and reduced motion keep the painting's people)
  if (tier !== 'lite' && !(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches))) {
    await page.waitForFunction(() => ((window as unknown as { __artcCast?: { drawn: Map<number, unknown> } }).__artcCast?.drawn.size ?? 0) > 0, null, { timeout: 15000 }); await page.waitForTimeout(300); }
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

test('the queue: a button over each person in it, one keyboard stop for the lot (arrows move along), named, no hint in words', async ({ page }) => {
  test.setTimeout(60000);
  await open(page);
  const n = await queue(page).count(); expect(n, 'A2 is stalled at first: a queue of three or more').toBeGreaterThanOrEqual(3);
  await expect(page.getByRole('group', { name: artc.cast.group })).toHaveCount(1);
  await expect(page.locator('#artc .cast-who[tabindex="0"]')).toHaveCount(1);
  const first = page.locator('#artc .cast-who[tabindex="0"]'); await expect(first).toHaveAttribute('aria-label', /in the queue: hand in a form$/);
  await expect(page.locator('#artc .cast-hint')).toHaveCount(0); expect((await page.locator('#artc .cast').innerText()).trim()).toBe('');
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

// Neel's review of the room (2026-12-12): the scene is pushed in on, nothing draws over it, and the switches are in the scene
type E = { __engine: { stages: { scene: string; cam: { shot: { x: number }; c: { front: number[] } }; objs: { id: string; on: boolean; pinned: boolean; e: { x: number } }[] }[]; lamp: { on: boolean } } };
const cam = (p: Page) => p.evaluate(() => { const s = (window as unknown as E).__engine.stages.find((x) => x.scene === 'artc')!; return { shot: s.cam.shot.x, zoom: 1 / s.cam.c.front[2] }; });
const reveal = (p: Page) => p.evaluate(() => Math.max(...(window as unknown as E).__engine.stages.find((x) => x.scene === 'artc')!.objs.map((o) => o.e.x)));

test('a scene: the camera glides in on the counters (about 2x at 1440), holds, and eases back out after the caption', async ({ page }) => {
  test.setTimeout(90000 * SLOW);
  await open(page); await hand(page);
  await expect.poll(async () => (await cam(page)).shot, { timeout: 8000 * SLOW, message: 'pushed in' }).toBeGreaterThan(0.95);
  const { zoom } = await cam(page);
  if ((page.viewportSize()?.width ?? 1440) > 500) { expect(zoom).toBeGreaterThan(1.8); expect(zoom).toBeLessThan(2.3); } else expect(zoom).toBeGreaterThan(1.3);
  // the caption keeps its size (drawn at 1 / the camera's scale)
  await expect(page.locator('#artc .cast-cap')).toBeVisible({ timeout: 30000 * SLOW });
  expect((await cam(page)).shot, 'held while the caption is read').toBeGreaterThan(0.9);
  expect(await page.locator('#artc .cast-cap').evaluate((e) => parseFloat(getComputedStyle(e).fontSize) * (e.getBoundingClientRect().width / (e as HTMLElement).offsetWidth))).toBeLessThan(17);
  await expect.poll(async () => (await cam(page)).shot, { timeout: 15000 * SLOW, message: 'eased back out' }).toBeLessThan(0.05);
});

test('nothing draws over a scene: clicking a person never X-rays, and the lamp, focus and Reveal all stay off the counters until it ends', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 1440) < 500, 'a pointer lamp: desktop');
  test.setTimeout(90000 * SLOW);
  await open(page);
  // pressed with the mouse (a real click, as a visitor would), then the pointer left over A2's counter as the person walks away
  const id = await page.evaluate(() => { const all = [...document.querySelectorAll<HTMLElement>('#artc .cast-who')].filter((e) => { const r = e.getBoundingClientRect(); return r.y > 50 && document.elementFromPoint(r.x + r.width / 2, r.y + r.height * 0.5) === e; }); return all[0]!.dataset.id!; });
  const b = (await page.locator(`#artc .cast-who[data-id="${id}"]`).boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height * 0.5); await page.mouse.down(); await page.mouse.up();
  await expect.poll(() => busy(page)).toBe(true);
  await page.locator('#artc').getByRole('button', { name: 'Reveal all' }).evaluate((e: HTMLElement) => e.click()); // pinned during the scene: still nothing over it
  // the reveals as drawn, every frame the scene plays (sampled in the page with its busy flag: the pins return the moment it ends)
  await page.evaluate(() => { const w = window as unknown as E & W & { __peak: number }; w.__peak = 0; const f = () => { const s = w.__engine.stages.find((x) => x.scene === 'artc')!; if (w.__cast?.run.busy) { w.__peak = Math.max(w.__peak, ...s.objs.map((o) => o.e.x)); requestAnimationFrame(f); } }; f(); });
  while (await busy(page)) { const box = await page.locator('#artc [data-object="a2"]').boundingBox(); if (box) await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.4, { steps: 2 }); await page.waitForTimeout(150); }
  expect(await page.evaluate(() => (window as unknown as { __peak: number }).__peak), 'no reveal layer over the scene').toBeLessThan(0.02);
  // over: the pins come back
  await expect.poll(() => reveal(page), { timeout: 5000 }).toBeGreaterThan(0.6);
  await page.locator('#artc').getByRole('button', { name: 'Cover all' }).evaluate((e: HTMLElement) => e.click());
  await expect.poll(() => reveal(page), { timeout: 5000 }).toBeLessThan(0.05);
});

test('the switches are in the scene by the counters, in the first view: a lever that stalls A2 and a tick box for carbon copies', async ({ page }) => {
  test.setTimeout(90000 * SLOW);
  await open(page);
  const group = page.getByRole('group', { name: artc.switches.group }), lever = group.getByRole('switch', { name: artc.switches.stall }), tick = group.getByRole('checkbox', { name: artc.switches.copies });
  await expect(lever).toHaveAttribute('aria-checked', 'true'); await expect(tick).toBeChecked();
  const r = (await group.boundingBox())!, vp = page.viewportSize()!;
  expect(r.y).toBeGreaterThanOrEqual(0); expect(r.y + r.height).toBeLessThanOrEqual(vp.height); expect(r.x).toBeGreaterThanOrEqual(0); expect(r.x + r.width).toBeLessThanOrEqual(vp.width);
  for (const c of [lever, tick]) { const q = (await c.boundingBox())!; expect(q.height).toBeGreaterThanOrEqual(44); expect(q.width).toBeGreaterThanOrEqual(44); }
  // keyboard: Space throws the lever and ticks the box; the case file's plates and states follow
  await lever.focus(); await page.keyboard.press('Space'); await expect(lever).toHaveAttribute('aria-checked', 'false');
  await expect(page.locator('#artc .states')).toContainText('A2: healthy');
  await tick.focus(); await page.keyboard.press('Space'); await expect(tick).not.toBeChecked();
  await expect(page.locator('#artc .states')).toContainText('Backup copies: off');
  // tapped / clicked
  await lever.click(); await expect(lever).toHaveAttribute('aria-checked', 'true'); await tick.click(); await expect(tick).toBeChecked();
  await expect(page.locator('#artc').getByRole('button', { name: 'Recover A2' })).toHaveCount(1);
  // they step aside while a scene plays
  await hand(page); await expect(group).toBeHidden();
  await expect.poll(() => busy(page), { timeout: 30000 * SLOW }).toBe(false);
  await expect(group).toBeVisible({ timeout: 10000 });
});

test('hedged: the routing boy carries the carbon copy in hand from A2 to A3\'s window, on screen the whole way, and A3 takes it from him', async ({ page }) => {
  test.setTimeout(90000 * SLOW);
  await open(page);
  // every frame of the scene: the scene's clock, the copy in the boy's hand and in A3's clerk's, and where the boy is on screen
  await page.evaluate(() => { type S = { t: number; boy: string | undefined; a3: string | undefined; x: number; w: number };
    const w = window as unknown as E & { __cast: { run: { busy: boolean; t: number } }; __artcCast: { acts: Map<number, { chit?: string; dx?: number }> }; __log: S[] }; w.__log = [];
    const f = () => { requestAnimationFrame(f); if (!w.__cast?.run.busy) return; const s = w.__engine.stages.find((x) => x.scene === 'artc')! as unknown as { vr: { anchors: { people: { role?: string; x: number; y: number }[] } }; map: { p: (p: number[]) => number[] }; spr: { sx: CanvasRenderingContext2D; dpr: number }; rect: DOMRect };
      const ps = s.vr.anchors.people, bi = ps.findIndex((p) => p.role === 'boy'), ci = ps.findIndex((p) => p.role === 'clerk.A3'), b = w.__artcCast.acts.get(bi);
      const [X, Y] = s.map.p([ps[bi].x + (b?.dx ?? 0), ps[bi].y]), q = s.spr.sx.getTransform().transformPoint(new DOMPoint(X, Y));
      w.__log.push({ t: w.__cast.run.t, boy: b?.chit, a3: w.__artcCast.acts.get(ci)?.chit, x: q.x / s.spr.dpr, w: s.rect.width }); };
    f(); });
  await hand(page);
  await expect.poll(() => busy(page), { timeout: 30000 * SLOW }).toBe(false);
  const log = await page.evaluate(() => (window as unknown as { __log: { t: number; boy?: string; a3?: string; x: number; w: number }[] }).__log);
  const carry = log.filter((s) => s.t >= 3.55 && s.t < 4.95);
  expect(carry.length, 'frames of the run from A2 to A3').toBeGreaterThan(5);
  for (const s of carry) { expect(s.boy, `copy in his hand at ${s.t.toFixed(2)} s`).toBeTruthy(); expect(s.x).toBeGreaterThan(0); expect(s.x).toBeLessThan(s.w); }
  expect(log.some((s) => s.t >= 5 && s.t < 5.35 && s.a3), 'A3\'s clerk holds it once handed over').toBe(true);
  expect(log.filter((s) => s.t >= 5.05 && s.t < 5.7).every((s) => !s.boy), 'handed over, not kept').toBe(true);
});
