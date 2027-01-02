// A visit, scrolled the way people scroll: forwards and back at 300 to 8000 px a second with the wheel, the trackpad, a finger, Page Down, End, Home
// and the scroll bar, with sudden turns, also with the processor slowed down four times. In every picture that was drawn the stop is a whole
// painting, the room is the room, nobody jumps, and a finished room stands still long enough to be looked at.
import { test, expect, type Page } from '@playwright/test';

const ROOMS = ['artc', 'inferscale', 'fleetright', 'kavachpay', 'bharatterminal', 'neurofin'] as const, CI = process.env.CI ? 3 : 1;
const open = async (page: Page, slow = 1) => {
  await page.addInitScript(() => { (window as any).__streetLog = true; }); await page.goto('/?tier=mid'); await page.waitForFunction(() => (window as any).__engine?.stages?.length > 0);
  if (slow > 1) await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: slow });
  await page.mouse.move(6, 6); await page.evaluate(() => { dispatchEvent(new Event('touchstart')); dispatchEvent(new Event('touchend')); });
};
/** Notes, in every picture the page draws, what is on the screen: what is wrong with it, if anything, and which room stands open and still. */
const watch = (page: Page) => page.evaluate(() => {
  const w = window as any, E = w.__engine, bad: string[] = [], still: Record<string, number> = {}; let on = true, lastY = scrollY, lastT = performance.now(), long = 0; const was = new Map<string, number[]>();
  const look = (t: number) => { if (!on) return; const H = innerHeight, gap = t - lastT; long = Math.max(long, gap); lastT = t;
    for (const s of E.stages) { if (!s.whole) continue; const r = s.el.getBoundingClientRect(), sec = s.section.getBoundingClientRect(), cover = Math.min(r.bottom, H) - Math.max(r.top, 0); if (cover < 4) continue; const note = (q: string) => { if (bad.length < 40) bad.push(`${s.scene} at ${Math.round(scrollY)} (${(-sec.top / H).toFixed(2)} screens in): ${q}`); };
      if (s.iris < 1) { const P = [...E.painted.entries()].find(([k]: [string]) => k.startsWith(s.scene + '|'))?.[1] as any, c = s.el.querySelector('.street canvas'); if (!P?.ready) note('its street is not painted'); else if (c) { const all = (P.log ?? []).filter((e: any) => e.k === 'walker' || e.k === 'investigator' || e.k === 'investigator-in').map((e: any) => [(e.b[0] + e.b[2]) / 2, e.b[3], e.b[3] - e.b[1]]); // (the middle of each, his feet, his height)
        all.forEach((a: number[], i: number) => all.slice(i + 1).forEach((b: number[]) => { if (Math.abs(a[0] - b[0]) < a[2] * 0.22 && Math.abs(a[1] - b[1]) < a[2] * 0.05) note(`two people on one spot, at ${a[0].toFixed(0)} across`); }));
        for (const e of P.log ?? []) if (e.k.startsWith('feet:')) { const id = s.scene + e.k.slice(5), x = e.b[7], h = e.b[9], o = was.get(id); if (o && o[0] !== x && t - o[1] < 120 && Math.abs(x - o[0]) > h * 0.35 && Math.abs(x - o[0]) < innerWidth) note(`${e.k.slice(5)} jumped ${(Math.abs(x - o[0]) / h).toFixed(2)} of his height`); was.set(id, [x, t]); } } }
      else { const img = s.el.querySelector('.painting img') as HTMLImageElement; if (s.el.dataset.gl !== 'on' && !(img?.complete && img.naturalWidth)) note('its painting is not there'); if (Math.abs(r.top) < 1.5) still[s.scene] = (still[s.scene] ?? 0) + gap; }
    }
    void lastY; lastY = scrollY; requestAnimationFrame(look); };
  requestAnimationFrame(look); w.__seen = () => { on = false; return { bad, still, long }; };
});
const seen = (page: Page) => page.evaluate(() => (window as any).__seen() as { bad: string[]; still: Record<string, number>; long: number });
/** Scrolls at v px a second from where the page is to `to` (the browser's own scrolling, by the time that has passed, as a steady finger or trackpad does). */
const glide = (page: Page, to: number | 'end', v: number) => page.evaluate(({ to, v }) => new Promise<void>((ok) => { const from = scrollY, end = to === 'end' ? document.documentElement.scrollHeight - innerHeight : to, t0 = performance.now(), d = Math.sign(end - from); const f = () => { const y = from + d * v * (performance.now() - t0) / 1000, done = d * (end - y) <= 0; scrollTo({ top: done ? end : y, behavior: 'instant' }); if (done) ok(); else requestAnimationFrame(f); }; f(); }), { to, v });
const at = (page: Page, id: string, k = 0) => page.evaluate(({ id, k }) => document.getElementById(id)!.getBoundingClientRect().top + scrollY + k * innerHeight, { id, k });

test('the finished room stands still for a screen and a half at least; the street and the opening take one at most', async ({ page }) => {
  for (const [w, h] of page.viewportSize()!.width < 500 ? [[390, 844], [360, 740]] : [[1440, 900], [1280, 720], [1920, 1080]]) {
    await page.setViewportSize({ width: w, height: h }); await open(page);
    for (const id of ROOMS) { const r = await page.evaluate((id) => { const E = (window as any).__engine, s = E.stages.find((q: any) => q.scene === id), hold = s.el.parentElement!.getBoundingClientRect().height, stage = s.el.getBoundingClientRect().height; return { stands: hold - stage, H: innerHeight }; }, id);
      const room = r.stands - 0.9 * r.H; expect(room / r.H, `${id} at ${w}x${h}: screens it stands`).toBeGreaterThanOrEqual(1.5); expect(room / 700, `${id}: seconds at 700 px/s`).toBeGreaterThanOrEqual(2); expect(room / 1500, `${id}: seconds at 1500 px/s`).toBeGreaterThanOrEqual(0.9); }
  }
});

// (one room's stretch at the slow speeds, the whole page at the fast ones: a minute and a half at 300 px a second would show nothing more)
for (const [v, whole] of [[300, false], [700, false], [1500, true], [3000, true], [8000, true]] as const) test(`there and back at ${v} px a second: whole pictures, nobody jumps`, async ({ page }) => {
  test.setTimeout(120000 * CI); await open(page); const from = whole ? 0 : await at(page, 'inferscale', -1.1), to = whole ? ('end' as const) : await at(page, 'inferscale', v === 300 ? 1.6 : 2.6);
  if (!whole) await glide(page, from, 9000); await page.waitForTimeout(300); await watch(page); await glide(page, to, v); await glide(page, from, v); const r = await seen(page);
  expect(r.bad).toEqual([]); if (v === 700) expect(r.still.inferscale / 2, 'ms it stood still, each way').toBeGreaterThan(1900); if (v === 1500) for (const id of ROOMS) expect.soft(r.still[id] / 2, `${id}: ms it stood still, each way`).toBeGreaterThan(850);
});

test('End, Home, Page Down and Page Up, the scroll bar dragged, sudden turns: wherever it stops, the picture is whole', async ({ page }) => {
  test.setTimeout(120000 * CI); await open(page); await watch(page); await page.keyboard.press('End'); await page.waitForTimeout(700); await page.keyboard.press('Home'); await page.waitForTimeout(700);
  for (let i = 0; i < 12; i++) { await page.keyboard.press('PageDown'); await page.waitForTimeout(160); } for (let i = 0; i < 6; i++) { await page.keyboard.press('PageUp'); await page.waitForTimeout(160); }
  // (a dragged bar: the page is somewhere else in every picture) ... and the turns
  await page.evaluate(async () => { const H = document.documentElement.scrollHeight - innerHeight; for (const k of [0.1, 0.5, 0.2, 0.8, 0.35, 0.9, 0.05, 0.6, 0.15]) { scrollTo({ top: H * k, behavior: 'instant' }); await new Promise((ok) => setTimeout(ok, 120)); } });
  for (const id of ROOMS) { const y = await at(page, id, 0.1); await glide(page, y, 9000); await glide(page, y - 250, 1500); await glide(page, y + 500, 3000); await glide(page, y + 200, 700); }
  const r = await seen(page); expect(r.bad).toEqual([]);
});

test('the real wheel, and a real finger', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium'); test.setTimeout(90000 * CI); await open(page); const phone = page.viewportSize()!.width < 500; await glide(page, await at(page, 'kavachpay', -1), 9000); await page.waitForTimeout(400); await watch(page);
  if (phone) { const c = await page.context().newCDPSession(page); for (const [d, v] of [[-2400, 1500], [-2400, 3000], [3600, 3000], [1200, 700]]) await c.send('Input.synthesizeScrollGesture', { x: 190, y: 420, yDistance: d, speed: v, gestureSourceType: 'touch' }); }
  else { await page.mouse.move(700, 450); for (let i = 0; i < 30; i++) { await page.mouse.wheel(0, 120); await page.waitForTimeout(40); } for (let i = 0; i < 24; i++) { await page.mouse.wheel(0, -120); await page.waitForTimeout(25); } }
  const r = await seen(page); expect(r.bad).toEqual([]);
});

test('a processor four times slower: the same whole pictures', async ({ page }) => {
  test.setTimeout(150000 * CI); await open(page, 4); await watch(page); await glide(page, 'end', 3000); await glide(page, await at(page, 'bharatterminal', 0), 3000); await glide(page, 0, 8000); const r = await seen(page); expect(r.bad).toEqual([]);
});

test('a room plays its event once by itself when the page has stood still for half a second; a press of the visitor comes first', async ({ page }) => {
  test.setTimeout(60000 * CI); await page.addInitScript(() => localStorage.setItem('dsf-auto', 'on')); await open(page); test.skip(!(await page.evaluate(() => !(window as any).__engine.rm)), 'reduced motion');
  const state = () => page.locator('#artc .states').innerText(); await page.evaluate(() => { const E = (window as any).__engine, soft = E.gpu; E.gpu = function () { return soft.call(this) || this.tier !== 'lite'; }; }); // (a test machine without a graphics card)
  await page.evaluate(() => { location.hash = '#artc'; }); await expect.poll(state, { timeout: 15000 * CI }).toMatch(/stalled/i);
  await page.locator('#artc .half').nth(1).click(); await expect.poll(state).toMatch(/working/i); await page.waitForTimeout(1500); expect(await state(), 'never a second time by itself').toMatch(/working/i);
  await page.evaluate(() => { location.hash = '#kavachpay'; }); await page.locator('#kavachpay .kp-revoke .board').click(); await page.waitForTimeout(1500); await expect(page.locator('#kavachpay .kp-send .board'), 'the visitor was first').toHaveText(/Try both anyway/);
});
