import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { bharatterminal as bt } from '../content/bharatterminal';
import { createRing, project, type RingGeo } from '../lib/ring';

// The living rooms' cast (lib/cast), on BharatTerminal: the trading ring behind a low brass rail with wide openings, and every broker
// in it a visitor can call on. One is found (no words on screen: the lamp with a mouse; a warm rim and now and then a gesture where
// nothing hovers), takes an order on a sauda
// slip (a labelled form, by mouse, tap or keyboard; Esc or a tap outside closes it), acts it out with the matching hand signs, and
// the board shows the deal (feed live) or stays blank (feed cut); the caption names the order and never shows before the board does.
type Tile = { shown: string | null; guessed: boolean; job: unknown };
type W = Window & { __cast?: { run: { busy: boolean }; last: { b: number; row: number; side: number; q: number; from: number | null; price: number | null; key: string | null } | null };
  __btBoard?: { tiles: Tile[] }; __ring?: { people: { id: number; role: string; cue: number; act: { palm?: string; fingers?: number; raise?: number } | null }[] }; __capLog?: string[] };
const m = JSON.parse(readFileSync('public/scenes/bharatterminal/manifest.json', 'utf8'));
const brokers = (p: Page) => p.locator('#bharatterminal .cast-who');
const fmt = (v: number) => new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v);

async function open(page: Page, tier = 'high') {
  await page.goto(`/bharatterminal?tier=${tier}`);
  await page.waitForFunction(() => !!(window as W).__cast, null, { timeout: 30000 });
  await page.mouse.move(4, 300); await page.mouse.wheel(0, 1); // the first interaction starts the scene's GL
  await expect.poll(() => brokers(page).count(), { timeout: 15000 }).toBeGreaterThan(10);
  await expect.poll(async () => (await brokers(page).first().boundingBox())?.y ?? -1, { message: 'placed over their figures', timeout: 15000 }).toBeGreaterThan(0);
  home = await page.evaluate(() => scrollY);
}
/** The live ring is drawn (WebGL's own chunk is in): before that an order plays as three still pictures, and nobody wears a rim. */
const live = (page: Page) => page.waitForFunction(() => !!(window as W).__ring, null, { timeout: 30000 });
/** Back to the ring, as it stood when opened (after using the room's controls below it). */
let home = 0;
const toRing = async (page: Page) => { if (await page.evaluate(() => scrollY) === home) return; await page.evaluate((y) => scrollTo(0, y), home); await page.waitForTimeout(1200); };
const busy = (p: Page) => p.evaluate(() => !!(window as W).__cast?.run.busy);
/** The broker whose button is on top at its own middle (nothing over it), nearest the middle of the ring. */
async function clear(page: Page) {
  return page.evaluate(() => { const all = [...document.querySelectorAll<HTMLElement>('#bharatterminal .cast-who')].map((e) => ({ e, r: e.getBoundingClientRect() }))
    .filter(({ e, r }) => r.y > 60 && document.elementFromPoint(r.x + r.width / 2, r.y + r.height * 0.45) === e).sort((a, b) => Math.abs(a.r.x - innerWidth / 2) - Math.abs(b.r.x - innerWidth / 2));
    const { e, r } = all[0]; return { id: +e.dataset.id!, x: r.x + r.width / 2, y: r.y + r.height * 0.45 }; });
}
/** Opens the slip on a broker by a real click or tap at him (or by keyboard), fills it and gives the order. */
async function order(page: Page, o: { scrip: string; side: 'Buy' | 'Sell'; qty: string }, by: 'mouse' | 'keyboard' = 'mouse') {
  await toRing(page); const b = await clear(page);
  if (by === 'mouse') { if ((page.viewportSize()?.width ?? 1440) < 500) await page.touchscreen.tap(b.x, b.y); else await page.mouse.click(b.x, b.y); }
  else { await page.locator(`#bharatterminal .cast-who[data-id="${b.id}"]`).focus(); await page.keyboard.press('Enter'); }
  const slip = page.getByRole('dialog', { name: bt.cast.slip.title });
  await expect(slip).toBeVisible();
  await slip.getByLabel(bt.cast.slip.scrip).selectOption({ label: o.scrip });
  await slip.getByRole('radio', { name: o.side }).check({ force: true }); await slip.getByRole('radio', { name: o.qty, exact: true }).check({ force: true });
  if (by === 'keyboard') { await slip.getByRole('button', { name: bt.cast.slip.give }).focus(); await page.keyboard.press('Enter'); } else await slip.getByRole('button', { name: bt.cast.slip.give }).click();
  await expect(slip).toHaveCount(0);
  return b.id;
}
/** Records, every frame, any caption shown while the board's row does not show what it says. */
async function watchCaption(page: Page) {
  await page.evaluate(() => { const w = window as W; w.__capLog = [];
    const f = () => { const cap = document.querySelector('#bharatterminal .cast-cap'), l = w.__cast?.last, B = w.__btBoard; if (cap && l && B) {
      const t = B.tiles[l.row * 4 + 1], ok = l.key === 'feed' || l.key === 'sheet' || l.key === 'sheet-cut' ? l.price !== null && t.shown === new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(l.price) && !t.job
        : l.key === 'blank' || l.key === 'refused' ? t.shown === null : l.key === 'guess' ? t.guessed : true;
      if (!ok) w.__capLog!.push(`${l.key}: row shows ${t.shown} (job ${!!t.job})`); }
      requestAnimationFrame(f); }; requestAnimationFrame(f); });
}

test('the ring: a low brass rail (knee high) with two or three wide openings; some brokers stand outside it or in an opening', () => {
  for (const v of ['desktop', 'phone']) {
    const A = m.variants[v].anchors, geo = A.ring as RingGeo;
    expect(geo.rail / geo.hm, `${v}: knee high to the brokers`).toBeLessThan(0.36);
    expect(geo.rail / geo.hm).toBeGreaterThan(0.2);
    expect(geo.gaps.length).toBeGreaterThanOrEqual(2); expect(geo.gaps.length).toBeLessThanOrEqual(3);
    for (const g of geo.gaps) expect(Math.abs(g[2] - g[1]), `${v}: a wide opening`).toBeGreaterThanOrEqual(1);
    const r = createRing(geo, { brokers: A.brokers }); for (let i = 0; i < 12 * 30; i++) r.step(1 / 30);
    const out = r.people.filter((p) => p.role === 'broker' && (p.z < geo.z0 + 0.15 || p.x < geo.x0 + 0.15 || p.x > geo.x1 - 0.15));
    expect(out.length, `${v}: the crowd spills past the rail line`).toBeGreaterThanOrEqual(2);
    // every broker as painted (the Still tier's buttons) stands where the live crowd starts
    const brk = r.people.filter((p) => p.role === 'broker');
    expect(A.cast.length).toBe(brk.length);
    for (const [id, x, y] of A.cast as number[][]) { const p = r.people[id], [fx, fy] = project(geo.cam, p.x, 0, p.z); expect(p.role).toBe('broker'); expect(Math.hypot(fx - x, fy - y), `${v}: broker ${id}`).toBeLessThan(1); }
  }
});

test('any broker: every one is a button over his figure, one keyboard stop for them all (arrows move along), the lamp lights the one under it; no hint in words', async ({ page }) => {
  test.setTimeout(60000);
  await open(page);
  const n = await brokers(page).count(), v = (page.viewportSize()?.width ?? 1440) < 500 ? 'phone' : 'desktop';
  expect(n).toBe(m.variants[v].anchors.cast.length);
  await expect(page.locator('#bharatterminal .cast-who[tabindex="0"]')).toHaveCount(1);
  await expect(page.getByRole('group', { name: bt.cast.group })).toBeAttached();
  // no hint in words: nothing lettered over the ring, and each name is just its label
  await expect(page.locator('#bharatterminal .cast-hint')).toHaveCount(0);
  expect((await page.locator('#bharatterminal .cast').evaluate((e) => { const c = e.cloneNode(true) as HTMLElement; c.querySelectorAll('.sr').forEach((n) => n.remove()); return c.textContent ?? ''; })).trim()).toBe(''); // (the screen-reader hint, J01, is not on screen)
  const first = page.locator('#bharatterminal .cast-who[tabindex="0"]'); await expect(first).toHaveAttribute('aria-label', /^[^()]+$/);
  // arrows move along the crowd, the focused one lit
  await first.focus(); const id0 = +(await first.getAttribute('data-id'))!;
  await page.keyboard.press('ArrowRight'); const id1 = await page.evaluate(() => +(document.activeElement as HTMLElement).dataset.id!);
  expect(id1).not.toBe(id0); await expect(page.locator(`#bharatterminal .cast-who[data-id="${id1}"]`)).toHaveAttribute('tabindex', '0');
  await expect.poll(() => page.evaluate((i) => (window as W).__ring?.people[i].cue, id1)).toBe(1);
  await page.keyboard.press('ArrowLeft'); expect(await page.evaluate(() => +(document.activeElement as HTMLElement).dataset.id!)).toBe(id0);
  // the lamp: the broker under the cursor is lit
  // (the brokers move about: each look aims the mouse at where he stands now)
  if (v === 'desktop') { const b = await clear(page), me = page.locator(`#bharatterminal .cast-who[data-id="${b.id}"]`); await page.mouse.move(b.x, b.y);
    await expect.poll(async () => { const q = await me.boundingBox(); if (q) await page.mouse.move(q.x + q.width / 2, q.y + q.height * 0.4, { steps: 2 });
      return page.evaluate((i) => (window as W).__ring!.people.filter((p) => p.cue).map((p) => p.id).includes(i), b.id); }, { timeout: 10000 }).toBe(true); }
});

test('the cue where nothing hovers: on touch or the keyboard every broker wears a warm rim, and every 8-12 s one (never two at once) gestures; with a mouse, only the lamp', async ({ page }) => {
  test.setTimeout(90000);
  await open(page);
  await live(page);
  const cue = () => page.evaluate(() => document.querySelector('#bharatterminal .cast')?.getAttribute('data-cue'));
  const rims = () => page.evaluate(() => (window as unknown as { __ring: { people: { role: string; beck?: { rim?: number } | null }[] } }).__ring.people.filter((p) => p.role === 'broker' && p.beck?.rim).length);
  const phone = (page.viewportSize()?.width ?? 1440) < 500;
  if (!phone) { await page.mouse.move(300, 400); await page.mouse.move(340, 420); await expect.poll(cue).toBe(''); expect(await rims(), 'only the first action (J01) keeps his warmer rim').toBeLessThanOrEqual(1);
    await page.locator('#bharatterminal .cast-who[tabindex="0"]').focus(); await page.keyboard.press('ArrowRight'); }
  await expect.poll(cue).toBe('rim'); await expect.poll(rims).toBeGreaterThan(10);
  // the gestures: one at a time, a new one every 8-12 s, never the same broker twice running, of the three kinds
  // (each as the page started it: id, kind, its start time in s)
  const seen: { at: number; v: string }[] = []; const t0 = Date.now();
  while (Date.now() - t0 < 27000) { const v = await page.evaluate(() => document.querySelector('#bharatterminal .cast')?.getAttribute('data-beck') ?? '');
    if (v && v !== seen.at(-1)?.v) seen.push({ at: +v.split(':')[2], v }); await page.waitForTimeout(200); }
  expect(seen.length).toBeGreaterThanOrEqual(2);
  for (let i = 1; i < seen.length; i++) { const gap = seen[i].at - seen[i - 1].at; expect(gap).toBeGreaterThan(7.9); expect(gap).toBeLessThan(12.6);
    expect(seen[i].v.split(':')[0]).not.toBe(seen[i - 1].v.split(':')[0]); }
  for (const { v } of seen) expect(['glance', 'nod', 'hand']).toContain(v.split(':')[1]);
});

test('the sauda slip: a labelled form with big targets; Esc and a tap outside close it; focus comes back to the broker', async ({ page }) => {
  test.setTimeout(60000);
  await open(page);
  const b = await clear(page), btn = page.locator(`#bharatterminal .cast-who[data-id="${b.id}"]`);
  await btn.focus(); await page.keyboard.press('Enter');
  const slip = page.getByRole('dialog', { name: bt.cast.slip.title }); await expect(slip).toBeVisible(); await expect(btn).toHaveAttribute('aria-expanded', 'true');
  const scrip = slip.getByLabel(bt.cast.slip.scrip); await expect(scrip).toBeFocused();
  expect(await scrip.locator('option').allTextContents()).toEqual(['TISCO', 'BOM. DYEING', 'A.C.C.', 'TATA POWER', 'BOM. BURMAH', 'MAHINDRA']);
  await expect(slip.getByRole('group', { name: bt.cast.slip.side }).getByRole('radio')).toHaveCount(2);
  await expect(slip.getByRole('group', { name: bt.cast.slip.qty }).getByRole('radio')).toHaveCount(4);
  for (const q of ['50', '100', '500', '1,000']) await expect(slip.getByRole('radio', { name: q, exact: true })).toHaveCount(1);
  await expect(slip).toContainText(bt.cast.slip.note);
  // every target at least 44 px, and the slip inside the window
  await slip.evaluate((e) => Promise.all(e.getAnimations({ subtree: true }).map((a) => a.finished.catch(() => {})))); // (measured once it has opened, not while it grows)
  const boxes = await slip.locator('select, .cast-opt, button').evaluateAll((es) => es.map((e) => e.getBoundingClientRect()).map((r) => [r.width, r.height]));
  for (const [w, h] of boxes) { expect(w).toBeGreaterThanOrEqual(44); expect(h).toBeGreaterThanOrEqual(43.5); }
  const sb = (await slip.boundingBox())!, vp = page.viewportSize()!; expect(sb.x).toBeGreaterThanOrEqual(0); expect(sb.x + sb.width).toBeLessThanOrEqual(vp.width); expect(sb.y + sb.height).toBeLessThanOrEqual(vp.height);
  // keyboard: across the choices
  await page.keyboard.press('Tab'); await expect(slip.getByRole('radio', { name: bt.cast.slip.buy })).toBeFocused();
  await page.keyboard.press('ArrowRight'); await expect(slip.getByRole('radio', { name: bt.cast.slip.sell })).toBeChecked();
  await page.keyboard.press('Escape'); await expect(slip).toHaveCount(0); await expect(btn).toBeFocused();
  expect(await busy(page)).toBe(false);
  // a tap outside closes it
  await btn.focus(); await page.keyboard.press('Enter'); await expect(slip).toBeVisible();
  if (vp.width < 500) await page.touchscreen.tap(vp.width - 10, vp.height - 30); else await page.mouse.click(vp.width - 30, vp.height - 30);
  await expect(slip).toHaveCount(0);
});

// J00 (jury 2026-12-16): focus walked out of the open slip into the page, and Esc pressed there left it open
test('J00: the slip is a modal: Tab and Shift+Tab stay inside, Esc closes it from anywhere, focus returns to the broker', async ({ page }) => {
  test.setTimeout(60000);
  await open(page);
  const b = await clear(page), btn = page.locator(`#bharatterminal .cast-who[data-id="${b.id}"]`);
  await btn.focus(); await page.keyboard.press('Enter');
  const slip = page.getByRole('dialog', { name: bt.cast.slip.title }); await expect(slip).toBeVisible();
  await expect(slip).toHaveAttribute('aria-modal', 'true');
  const inside = () => page.evaluate(() => !!document.activeElement?.closest('.cast-slip'));
  for (let i = 0; i < 12; i++) { await page.keyboard.press('Tab'); expect(await inside(), `Tab ${i + 1} stays in the slip`).toBe(true); }
  for (let i = 0; i < 12; i++) { await page.keyboard.press('Shift+Tab'); expect(await inside(), `Shift+Tab ${i + 1} stays in the slip`).toBe(true); }
  // focus put outside by a script (as a screen reader's cursor might) comes back in; Esc from there closes the slip
  await page.evaluate(() => (document.querySelector('#bharatterminal a, a[href]') as HTMLElement | null)?.focus());
  expect(await inside()).toBe(true);
  await page.evaluate(() => (document.activeElement as HTMLElement).blur());
  await page.keyboard.press('Escape'); await expect(slip).toHaveCount(0); await expect(btn).toBeFocused();
  expect(await busy(page)).toBe(false);
});

test('the order played: matching hand signs, the deal on the board (a buy up, a sell down, by a step that grows with quantity); the caption names it and never shows before the board does', async ({ page }) => {
  test.setTimeout(process.env.CI ? 240000 : 120000); // (two whole orders, each up to 24 s for the board clerk: CI's software GL is slow)
  await open(page); await live(page); await watchCaption(page);
  // a sell of 500 A.C.C. (off the exchange's sheet), by mouse or tap
  const was = await page.evaluate(() => (window as W).__btBoard!.tiles[2 * 4 + 1].shown);
  // every hand sign as it is made, recorded in the page each frame (the signal lasts under a second: a slow machine's polls can miss it)
  await page.evaluate(() => { const w = window as W & { __signs?: Record<number, string> }, signs: Record<number, string> = (w.__signs = {});
    const look = () => { w.__ring?.people.forEach((p, i) => { const a = p.act; if (a && (a.raise ?? 0) > 0.5 && !signs[i]) signs[i] = `${a.palm} ${a.fingers}`; }); requestAnimationFrame(look); }; look(); });
  const id = await order(page, { scrip: 'A.C.C.', side: 'Sell', qty: '500' });
  await expect.poll(() => busy(page)).toBe(true);
  await expect.poll(() => page.evaluate((i) => (window as W & { __signs?: Record<number, string> }).__signs![i] ?? null, id), { timeout: 15000 }).toBe('out 3');
  // presses during the scene are ignored
  await brokers(page).nth(0).dispatchEvent('click'); await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect.poll(() => busy(page), { timeout: 60000 }).toBe(false);
  const cap = page.locator('#bharatterminal .cast-cap');
  await expect(cap).toContainText('Your sell of 500 A.C.C.'); await expect(cap).toContainText('so the board moved');
  await expect(cap.getByRole('link', { name: bt.cast.link.text })).toHaveAttribute('href', bt.cast.link.href);
  // (the deal trades away from the price chalked up when it is struck: a routine trade may have moved it since the slip was read)
  const deal = async () => page.evaluate(() => (window as W).__cast!.last!);
  let l = await deal(); expect(l.price! - l.from!).toBeCloseTo(-0.75); expect(Math.abs(l.from! - +was!.replace(/,/g, ''))).toBeLessThan(5);
  expect(await page.evaluate(() => (window as W).__btBoard!.tiles[2 * 4 + 1].shown)).toBe(fmt(l.price!));
  // replayed, by keyboard: a buy of 50 TISCO (off the feed), a quarter up
  const t0 = await page.evaluate(() => (window as W).__btBoard!.tiles[1].shown);
  await order(page, { scrip: 'TISCO', side: 'Buy', qty: '50' }, 'keyboard');
  await expect.poll(() => busy(page)).toBe(true); await expect.poll(() => busy(page), { timeout: 60000 }).toBe(false);
  await expect(cap).toContainText('Your buy of 50 TISCO came through the feed');
  l = await deal(); expect(l.price! - l.from!).toBeCloseTo(0.25); expect(Math.abs(l.from! - +t0!.replace(/,/g, ''))).toBeLessThan(5);
  expect(await page.evaluate(() => (window as W).__btBoard!.tiles[1].shown)).toBe(fmt(l.price!));
  expect(await page.evaluate(() => (window as W).__capLog)).toEqual([]);
});

test('the feed cut: the deal is struck, and TISCO\'s row stays blank; the caption says so only once the row is blank', async ({ page }) => {
  test.setTimeout(120000);
  await open(page); await live(page); await watchCaption(page);
  await page.getByRole('button', { name: bt.controls.cut }).click();
  await expect.poll(() => page.evaluate(() => (window as W).__btBoard!.tiles[1].shown), { timeout: 40000 }).toBeNull();
  await order(page, { scrip: 'TISCO', side: 'Buy', qty: '1,000' });
  await expect.poll(() => busy(page)).toBe(true); await expect.poll(() => busy(page), { timeout: 60000 }).toBe(false);
  await expect(page.locator('#bharatterminal .cast-cap')).toContainText('Your buy of 1,000 TISCO was struck, but the feed is cut');
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => (window as W).__btBoard!.tiles[1].shown)).toBeNull();
  expect(await page.evaluate(() => (window as W).__capLog)).toEqual([]);
});

for (const mode of ['reduced', 'still'] as const) test(`${mode === 'reduced' ? 'reduced motion' : 'the Still tier'}: an order plays as three still frames, then the caption`, async ({ browser }) => {
  test.setTimeout(90000);
  const ctx = await browser.newContext({ reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference' }); // (the project's own device and viewport)
  const page = await ctx.newPage();
  // each frame as it shows (recorded in the page: on a slow machine the first can be gone before the test looks)
  await page.addInitScript(() => { const seen: string[] = ((window as unknown as { __frames: string[] }).__frames = []);
    const mo = new MutationObserver(() => { const m = document.querySelector('#bharatterminal .cast-still')?.textContent?.match(/(\d) \/ 3/); if (m && seen.at(-1) !== m[1]) seen.push(m[1]); });
    addEventListener('DOMContentLoaded', () => mo.observe(document.body, { childList: true, subtree: true, characterData: true })); });
  await open(page, mode === 'still' ? 'lite' : 'high');
  await order(page, { scrip: 'MAHINDRA', side: 'Buy', qty: '100' }, 'keyboard');
  const card = page.locator('#bharatterminal .cast-still');
  await expect.poll(() => page.evaluate(() => (window as unknown as { __frames: string[] }).__frames.join(' ')), { timeout: 15000 }).toBe('1 2 3');
  await expect(page.locator('#bharatterminal .cast-cap')).toContainText('Your buy of 100 MAHINDRA', { timeout: 20000 });
  await expect(card).toHaveCount(0);
  await ctx.close();
});
