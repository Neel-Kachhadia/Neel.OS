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
  await expect.poll(async () => { const c = await cam(); peak = Math.max(peak, c.z); return c.shot; }, { timeout: 15000 }).toBeGreaterThan(0.9);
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

test('no controls card over the scene: the crowd, a wrong plan and floor 3 are set from the case file below, and the room follows', async ({ page }) => {
  test.setTimeout(90000 * SLOW);
  await open(page);
  // (the card on its signpost by the shops is gone: Neel's review, 2026-12-14)
  await expect(page.locator('#fleetright .switches')).toHaveCount(0);
  await expect(page.locator('[data-stage="fleetright"]').getByRole('slider')).toHaveCount(0);
  const file = page.locator('#fleetright');
  const crowd = file.getByRole('slider', { name: fr.controls.crowd, exact: true }); await crowd.focus(); await page.keyboard.press('ArrowRight'); await expect(crowd).toHaveValue('46');
  await file.getByRole('button', { name: fr.controls.floor }).click(); await expect(page.locator('#fleetright .states')).toContainText('closed');
  const spoil = file.getByRole('button', { name: fr.controls.spoil }); await spoil.click(); await expect(spoil).toHaveAttribute('aria-disabled', 'true');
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
  // a guest is in the street only a few seconds, and a slow machine's round trips are slower: once one is on screen the street's
  // clock is held (the sim stops advancing; the people stay drawn where they stand), and let go once he has been pressed
  const hold = (on: boolean) => page.evaluate((on) => { const s = (window as unknown as { __frSim: { advance: (t: number) => void; __adv?: (t: number) => void } }).__frSim;
    if (on) { s.__adv ??= s.advance; s.advance = () => {}; } else if (s.__adv) s.advance = s.__adv; }, on);
  // one inside the window, clear of the controls card, and in front at his own point (not behind another traveller)
  const pick = () => street(page).evaluateAll((bs) => bs.map((b) => ({ id: b.dataset.id!, r: b.getBoundingClientRect() })).filter(({ id, r }) => {
    const x = r.left + r.width / 2, y = r.top + r.height * 0.6;
    return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight
      && (document.elementFromPoint(x, y) as HTMLElement | null)?.closest('.cast-who')?.getAttribute('data-id') === id; })
    .map(({ id, r }) => ({ id, x: r.left + r.width / 2, y: r.top + r.height * 0.6, w: r.width, h: r.height, label: document.querySelector(`#fleetright .cast-who[data-id="${id}"]`)!.getAttribute('aria-label') }))[0] ?? null);
  let g: Awaited<ReturnType<typeof pick>> | null = null;
  for (let tries = 0; tries < 40 && !g; tries++) { await expect.poll(async () => (await street(page).count()) > 0, { timeout: 15000 * SLOW }).toBe(true);
    await hold(true); await page.waitForTimeout(300); g = await pick(); if (!g) { await hold(false); await page.waitForTimeout(400); } }
  expect(g, 'no guest in the street to call on').not.toBeNull();
  expect(g!.label).toMatch(/^The traveller in the (kurta|shirt|sari|jacket), (walking up the street|waiting at the door): ask the desk for a room$/);
  expect(g!.w).toBeGreaterThanOrEqual(44); expect(g!.h).toBeGreaterThanOrEqual(44);
  // a person before the object behind him: in every frame with someone under the lamp (two frames running), the lamp asks no reveal
  await page.evaluate(() => { const w = window as unknown as { __watch: { under: number; bad: string[]; on: boolean } }, eng = (window as W).__engine, st = eng.stages.find((x: any) => x.scene === 'fleetright');
    const m: { under: number; bad: string[]; on: boolean } = (w.__watch = { under: 0, bad: [], on: true }); let was = false;
    const f = () => { if (!m.on) return; const l = eng.lamp, now = !!(l.on && (document.elementFromPoint(l.x, l.y) as Element | null)?.closest('.cast-who'));
      if (now && was) { m.under++; st.objs.forEach((o: any) => { if (o.e.target > 0) m.bad.push(o.id); }); }
      was = now; requestAnimationFrame(f); }; f(); });
  await page.mouse.move(g!.x, g!.y); await page.waitForTimeout(1200);
  const watch = await page.evaluate(() => { const m = (window as unknown as { __watch: { under: number; bad: string[]; on: boolean } }).__watch; m.on = false; return m; });
  expect(watch.under, 'no frame with the guest under the lamp').toBeGreaterThan(0);
  expect(watch.bad, 'a reveal asked for with a person under the lamp').toEqual([]);
  for (const o of await objs(page)) expect(o.e, `${o.id} X-rayed under a traveller`).toBeLessThan(0.05);
  // pressed with the mouse: he is the cast's, asks the desk, and the scene ends with its caption; no reveal pinned by the click
  await page.mouse.click(g!.x, g!.y); await hold(false);
  await expect.poll(() => busy(page)).toBe(true);
  expect(await page.evaluate(() => (window as W).__cast!.last!.q)).toBe(+g!.id);
  const out = await done(page); expect(['key', 'opened', 'full']).toContain(out);
  await expect(page.locator('#fleetright .cast-cap')).toBeVisible();
  for (const o of await objs(page)) expect(o.pinned, `${o.id} pinned by the click`).toBe(false);
});

test('a reveal open before a scene closes as it starts and stays closed after it, under the caption; the X-ray tags fit their words', async ({ page }) => {
  test.setTimeout(120000 * SLOW);
  await open(page);
  // every tag in the room, revealed: each line inside its tag, each tag inside the window
  await page.locator('#fleetright').getByRole('button', { name: 'Reveal all' }).evaluate((e: HTMLElement) => e.click());
  await expect.poll(async () => Math.min(...(await objs(page)).map((o) => o.e)), { timeout: 5000 }).toBeGreaterThan(0.6);
  await page.waitForTimeout(800);
  const tags = await page.locator('#fleetright .tag.on[data-active=true]').evaluateAll((ts) => ts.map((t) => { const r = t.getBoundingClientRect();
    return { a: (t as HTMLElement).dataset.anchor, r: [r.left, r.right], vw: innerWidth, over: [...t.children].filter((k) => (k as HTMLElement).offsetWidth > 0 && ((k as HTMLElement).scrollWidth > (k as HTMLElement).clientWidth + 1 || k.getBoundingClientRect().width > t.getBoundingClientRect().width)).map((k) => k.textContent) }; }));
  expect(tags.length).toBeGreaterThan(0);
  for (const t of tags) { expect(t.over, `${t.a}: lines cut off`).toEqual([]); expect(t.r[0], `${t.a} off the left`).toBeGreaterThanOrEqual(0); expect(t.r[1], `${t.a} off the right`).toBeLessThanOrEqual(t.vw); }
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

// Neel's review (2026-12-14): a moving person is hard to catch. The pointer (not a touch) or the keyboard's focus resting on a walker
// stops him where he is, in his idle pose (a glance up, a hitch of his bag); he walks on when it leaves. His button is wider while he
// walks. (lib/cast: every room's walkers.)
test('a guest walking up the street stops for the pointer resting on him, and walks on when it leaves; his button is wider while he walks', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile-390', 'a mouse resting on him: the desktop');
  test.setTimeout(120000 * SLOW);
  await open(page);
  type S = { set: (o: { load: number }) => void; advance: (t: number) => void; __adv?: (t: number) => void; pause: (id: number | null) => void; view: () => { walking: { id: number; p: number }[] } };
  await page.evaluate(() => { const w = window as unknown as { __frSim: S; __calls: (number | null)[] }; w.__frSim.set({ load: 1 }); w.__calls = [];
    const was = w.__frSim.pause; w.__frSim.pause = (id) => { w.__calls.push(id); was(id); }; });
  // the street's clock held while the pointer is put on him (a slow machine draws a walker a stride on each frame), then let go
  const hold = (on: boolean) => page.evaluate((on) => { const s = (window as unknown as { __frSim: S }).__frSim; if (on) { s.__adv ??= s.advance; s.advance = () => {}; } else if (s.__adv) s.advance = s.__adv; }, on);
  const p = (gid: number) => page.evaluate((gid) => (window as unknown as { __frSim: S }).__frSim.view().walking.find((g) => g.id === gid)?.p ?? -1, gid);
  let g: { id: string; x: number; y: number; w: number; h: number } | null = null;
  for (let tries = 0; tries < 20 && !g; tries++) {
    await page.waitForTimeout(800); await hold(true); await page.waitForTimeout(300);
    // one well up the street, in the window, nobody over him
    g = await page.locator('#fleetright .cast-who[data-role="street"][aria-label*="walking"]').evaluateAll((bs) => bs.map((b) => ({ id: b.dataset.id!, r: b.getBoundingClientRect() }))
      .filter(({ id, r }) => r.width > 0 && r.left > 20 && r.right < innerWidth - 20 && r.top > 0 && r.bottom < innerHeight && (document.elementFromPoint(r.left + r.width / 2, r.top + r.height * 0.6) as HTMLElement | null)?.closest('.cast-who')?.getAttribute('data-id') === id)
      .sort((a, b) => b.r.left - a.r.left).map(({ id, r }) => ({ id, x: r.left + r.width / 2, y: r.top + r.height * 0.6, w: r.width, h: r.height }))[0] ?? null);
    if (!g) await hold(false);
  }
  expect(g, 'a guest walking up the street').not.toBeNull();
  expect(g!.w, 'a walker\'s button is wider than a standing man\'s').toBeGreaterThanOrEqual(Math.max(44, g!.h * 0.65));
  const gid = +g!.id - 10000;
  await page.mouse.move(g!.x - 3, g!.y); await page.mouse.move(g!.x, g!.y); await page.waitForTimeout(500);
  expect(await page.evaluate(() => (window as unknown as { __calls: (number | null)[] }).__calls.at(-1)), 'stopped under the pointer').toBe(gid);
  // the clock running again: he stays where he stopped while the pointer rests on him
  await hold(false); const p0 = await p(gid); await page.waitForTimeout(1500);
  expect(await p(gid), 'still where he stopped').toBeCloseTo(p0, 3);
  // the pointer away: he walks on
  await page.mouse.move(4, 300);
  await expect.poll(() => p(gid), { timeout: 8000 * SLOW }).not.toBeCloseTo(p0, 3);
});

test('a tap does not stop a walker (a tap is instant): he is pressed at once; keyboard focus stops one', async ({ page }, info) => {
  test.setTimeout(90000 * SLOW);
  await open(page);
  type S = { set: (o: { load: number }) => void; advance: (t: number) => void; __adv?: (t: number) => void; pause: (id: number | null) => void };
  await page.evaluate(() => { const w = window as unknown as { __frSim: S; __calls: (number | null)[] }; w.__frSim.set({ load: 1 }); w.__calls = [];
    const was = w.__frSim.pause; w.__frSim.pause = (id) => { w.__calls.push(id); was(id); }; });
  const hold = (on: boolean) => page.evaluate((on) => { const s = (window as unknown as { __frSim: S }).__frSim; if (on) { s.__adv ??= s.advance; s.advance = () => {}; } else if (s.__adv) s.advance = s.__adv; }, on);
  const calls = () => page.evaluate(() => (window as unknown as { __calls: (number | null)[] }).__calls.filter((x) => x !== null));
  let g: { id: string; x: number; y: number } | null = null;
  for (let tries = 0; tries < 20 && !g; tries++) {
    await page.waitForTimeout(800); await hold(true); await page.waitForTimeout(300);
    g = await page.locator('#fleetright .cast-who[data-role="street"][aria-label*="walking"]').evaluateAll((bs) => bs.map((b) => ({ id: b.dataset.id!, r: b.getBoundingClientRect() }))
      .filter(({ id, r }) => r.width > 0 && r.left > 4 && r.right < innerWidth - 4 && r.top > 0 && r.bottom < innerHeight && (document.elementFromPoint(r.left + r.width / 2, r.top + r.height * 0.6) as HTMLElement | null)?.closest('.cast-who')?.getAttribute('data-id') === id)
      .map(({ id, r }) => ({ id, x: r.left + r.width / 2, y: r.top + r.height * 0.6 }))[0] ?? null);
    if (!g) await hold(false);
  }
  expect(g, 'a guest walking up the street').not.toBeNull();
  if (info.project.name === 'mobile-390') {
    // a tap: no stop, he is pressed and his scene plays
    await page.touchscreen.tap(g!.x, g!.y); await hold(false);
    await expect.poll(() => busy(page)).toBe(true);
    expect(await calls(), 'a tap stopped him first').toEqual([]);
  } else {
    // keyboard focus on him: he stops
    await page.locator(`#fleetright .cast-who[data-id="${g!.id}"]`).focus(); await page.waitForTimeout(400);
    expect((await calls()).at(-1), 'stopped by focus').toBe(+g!.id - 10000);
    await page.locator(`#fleetright .cast-who[data-id="${g!.id}"]`).blur(); await hold(false);
  }
});
