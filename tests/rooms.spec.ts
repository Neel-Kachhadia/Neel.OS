import { test, expect, type Page } from '@playwright/test';

// Per-room code loading (lib/rooms.tsx, components/RoomIsland.tsx): each room is server-rendered in place and hydrates as its own
// island when its code arrives (2.5 screens ahead, at once on a jump). These are the risks the split must not introduce.
const ROOMS = ['artc', 'inferscale', 'fleetright', 'kavachpay', 'bharatterminal', 'neurofin'];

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

// every frame: a room whose iris has begun to open has its painter
const watchIris = (page: Page) => page.addInitScript(() => {
  const w = window as any; w.__early = [];
  const f = () => { const e = w.__engine; e?.stages?.forEach((s: any) => { if (s.iris > 0 && s.section.closest('[data-island]') && !e.painters.has(s.scene) && !w.__early.includes(s.scene)) w.__early.push(s.scene); }); requestAnimationFrame(f); };
  requestAnimationFrame(f);
});
const early = (page: Page) => page.evaluate(() => (window as any).__early as string[]);
const live = (page: Page) => page.evaluate(() => Object.keys((window as any).__rooms?.live ?? {}));

test('scrolling through: each room is live before its iris opens; islands hydrate in place, without errors; no layout shift', async ({ page }) => {
  test.setTimeout(120000);
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/GL Driver|WebGL/.test(m.text())) errors.push(m.text()); });
  await watchIris(page);
  await page.addInitScript(() => { (window as any).__cls = 0; new PerformanceObserver((l) => l.getEntries().forEach((e: any) => { if (!e.hadRecentInput) (window as any).__cls += e.value; })).observe({ type: 'layout-shift', buffered: true }); });
  await page.goto('/?tier=mid');
  await page.waitForFunction(() => (window as any).__engine?.stages?.length > 0);
  const nodes = await page.evaluateHandle(() => (window as any).__engine.stages.map((s: any) => s.el));
  const end = await page.evaluate(() => document.documentElement.scrollHeight / innerHeight);
  for (let y = 0; y < end; y += 0.12) { await page.evaluate((y) => scrollTo(0, y * innerHeight), y); await page.waitForTimeout(40); }
  await expect.poll(() => live(page), { timeout: 15000 }).toEqual(ROOMS);
  expect(await early(page), 'irises opened before the painter').toEqual([]);
  // hydration adopted the server's nodes: the engine's stages are still the ones in the page
  expect(await page.evaluate((els: HTMLElement[]) => els.every((el) => el.isConnected && document.contains(el)), nodes), 'stages replaced').toBe(true);
  expect(errors, 'errors').toEqual([]);
  expect(await page.evaluate(() => (window as any).__cls), 'layout shift').toBe(0);
});

test('jumps: the room goes live first, and a control pressed right after a Cases jump works', async ({ page }) => {
  await watchIris(page);
  await page.goto('/#kavachpay');
  await expect.poll(() => page.evaluate(() => parseFloat(getComputedStyle(document.getElementById('kavachpay')!).getPropertyValue('--iris')))).toBe(1);
  expect(await early(page)).toEqual([]);
  await page.goto('/');
  await page.locator('.menu summary').click(); await page.locator('.menu a[href="/#fleetright"]').click();
  // at once: the room's code is still on its way
  const before = await page.evaluate(() => 'fleetright' in (window as any).__rooms.live);
  await page.locator('#fleetright').getByRole('button', { name: /Close floor 3/ }).click();
  await expect(page.locator('#fleetright').getByRole('button', { name: /Reopen floor 3/ })).toBeVisible();
  test.info().annotations.push({ type: 'pressed before live', description: String(!before) });
  await expect.poll(() => page.evaluate(() => parseFloat(getComputedStyle(document.getElementById('fleetright')!).getPropertyValue('--iris')))).toBe(1);
  expect(await early(page)).toEqual([]);
});
