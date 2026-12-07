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

// every frame: a room whose iris is opening (0 < iris < 1) has its painter (a jump that lands in a room, or past it, skips the opening)
const watchIris = (page: Page) => page.addInitScript(() => {
  const w = window as any; w.__early = [];
  const f = () => { const e = w.__engine; e?.stages?.forEach((s: any) => { if (s.iris > 0 && s.iris < 1 && s.section.closest('[data-island]') && !e.painters.has(s.scene) && !w.__early.includes(s.scene)) w.__early.push(s.scene); }); requestAnimationFrame(f); };
  requestAnimationFrame(f);
});
const early = (page: Page) => page.evaluate(() => (window as any).__early as string[]);
const live = (page: Page) => page.evaluate(() => Object.keys((window as any).__rooms?.live ?? {}));

test('scrolling through: each room is live before its iris opens; islands hydrate in place, without errors; no layout shift', async ({ page }) => {
  test.setTimeout(120000);
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/GL Driver|WebGL/.test(m.text())) errors.push(m.text()); });
  await watchIris(page);
  // layout shift, the navbar's apart: it grows when the Effects control appears and as the case name beside Cases changes, and it is
  // anchored at the right, so its left edge moves (before this phase too; a design question for Neel, reported, not gated)
  await page.addInitScript(() => { const w = window as any; w.__cls = 0; w.__nav = 0; new PerformanceObserver((l) => l.getEntries().forEach((e: any) => { if (e.hadRecentInput) return; if (e.sources.every((s: any) => s.node?.closest?.('.topnav'))) w.__nav += e.value; else w.__cls += e.value; })).observe({ type: 'layout-shift', buffered: true }); });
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
  test.info().annotations.push({ type: 'navbar layout shift (not gated)', description: (await page.evaluate(() => (window as any).__nav)).toFixed(4) });
  expect(await page.evaluate(() => (window as any).__cls), 'layout shift').toBe(0);
});

test('jumps: the room goes live first, and a control pressed right after a Cases jump works', async ({ page }) => {
  await watchIris(page);
  await page.goto('/#kavachpay');
  await expect.poll(() => page.evaluate(() => parseFloat(getComputedStyle(document.getElementById('kavachpay')!).getPropertyValue('--iris')))).toBe(1);
  expect(await early(page)).toEqual([]);
  await page.goto('/'); await page.waitForFunction(() => 'artc' in ((window as any).__rooms?.live ?? {}));
  // the room's code held back 1.5 s on the network, so the press lands before the room is live: it is held, then pressed
  await page.route('**/_next/static/chunks/**', async (r) => { await new Promise((ok) => setTimeout(ok, 1500)); await r.continue(); });
  await page.locator('.menu summary').click(); await page.locator('.menu a[href="/#fleetright"]').click();
  await page.locator('#fleetright').getByRole('button', { name: /Close floor 3/ }).click();
  expect(await page.evaluate(() => 'fleetright' in (window as any).__rooms.live), 'pressed before the room was live').toBe(false);
  await expect(page.locator('#fleetright').getByRole('button', { name: /Reopen floor 3/ })).toBeVisible({ timeout: 10000 });
  await expect.poll(() => page.evaluate(() => parseFloat(getComputedStyle(document.getElementById('fleetright')!).getPropertyValue('--iris')))).toBe(1);
  expect(await early(page)).toEqual([]);
});
