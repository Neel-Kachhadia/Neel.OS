import { test, expect, type Page } from '@playwright/test';
import { fleetright as fr } from '../content/fleetright';

// Case 3's living room (lib/cast-fr): three travellers on the pavement by the Fleet Lodge. Pressed, one walks to the reception window;
// a key on the manager's board (the plan's spare beds) is handed over and nothing new opens; with the board empty a new plan goes to
// the inspector, is stamped, and only then are exactly the rooms one more guest needs opened. He goes in at the door. The people are
// small here, so the camera pushes in on the desk, the door and the pavement. The room's controls are in the scene, in the first view.
type V = { keys: number; booked: number; opening: number; open: number; plan: boolean[]; need: number; verdict: { at: number; bad: string | null } };
type W = Window & { __cast?: { run: { busy: boolean }; last: { q: number; out: string | null; had: boolean; opened: number } | null; cast: { avoid: () => number[][] } }; __frSim?: { view: () => V; t: number };
  __engine?: any; __frCast?: { drawn: Map<number, unknown> } };
// (the three painted travellers on the pavement; the guests the street sends up are buttons too, data-role="street")
const who = (p: Page) => p.locator('#fleetright .cast-who:not([data-role="street"])');
const fleetrightCrowd = fr.controls.crowd;
const street = (p: Page) => p.locator('#fleetright .cast-who[data-role="street"]');
type O = { id: string; pinned: boolean; e: number };
const objs = (p: Page): Promise<O[]> => p.evaluate(() => (window as W).__engine.stages.find((x: any) => x.scene === 'fleetright').objs.map((o: any) => ({ id: o.id as string, pinned: o.pinned as boolean, e: o.e.x as number })));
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
    // the rooms planned, and why that many: every guest keeps a bed even with any one floor closed (the planner's N-1 rule)
    if (out === 'opened') { const n = v1.plan.filter(Boolean).length - v0.plan.filter(Boolean).length, cap = page.locator('#fleetright .cast-cap');
      await expect(cap).toContainText(`planned ${n > 1 ? `${n} rooms` : 'one room'} more`); await expect(cap).toContainText('even if any one floor closes'); await expect(cap).not.toContainText('only what one more guest needs'); }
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

test('every guest walking up to the lodge or waiting at its door is a button too: the lamp over him reveals nothing behind him, and pressed he asks the desk', async ({ page }) => {
  test.setTimeout(120000 * SLOW);
  await open(page);
  // the crowd up: rooms open slowly, so guests wait at the door, standing still under the lamp (a walker crosses his own width in a
  // frame or two on a slow machine)
  await page.locator('#fleetright').getByRole('slider', { name: fleetrightCrowd, exact: true }).fill('100');
  // (a guest is in the street a few seconds: walking up, then waiting until a room is free. Take one inside the window and clear of
  // the controls card, and try again with another if he has gone in before the checks are done)
  // (measured in the page, at once: a guest who has gone in has no button to wait for)
  const pick = (clear = false) => street(page).evaluateAll((bs, clear) => { return bs.map((b) => ({ id: b.dataset.id!, r: b.getBoundingClientRect() })).filter(({ id, r }) => {
    const c = document.querySelector('#fleetright .fr-switches')?.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * 0.6;
    return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight && !(c && x > c.left && x < c.right && y > c.top && y < c.bottom)
      && (document.elementFromPoint(x, y) as HTMLElement | null)?.closest('.cast-who')?.getAttribute('data-id') === id // (not behind another traveller,
      && (!clear || [...document.querySelectorAll<HTMLElement>('#fleetright .cast-who')].every((o) => o.dataset.id === id || Math.abs(o.getBoundingClientRect().left - r.left) > 70)); }) // nor, to be clicked, about to pass one)
    .sort((p, q) => wait(q.id) - wait(p.id) || q.r.left - p.r.left).map((o) => o.id)[0] ?? null; // (one waiting first; else the one with the longest way to go)
    function wait(i: string) { return /waiting/.test(document.querySelector(`#fleetright .cast-who[data-id="${i}"]`)?.getAttribute('aria-label') ?? '') ? 1 : 0; } }, clear);
  const at = (id: string) => page.evaluate((i) => { const e = document.querySelector(`#fleetright .cast-who[data-id="${i}"]`); if (!e) return null; const r = e.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height * 0.6, w: r.width, h: r.height }; }, id);
  let id: string | null = null, hovered = 0;
  for (let tries = 0; tries < 30 && !hovered; tries++) {
    const c0 = await pick(); if (!c0) { await page.waitForTimeout(500); continue; }
    const label = await page.evaluate((i) => document.querySelector(`#fleetright .cast-who[data-id="${i}"]`)?.getAttribute('aria-label') ?? null, c0);
    let c = await at(c0); if (!c || !label) continue;
    expect(label).toMatch(/^The traveller in the (kurta|shirt|sari|jacket), (walking up the street|waiting at the door): ask the desk for a room$/);
    expect(c.w).toBeGreaterThanOrEqual(44); expect(c.h).toBeGreaterThanOrEqual(44);
    // a person before the object behind him: in every frame in which someone has stood under the lamp for two frames running, the
    // lamp asks no reveal of anything (he walks on, so the pointer follows him; when it is left over the booth instead, the booth may show)
    await page.evaluate(() => { const w = window as unknown as { __eng: any; __watch: { under: number; bad: string[]; on: boolean } }, eng = (w as any).__engine, st = eng.stages.find((x: any) => x.scene === 'fleetright');
      const m: { under: number; bad: string[]; on: boolean } = (w.__watch = { under: 0, bad: [], on: true }); let was = false;
      const f = () => { if (!m.on) return; const l = eng.lamp, now = !!(l.on && (document.elementFromPoint(l.x, l.y) as Element | null)?.closest('.cast-who')), e = st.objs.map((o: any) => o.e.target as number);
        if (now && was) { m.under++; e.forEach((v: number, i: number) => { if (v > 0) m.bad.push(st.objs[i].id); }); }
        was = now; requestAnimationFrame(f); }; f(); });
    let gone = false; for (let i = 0; i < 25 && !gone; i++) { c = await at(c0); if (!c) { gone = true; break; } await page.mouse.move(c.x, c.y); await page.waitForTimeout(40); }
    const watch = await page.evaluate(() => { const m = (window as unknown as { __watch: { under: number; bad: string[]; on: boolean } }).__watch; m.on = false; return m; });
    expect(watch.bad, 'a reveal asked for with a person under the lamp').toEqual([]);
    hovered += watch.under; // (frames checked with him under the lamp; he may have gone in by now)
  }
  expect(hovered, 'no frame with a guest under the lamp').toBeGreaterThan(0);
  // pressed (a fresh pick, at once). He walks on, so a real click can miss him (he has gone in at the door) or land on a painted
  // traveller he has just passed behind (the one in front takes it, as he should): then again, with another. On a phone the street
  // runs behind the three travellers, so after a few tries he is pressed in the page in the same turn as the check that he is the
  // one in front at his own point
  for (let tries = 0; tries < 10 && !id; tries++) {
    if (tries < 6) { const c0 = await pick(); const c = c0 && (await at(c0)); if (!c0 || !c) { await page.waitForTimeout(250); continue; } await page.mouse.click(c.x, c.y); }
    // (the one with the longest way to go: one by the door may have gone in already, his button not yet put away)
    else if (!(await street(page).evaluateAll((bs) => { const b = bs.sort((p, q) => q.getBoundingClientRect().left - p.getBoundingClientRect().left).find((e) => { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * 0.6;
      return r.left >= 0 && r.right <= innerWidth && (document.elementFromPoint(x, y) as HTMLElement | null)?.closest('.cast-who') === e; }) as HTMLElement | undefined; b?.click(); return !!b; }))) { await page.waitForTimeout(250); continue; }
    await page.waitForTimeout(400); if (!(await busy(page))) continue;
    const q = await page.evaluate(() => (window as W).__cast!.last!.q); if (q >= 10000) { id = String(q); break; }
    await done(page); await page.waitForTimeout(4000);
  }
  expect(id, 'no guest in the street called on').not.toBeNull();
  // he is the cast's, asks the desk, and the scene ends with its caption; no reveal pinned by the click
  const out = await done(page); expect(['key', 'opened', 'full']).toContain(out);
  await expect(page.locator('#fleetright .cast-cap')).toBeVisible();
  for (const o of await objs(page)) expect(o.pinned, `${o.id} pinned by the click`).toBe(false);
});

test('a reveal open before a scene closes as it starts and stays closed after it, under the caption; the X-ray tags fit their words', async ({ page }) => {
  test.setTimeout(120000 * SLOW);
  await open(page);
  // every tag in the room, revealed: each line inside its tag, each tag inside the window and clear of the room's controls card
  await page.locator('#fleetright').getByRole('button', { name: 'Reveal all' }).evaluate((e: HTMLElement) => e.click());
  await expect.poll(async () => Math.min(...(await objs(page)).map((o) => o.e)), { timeout: 5000 }).toBeGreaterThan(0.6);
  await page.waitForTimeout(800);
  const tags = await page.locator('#fleetright .tag.on[data-active=true]').evaluateAll((ts) => ts.map((t) => { const r = t.getBoundingClientRect();
    const c = document.querySelector('#fleetright .fr-switches')!.getBoundingClientRect(), under = c.width > 0 && r.left < c.right && r.right > c.left && r.top < c.bottom && r.bottom > c.top;
    return { a: (t as HTMLElement).dataset.anchor, r: [r.left, r.right], vw: innerWidth, under, over: [...t.children].filter((k) => (k as HTMLElement).offsetWidth > 0 && ((k as HTMLElement).scrollWidth > (k as HTMLElement).clientWidth + 1 || k.getBoundingClientRect().width > t.getBoundingClientRect().width)).map((k) => k.textContent) }; }));
  expect(tags.length).toBeGreaterThan(0);
  for (const t of tags) { expect(t.over, `${t.a}: lines cut off`).toEqual([]); expect(t.under, `${t.a} under the controls card`).toBe(false); expect(t.r[0], `${t.a} off the left`).toBeGreaterThanOrEqual(0); expect(t.r[1], `${t.a} off the right`).toBeLessThanOrEqual(t.vw); }
  // Reveal all off, the reception alone pinned (as a click on it leaves it), then a traveller asks
  await page.locator('#fleetright').getByRole('button', { name: 'Cover all' }).evaluate((e: HTMLElement) => e.click());
  await page.evaluate(() => (window as W).__engine.toggle('reception'));
  await expect.poll(async () => (await objs(page)).find((o) => o.id === 'reception')!.e, { timeout: 5000 }).toBeGreaterThan(0.6);
  await ask(page, 1);
  for (const o of await objs(page)) expect(o.pinned, `${o.id} still pinned in the scene`).toBe(false);
  await expect.poll(async () => Math.max(...(await objs(page)).map((o) => o.e)), { timeout: 3000 }).toBeLessThan(0.05);
  await done(page); await expect(page.locator('#fleetright .cast-cap')).toBeVisible();
  await page.waitForTimeout(1500);
  expect(Math.max(...(await objs(page)).map((o) => o.e)), 'a reveal back under the caption').toBeLessThan(0.05);
  await expect(page.locator('#fleetright .tag.on[data-active=true]')).toHaveCount(0);
  await expect(page.locator('#fleetright').getByRole('button', { name: 'Reveal all' })).toBeVisible();
});
