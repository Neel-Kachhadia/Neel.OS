import { test, expect, type Page } from '@playwright/test';
import { ARRIVE, IRIS, RIDE } from '../lib/pace';
import { toCase } from './menu';
// the ride and the arrival drawn exactly where the scroll puts them (no glide): these tests read a frame right after a jump (motion.spec covers the glide)
test.beforeEach(async ({ page }) => { await page.addInitScript(() => { (window as any).__streetSnap = true; }); });

// The tram between cases: the ride to the case's building (title card on its signboard; it ends RIDE screens after the stop pins),
// the arrival (ARRIVE screens: the tram stops, the Investigator walks to the door), then the iris on its door (IRIS screens); the street and the opening together take less than one.
// The Cases menu, hash links and section URLs land in the opened room, never on the ride or the arrival.
const iris = (p: Page, id: string) => p.evaluate((id) => parseFloat(getComputedStyle(document.getElementById(id)!).getPropertyValue('--iris')), id);
/** the scroll at which the arrival has come to `a`, and the one at which the door is open by `o` */
const K = (a: number) => RIDE + ARRIVE * a, O = (o: number) => RIDE + ARRIVE + IRIS * o;
const at = (p: Page, id: string, k: number) => p.evaluate(([id, k]) => scrollTo(0, document.getElementById(id as string)!.offsetTop + innerHeight * (k as number)), [id, k] as const);

// A room's ready state after a jump: the page at its URL, the room live (its code hydrated), its iris open. Read defensively: a jump
// from /kavachpay through the Cases menu is a navigation, and a read during it finds no page to read (polled again).
const ready = (p: Page, id: string) => expect.poll(() => p.evaluate((id) => { const el = document.getElementById(id), r = (window as any).__rooms;
  return !!el && !!r && id in r.live && parseFloat(getComputedStyle(el).getPropertyValue('--iris')) === 1; }, id).catch(() => false), { timeout: 15000 }).toBe(true);

test('direct jumps land in the opened room', async ({ page }) => {
  await page.goto('/#fleetright');
  await ready(page, 'fleetright');
  await page.goto('/kavachpay');
  await ready(page, 'kavachpay');
  // the Cases menu (from /kavachpay its /#neurofin link loads the page again)
  await toCase(page, 'neurofin');
  await page.waitForURL('**/#neurofin'); await page.waitForLoadState('load');
  await ready(page, 'neurofin');
  expect(await page.evaluate(() => (scrollY - document.getElementById('neurofin')!.offsetTop) / innerHeight)).toBeGreaterThan(O(1) - 0.01);
});

test('the ride: the sign on the building, the iris shut; then the door opens', async ({ page }) => {
  await page.goto('/?tier=mid');
  await at(page, 'inferscale', RIDE); // waits polled: a loaded machine can take more than a frame
  await expect.poll(() => iris(page, 'inferscale')).toBe(0);
  await expect(page.locator('#inferscale .iris canvas')).toHaveCount(1);
  const vw = page.viewportSize()!.width;
  await expect.poll(async () => { const b = await page.locator('#inferscale .tc-board').boundingBox(); return Math.abs(b!.x + b!.width / 2 - vw / 2); }).toBeLessThan(vw * 0.2); // nearly arrived
  await at(page, 'inferscale', O(0.5));
  await expect.poll(() => iris(page, 'inferscale')).toBeGreaterThan(0.3); expect(await iris(page, 'inferscale')).toBeLessThan(0.7);
  await at(page, 'inferscale', O(1) + 0.05);
  await expect.poll(() => iris(page, 'inferscale')).toBe(1);
});

test('Still: the building drawn once, then a cut', async ({ page }) => {
  await page.goto('/?tier=lite');
  for (const [k, want] of [[K(0.9), 0], [O(0.6), 1]] as const) { await at(page, 'artc', k); await expect.poll(() => iris(page, 'artc')).toBe(want); } // polled: a loaded machine can take more than a frame
});

// Never a blank or a half-made street: a fast scroll or a jump can reach any stop at any moment; its whole painting is there in the first
// picture (all six are painted ahead, and one that is not yet done is finished before it is shown: no sketch, no fade).
const look = (p: Page, id: string) => p.evaluate((id) => new Promise<{ colours: number; rows: number; ready: boolean[] }>((ok) => requestAnimationFrame(() => requestAnimationFrame(() => {
  const c = document.querySelector<HTMLCanvasElement>(`#${id} .iris canvas`), ready = [...((window as any).__engine?.painted?.values() ?? [])].map((P: any) => P.ready);
  if (!c || !c.width) return ok({ colours: 0, rows: 0, ready });
  const x = c.getContext('2d')!, d = x.getImageData(0, 0, c.width, c.height).data, seen = new Set<number>(); let rows = 0;
  for (let j = 1; j < 24; j++) { const y = Math.floor((c.height * j) / 24), row = new Set<number>();
    for (let i = 1; i < 40; i++) { const k = (y * c.width + Math.floor((c.width * i) / 40)) * 4, q = ((d[k] >> 4) << 8) | ((d[k + 1] >> 4) << 4) | (d[k + 2] >> 4); seen.add(q); row.add(q); }
    if (row.size >= 3) rows++; }
  ok({ colours: seen.size, rows, ready });
}))), id);

test('fast scroll and jumps: the first picture of a street is its whole painting', async ({ page }) => {
  await page.goto('/?tier=mid');
  // ready: the engine drawing, and the fonts in (a stop's street is painted once its signboard can be lettered in its own face)
  await page.waitForFunction(() => (window as any).__engine?.stages?.length > 0 && (window as any).__engine.frames.length > 2 && document.fonts.status === 'loaded');
  const street = page.waitForResponse((r) => /chunks.*\.js/.test(r.url())); await page.mouse.move(4, 4); await street; await page.waitForTimeout(400); // its code comes at the visitor's first move, before any scroll can reach a stop
  const whole = (id: string) => page.evaluate((id) => [...(window as any).__engine.painted.entries()].filter(([k]: [string]) => k.startsWith(id + '|')).map(([, P]: [string, any]) => P.ready), id);
  const first: Record<string, number> = {};
  for (const id of ['artc', 'fleetright', 'bharatterminal', 'neurofin']) {
    await at(page, id, 0.05); // straight from wherever we were, no approach
    const r = await look(page, id); first[id] = r.colours;
    expect(r.colours, `${id}: colours in the first frame`).toBeGreaterThanOrEqual(8);
    expect(r.rows, `${id}: rows with detail`).toBeGreaterThanOrEqual(3); // (a dawn sky is one flat colour: fewer rows change)
    expect(await whole(id), `${id}: painted when it is first seen`).toContain(true);
  }
  // the Cases menu lands in the room; scrolling back up from there shows the ride at once, never blank
  await toCase(page, 'kavachpay');
  await expect.poll(() => iris(page, 'kavachpay')).toBe(1);
  await at(page, 'kavachpay', RIDE);
  const r = await look(page, 'kavachpay');
  expect(r.colours).toBeGreaterThanOrEqual(8); expect(r.rows).toBeGreaterThanOrEqual(8); expect(await whole('kavachpay')).toContain(true);
  // and nothing is added to it afterwards
  await page.waitForTimeout(500); expect(Math.abs((await look(page, 'kavachpay')).colours - r.colours), 'colours that came later').toBeLessThanOrEqual(r.colours * 0.25);
});

// The arrival: scrubbed by scroll, so the same place shows the same frame on the way down and on the way back up.
const arrive = (p: Page, id: string) => p.evaluate((id) => parseFloat(getComputedStyle(document.getElementById(id)!).getPropertyValue('--arrive')), id);
// keep a frame of the stop's canvas under a name; diff = the share of pixels that differ between two kept frames
const keep = (p: Page, id: string, name: string) => p.evaluate(([id, name]) => new Promise<void>((ok) => requestAnimationFrame(() => requestAnimationFrame(() => {
  const c = document.querySelector<HTMLCanvasElement>(`#${id} .iris canvas`)!; ((window as any).__frames ??= {})[name] = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data; (window as any).__cw = c.width;
  const P = [...(window as any).__engine.painted.entries()].find(([k]: [string]) => k.startsWith(id + '|'))?.[1]; ((window as any).__inv ??= {})[name] = (P?.log ?? []).filter((e: any) => ['investigator', 'investigator-saloon', 'investigator-in'].includes(e.k)).map((e: any) => [...e.b, c.width / P.W]); ((window as any).__who ??= {})[name] = (P?.log ?? []).filter((e: any) => ['tram', 'bulkhead-door', 'investigator-saloon', 'investigator', 'investigator-in'].includes(e.k)).flatMap((e: any) => [e.k.length, ...e.b]); ok();
}))), [id, name] as const);
// (skip: leave out the Investigator's own box in either frame: on the way back he faces the way he walks, so he is drawn mirrored)
const diff = (p: Page, a: string, b: string, skip = false) => p.evaluate(([a, b, skip]) => { const w = window as any, A = w.__frames[a], B = w.__frames[b], cw = w.__cw;
  const boxes: number[][] = skip ? [...(w.__inv[a] ?? []), ...(w.__inv[b] ?? [])] : [];
  const out = (i: number) => { const px = (i / 4) % cw, py = Math.floor(i / 4 / cw); return boxes.some(([l, t, r, bt, d]) => px >= (l - 3) * d && px <= (r + 3) * d && py >= (t - 3) * d && py <= (bt + 3) * d); };
  let n = 0; for (let i = 0; i < A.length; i += 4) if ((A[i] !== B[i] || A[i + 1] !== B[i + 1] || A[i + 2] !== B[i + 2]) && !out(i)) n++; return n / (A.length / 4); }, [a, b, skip] as const);

// the scroll's glide ends after a number of drawn frames, many on a slow machine: keep a frame only once two in a row are the same picture
const settle = (p: Page, id: string) => expect.poll(async () => { await keep(p, id, 'a'); await keep(p, id, 'b'); return diff(p, 'a', 'b'); }, { message: 'the picture stands still', timeout: 15000 }).toBe(0);

test('the arrival runs by scroll and reverses on scroll up', async ({ page }) => {
  test.setTimeout(120000); // (a full picture at every mark, both ways: slow on CI's software GL)
  await page.addInitScript(() => { (window as any).__streetLog = true; });
  await page.goto('/?tier=mid');
  await page.evaluate(() => { (window as any).__streetT = 500; }); // (the clock of everybody who lives by it, standing and breathing, is held: equal places give equal frames)
  const id = 'fleetright';
  await at(page, id, -0.3); await at(page, id, 0.1);
  const ready = (id: string) => page.evaluate((id) => [...(window as any).__engine.painted.entries()].some(([k, P]: [string, any]) => k.startsWith(id + '|') && P.ready && performance.now() - P.readyAt > 500), id);
  await expect.poll(() => ready(id), { timeout: 20000 }).toBe(true);
  await at(page, id, K(0)); await expect.poll(() => arrive(page, id)).toBeLessThan(0.002);
  const marks = [0.3, 0.45, 0.6, 0.8] as const; // (of the arrival)
  for (const k of marks) { await at(page, id, K(k)); await expect.poll(() => arrive(page, id)).toBeCloseTo(k, 2); await settle(page, id); await keep(page, id, `down${k}`); }
  // moves: the arrival's moving parts from the draw log (the body settling, the Investigator) more than a pixel,
  // and the frame with them (on phones they are small: a share-of-pixels threshold cannot tell them from noise)
  const who = (n: string) => page.evaluate((n) => (window as any).__who[n] as number[], n), moved = (a: number[], b: number[]) => (a.length !== b.length ? Infinity : Math.max(0, ...a.map((v, i) => Math.abs(v - b[i]))));
  for (let i = 1; i < marks.length; i++) {
    const [a, b] = [`down${marks[i - 1]}`, `down${marks[i]}`];
    expect(moved(await who(a), await who(b)), `${marks[i - 1]} → ${marks[i]}: the arrival moves`).toBeGreaterThan(1);
    expect(await diff(page, a, b), `${marks[i - 1]} → ${marks[i]}: the frame changes`).toBeGreaterThan(0);
  }
  await at(page, id, K(0.97));
  // on the way up the same frame (a few scattered pixels of canvas resampling noise allowed: under 0.2%), everyone in the same place;
  // the Investigator walks back facing the way he goes, so his own box is left out of the pixel comparison
  for (const k of [...marks].reverse()) { await at(page, id, K(k)); await expect.poll(() => arrive(page, id)).toBeCloseTo(k, 2); await settle(page, id); await keep(page, id, `up${k}`); expect(await diff(page, `down${k}`, `up${k}`, true), `at ${k} on the way up (all but the Investigator, who now faces back)`).toBeLessThan(0.002); expect(moved(await who(`down${k}`), await who(`up${k}`)), `at ${k} on the way up: everything in the same place`).toBeLessThan(0.5); }
  expect(await iris(page, id)).toBe(0); // the iris waits for the arrival
  await at(page, id, O(0.5)); await expect.poll(() => iris(page, id)).toBeCloseTo(0.5, 2);
});

test('jumps skip the arrival: no frame of it is drawn', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('dsf-tier', 'mid')); // the menu's /#… links then stay in the page
  await page.goto('/');
  await page.evaluate(() => { (window as any).__seen = []; new MutationObserver(() => { for (const s of document.querySelectorAll<HTMLElement>('[data-iris]')) { const v = parseFloat(s.style.getPropertyValue('--arrive')); if (v > 0 && v < 1) (window as any).__seen.push(`${s.id} ${v}`); } }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['style'] }); });
  await toCase(page, 'kavachpay');
  await expect.poll(() => iris(page, 'kavachpay')).toBe(1);
  expect(await page.evaluate(() => (window as any).__seen.filter((s: string) => s.startsWith('kavachpay')))).toEqual([]);
  await page.goto('/#bharatterminal');
  await expect.poll(() => iris(page, 'bharatterminal')).toBe(1);
  expect(await page.evaluate(() => getComputedStyle(document.getElementById('bharatterminal')!).getPropertyValue('--arrive'))).toBe('');
});

test('reduced motion: one frame at the open door, then the crossfade', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' }), page = await ctx.newPage();
  await page.goto('/');
  for (const k of [K(0.1), K(0.5), K(0.9)]) { await at(page, 'kavachpay', k); await expect.poll(() => arrive(page, 'kavachpay')).toBe(1); expect(await iris(page, 'kavachpay')).toBe(0); }
  await expect.poll(() => page.evaluate(() => [...(window as any).__engine.painted.entries()].some(([k, P]: [string, any]) => k.startsWith('kavachpay|') && P.ready)), { timeout: 20000 }).toBe(true);
  await keep(page, 'kavachpay', 'rm1'); await at(page, 'kavachpay', K(0.4)); await keep(page, 'kavachpay', 'rm2');
  expect(await diff(page, 'rm1', 'rm2')).toBeLessThan(0.002); // the same still frame
  await at(page, 'kavachpay', O(0.5)); await expect.poll(() => iris(page, 'kavachpay')).toBeCloseTo(0.5, 2);
  await ctx.close();
});

// The ARTC slowdown at 390 (Performance phase): sub-pixel drift in the stop's height (844, 844.0001, 843.9999) as the page scrolled
// over the open room keyed a new street painting nearly every frame, and the two-entry cache thrashed. Each stop is painted once per
// size while it is near: a slow scroll through every stop prepares none twice; back at ARTC (re-prepared once, it had been left
// far behind), scrolling up and down in the open room prepares nothing more.
test('no stop prepared twice', async ({ page }) => {
  test.setTimeout(process.env.CI ? 900000 : 120000); // (about 400 scroll steps: 4-10 min on CI's software GL, by the runner)
  await page.goto('/?tier=mid');
  await page.waitForFunction(() => (window as any).__engine?.stages?.length > 0 && (window as any).__engine.frames.length > 2);
  const log = () => page.evaluate(() => (window as any).__engine.prepares.splice(0) as string[]), twice = (p: string[]) => p.filter((k, i) => p.indexOf(k) !== i);
  const end = await page.evaluate(() => document.documentElement.scrollHeight / innerHeight);
  for (let y = 0; y < end; y += 0.07) { await page.evaluate((y) => scrollTo(0, y * innerHeight), y); await page.waitForTimeout(30); }
  const down = await log();
  expect(down.length, 'every stop prepared').toBeGreaterThanOrEqual(6);
  expect(twice(down), 'stops prepared twice on the way down').toEqual([]);
  await at(page, 'artc', 1.6); await page.waitForTimeout(300);
  for (const k of [...Array(30)].map((_, i) => 1.7 + Math.abs(15 - i) * 0.05)) { await at(page, 'artc', k); await page.waitForTimeout(30); }
  expect((await log()).filter((k) => k.startsWith('artc|')).length, 'ARTC prepared while the page scrolls in it').toBeLessThanOrEqual(1);
});
