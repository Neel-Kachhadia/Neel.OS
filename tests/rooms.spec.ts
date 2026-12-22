import { test, expect, type Page } from '@playwright/test';
// CI runs without a GPU (software GL, 2 workers per shard): the long scroll-through tests get three times as long there
const SLOW = process.env.CI ? 3 : 1;

// Per-room code loading (lib/rooms.tsx, components/RoomIsland.tsx): each room is server-rendered in place and hydrates as its own
// island when its code arrives (2.5 screens ahead, at once on a jump). These are the risks the split must not introduce.
const ROOMS = ['artc', 'inferscale', 'fleetright', 'kavachpay', 'bharatterminal', 'neurofin'];
// the end card hydrates too (its visit poster); the Stock Register and the credits stay server HTML
const ISLANDS = [...ROOMS, 'contact'];
// WebGL wakes at the first interaction; a visitor's pointer or touch comes before any fling, so the tests interact first
const wake = async (page: Page) => { await page.mouse.move(4, 4); await page.waitForFunction(() => !!(window as any).__engine?.woke); };

test('every room is in the raw HTML, in place (no streamed segments that only JS reveals)', async ({ request }) => {
  for (const path of ['/', '/neurofin']) {
    const html = await (await request.get(path)).text();
    expect(html, `${path}: pending boundaries`).not.toContain('<!--$?-->');
    expect(html, `${path}: hidden segments`).not.toMatch(/<div hidden id="S:\d+"/);
    let at = 0;
    for (const id of ROOMS) {
      const i = html.indexOf(`<div class="island" data-island="${id}"><section id="${id}"`);
      expect(i, `${path}: ${id} inline`).toBeGreaterThan(at); at = i;
      expect(html.indexOf(`id="${id}-how"`), `${path}: ${id} case file`).toBeGreaterThan(i);
    }
    expect(html.indexOf('id="register"'), `${path}: rooms before the Stock Register`).toBeGreaterThan(at);
  }
});

// every frame: a room whose iris is opening (0 < iris < 1) has its painter (a jump that lands in a room, or past it, skips the opening)
const watchIris = (page: Page) => page.addInitScript(() => {
  const w = window as any; w.__early = [];
  const f = () => { const e = w.__engine; e?.stages?.forEach((s: any) => { if (s.iris > 0 && s.iris < 1 && s.section.closest('[data-island]') && !e.painters.has(s.scene) && !w.__early.includes(s.scene)) w.__early.push(s.scene); }); requestAnimationFrame(f); };
  requestAnimationFrame(f);
});
const early = (page: Page) => page.evaluate(() => (window as any).__early as string[]);
const live = (page: Page) => page.evaluate(() => Object.keys((window as any).__rooms?.live ?? {}));

test('scrolling through: each room is live before its iris opens; islands hydrate in place, without errors; no layout shift', async ({ page }) => {
  test.setTimeout(180000 * SLOW); // (3.4-6+ min on CI's software GL, by the runner)
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/GL Driver|WebGL/.test(m.text())) errors.push(m.text()); });
  await watchIris(page);
  // layout shift, the navbar included (its case-name slot and Effects control keep their width from the first paint)
  await page.addInitScript(() => { (window as any).__cls = 0; new PerformanceObserver((l) => l.getEntries().forEach((e: any) => { if (!e.hadRecentInput) { (window as any).__cls += e.value; ((window as any).__clsOf ??= []).push(...e.sources.map((s: any) => `${s.node?.className || s.node?.nodeName} ${JSON.stringify(s.previousRect)} -> ${JSON.stringify(s.currentRect)}`)); } })).observe({ type: 'layout-shift', buffered: true }); });
  await page.goto('/?tier=mid');
  await page.waitForFunction(() => (window as any).__engine?.stages?.length === 7); // the intro's, then the rooms' as their manifests arrive
  const nodes = await page.evaluateHandle(() => (window as any).__engine.stages.map((s: any) => s.el));
  const end = await page.evaluate(() => document.documentElement.scrollHeight / innerHeight);
  for (let y = 0; y < end; y += 0.12) { await page.evaluate((y) => scrollTo(0, y * innerHeight), y); await page.waitForTimeout(40); }
  await expect.poll(() => live(page), { timeout: 15000 }).toEqual(ISLANDS);
  expect(await early(page), 'irises opened before the painter').toEqual([]);
  // hydration adopted the server's nodes: the engine's stages are still the ones in the page
  expect(await page.evaluate((els: HTMLElement[]) => els.every((el) => el.isConnected && document.contains(el)), nodes), 'stages replaced').toBe(true);
  expect(errors, 'errors').toEqual([]);
  expect(await page.evaluate(() => (window as any).__cls), `layout shift: ${await page.evaluate(() => ((window as any).__clsOf ?? []).join('; '))}`).toBe(0);
});

test('jumps: the room goes live first, and a control pressed right after a Cases jump works', async ({ page }) => {
  test.setTimeout(60000 * SLOW);
  await watchIris(page);
  await page.goto('/#kavachpay');
  await expect.poll(() => page.evaluate(() => parseFloat(getComputedStyle(document.getElementById('kavachpay')!).getPropertyValue('--iris')))).toBe(1);
  expect(await early(page)).toEqual([]);
  await page.goto('/'); await page.waitForFunction(() => 'artc' in ((window as any).__rooms?.live ?? {}));
  // the room's code held back on the network (4 s, longer on CI: its idle prefetch may already be on its way when the jump starts), so
  // the press lands before the room is live: it is held, then pressed
  await page.route('**/_next/static/chunks/**', async (r) => { await new Promise((ok) => setTimeout(ok, 4000 * SLOW)); await r.continue(); });
  await page.locator('.menu summary').click(); await page.locator('.menu a[href="/#fleetright"]').click();
  await page.locator('#fleetright').getByRole('button', { name: /Close floor 3/ }).click();
  expect(await page.evaluate(() => 'fleetright' in (window as any).__rooms.live), 'pressed before the room was live').toBe(false);
  await expect(page.locator('#fleetright').getByRole('button', { name: /Reopen floor 3/ })).toBeVisible({ timeout: 10000 + 8000 * SLOW });
  await expect.poll(() => page.evaluate(() => parseFloat(getComputedStyle(document.getElementById('fleetright')!).getPropertyValue('--iris')))).toBe(1);
  expect(await early(page)).toEqual([]);
});

// A fling can carry a room through its approach zone between two checks: whatever room is on screen when scrolling stops opens at
// once. Each room in turn: a fast scroll (0.6 screens / 80 ms) from the top, stopping half-way through it.
for (const id of ROOMS) test(`flung into ${id} and stopped: its code at once, its painter within 1.5 s`, async ({ page }) => {
  await page.goto('/?tier=mid');
  await page.waitForFunction(() => (window as any).__engine?.stages?.length > 0 && (window as any).__rooms);
  await wake(page);
  const stop = await page.evaluate((id) => { const s = document.getElementById(id)!; return (s.offsetTop + s.offsetHeight / 2) / innerHeight; }, id);
  // (in the page and by the clock: stepped from here, each step waited for a loaded runner's frame and the fling became a 30 s crawl)
  await page.evaluate((stop) => new Promise<void>((ok) => { const t0 = performance.now(), f = () => { const y = 0.6 * Math.floor((performance.now() - t0) / 80); if (y >= stop) return ok(); scrollTo(0, y * innerHeight); setTimeout(f, 80); }; f(); }), stop);
  // timed on the page's own clock from the moment scrolling stops (a runner's polls are too coarse under a loaded machine):
  // the room's gate opens within 400 ms (or had already, on approach), its painter is registered within 1.5 s
  const r = await page.evaluate(({ id, y }) => new Promise<{ open: number; painter: number }>((ok) => {
    const w = window as any; scrollTo(0, y * innerHeight); const t = performance.now(), opened = w.__rooms.open[id];
    let open = opened !== undefined ? Math.max(0, opened - t) : -1;
    const f = () => { const now = performance.now(); if (open < 0 && id in w.__rooms.open) open = w.__rooms.open[id] - t; if (w.__engine.painters.has(id)) return ok({ open, painter: now - t }); if (now - t > 10000) return ok({ open, painter: Infinity }); requestAnimationFrame(f); };
    f();
  }), { id, y: stop });
  expect(r.open, 'gate opened (ms after the stop)').toBeGreaterThanOrEqual(0);
  expect(r.open, 'gate opened (ms after the stop)').toBeLessThanOrEqual(400);
  expect(r.painter, 'painter registered (ms after the stop)').toBeLessThanOrEqual(1500);
});

test('rooms flung past load in idle time after, nearest first', async ({ page }) => {
  await page.goto('/?tier=mid');
  await page.waitForFunction(() => 'artc' in ((window as any).__rooms?.live ?? {}));
  await wake(page);
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); // past every room at once
  await expect.poll(async () => (await live(page)).sort(), { timeout: 20000 }).toEqual([...ISLANDS].sort());
  const opened = await page.evaluate(() => Object.entries((window as any).__rooms.open as Record<string, number>).sort((a, b) => a[1] - b[1]).map(([k]) => k));
  // ARTC loads at the top, InferScale is its prefetch; at the bottom, what is within the approach zone (2.5 screens) opens at once,
  // in any order; the rooms flung past beyond it load after, nearest first
  const near = await page.evaluate((ids) => ids.filter((id) => { const r = document.getElementById(id)!.getBoundingClientRect(); return r.bottom > -2.5 * innerHeight && r.top < 3.5 * innerHeight; }), ISLANDS);
  const skipped = opened.filter((k) => !['artc', 'inferscale', ...near].includes(k));
  expect(skipped).toEqual(['neurofin', 'bharatterminal', 'kavachpay', 'fleetright'].filter((k) => !near.includes(k)));
  expect(near, 'the end card is in the approach zone').toContain('contact');
});

// Each painting's alt text lives in its content (content/<id>.ts) and reaches the client with the room's props (/props/<id>.json), not its code.
// A screen reader must still get it in every room: in the server HTML, once the room has hydrated, and in the reduced-motion pair.
test('every room: the painting is announced by its alt text, before and after hydration and in reduced motion', async ({ page, request }) => {
  test.setTimeout(120000 * SLOW);
  // the alt text as the client receives it: the room's props (/props/<id>.json), field c.alt
  const ALT: Record<string, string> = {};
  for (const id of ROOMS) ALT[id] = (await (await request.get(`/props/${id}.json`)).json()).c.alt;
  const attr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
  const html = await (await request.get('/')).text();
  for (const id of ROOMS) {
    expect(ALT[id].length, `${id}: alt text`).toBeGreaterThan(40);
    const at = html.indexOf(`<section id="${id}"`), next = html.indexOf('<section id=', at + 1);
    expect(html.slice(at, next < 0 ? undefined : next), `${id}: alt in the server HTML`).toContain(`alt="${attr(ALT[id])}"`);
  }
  for (const rm of [false, true]) {
    if (rm) await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const id of ROOMS) {
      await page.goto(`/#${id}`);
      await page.waitForFunction((id) => id in ((window as any).__rooms?.live ?? {}), id, { timeout: 20000 });
      await expect(page.locator(`#${id}`).getByRole('img', { name: ALT[id], exact: true }).first(), `${id}${rm ? ' (reduced motion)' : ''}: announced`).toBeAttached();
    }
  }
});
