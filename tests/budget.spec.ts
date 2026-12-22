// Still (Lite) budget: everything a visit to the bottom of the page transfers stays under 2 MB, measured (the gate). The projection
// (each room at the heaviest room's cost) is reported only. Story 2's pictures load with their room.
// JS: gzip JS at first load at most 190 KB, for a returning visitor and for a direct link to a case; per visit at most 275 KB (interim while the living rooms are built; Neel, 2026-12-11: it is set
// to the measured size + 10% once all six rooms have their cast; branch prototype-feel: 290 KB, Neel 2026-12-14, "quality first", for
// lib/feel and the illustrated broker, both in BharatTerminal's chunks; branch two-stories: 340 KB, Neel 2026-12-15, until the backstory
// loader replaces the first-load cap with its own rule, CLAUDE.md Budget). The cast (lib/cast, lib/ring, each room's cast) is never in the first load. LCP is reported against its ceilings (500 ms at 1440, 600 ms at 390); headless and
// parallel runs make it too noisy to gate here, so the headed recordings (scripts/record.mjs) report it against the same ceilings.
import { test, expect, type Page } from '@playwright/test';
import { gzipSync } from 'node:zlib';

test('Still tier: under 2 MB for the whole visit, measured', async ({ page }) => {
  test.setTimeout(90000);
  const bytes: Record<string, number> = {}, scene: Record<string, number> = {};
  // each file counted once: under load the engine's second request for a mask is sometimes answered in full rather than from the
  // cache, and that is the same file, not more of the visit
  const once = new Set<string>();
  page.on('response', async (r) => { try { const n = (await r.body()).length, u = new URL(r.url()).pathname, t = r.request().resourceType(); if (once.has(r.url())) return; once.add(r.url()); bytes[t] = (bytes[t] ?? 0) + n; const m = u.match(/^\/scenes\/([^/]+)\//); if (m) scene[m[1]] = (scene[m[1]] ?? 0) + n; } catch {} });
  await page.goto('/?tier=lite');
  // to the end of the page (the tram stops and the credits made it longer than a fixed count of steps)
  for (let y = 0; y < 120 && await page.evaluate(() => scrollY + innerHeight < document.documentElement.scrollHeight - 2); y++) { await page.evaluate(() => scrollBy(0, innerHeight * 0.6)); await page.waitForTimeout(120); }
  await page.waitForLoadState('networkidle');
  const total = Object.values(bytes).reduce((a, b) => a + b, 0), painted = Object.keys(scene).filter((s) => s !== 'intro'), shared = total - Object.values(scene).reduce((a, b) => a + b, 0);
  // the painted scenes are the intro and the six case rooms (the eighth scene, Contact, is the ink end card): each room at the heaviest's cost
  const projected = shared + (scene.intro ?? 0) + Math.max(...painted.map((s) => scene[s])) * 6;
  console.log(`still: ${Math.round(total / 1024)} KB now, ${Math.round(projected / 1024)} KB projected for the intro and six rooms`, Object.fromEntries(Object.entries(scene).map(([k, v]) => [k, Math.round(v / 1024)])));
  expect(total).toBeLessThan(2 * 1024 * 1024);
  expect(Object.keys(scene)).toContain('fleetright');
});

test('JS per visit: at most 340 KB gzip (interim); LCP reported against its ceiling', async ({ page }, info) => {
  test.setTimeout(90000);
  await page.addInitScript(() => { (window as unknown as { __lcp: number }).__lcp = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) (window as unknown as { __lcp: number }).__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true }); });
  await page.goto('/?tier=high'); // every room's painter and the poster's code load on a WebGL tier: the heaviest visit
  await page.waitForTimeout(1500);
  const lcp = await page.evaluate(() => (window as unknown as { __lcp: number }).__lcp), ceiling = info.project.name.includes('390') ? 600 : 500;
  for (let y = 0; y < 120 && await page.evaluate(() => scrollY + innerHeight < document.documentElement.scrollHeight - 2); y++) { await page.evaluate(() => scrollBy(0, innerHeight * 0.6)); await page.waitForTimeout(80); }
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: 'Make the poster' }).click(); await page.waitForTimeout(800);
  // every script the page loaded (the browser's own resource list; response bodies are not always readable), fetched again and gzipped
  const urls = await page.evaluate(() => [...new Set(performance.getEntriesByType('resource').map((e) => e.name).filter((n) => /\.js(\?|$)/.test(n)))]);
  let js = 0; for (const u of urls) js += gzipSync(await (await page.request.get(u)).body()).length;
  const seen = urls;
  info.annotations.push({ type: 'lcp', description: `${Math.round(lcp)} ms (ceiling ${ceiling} ms${lcp > ceiling ? ', OVER' : ''})` });
  console.log(`js: ${seen.length} files, ${(js / 1024).toFixed(1)} KB gzip per visit; LCP ${Math.round(lcp)} ms (ceiling ${ceiling} ms)`);
  expect(js / 1024).toBeLessThanOrEqual(340);
});

// First load, a hard 190 KB gzip (Neel, 2026-12-22) for everyone who does not see the opening film: a returning visitor on /, and a
// direct link to a case. (Behind the film the site loads while it plays, and the film's own start is held to 60 KB: tests/film.spec.ts.)
// First load is every script asked for before the page works: on /, before the first idle prefetch of a room's code; on a case's link,
// before that room is live (its controls answer), with nothing else allowed ahead of it. What follows is reported.
const scripts = (page: Page) => page.evaluate(() => performance.getEntriesByType('resource').filter((e) => /\.js(\?|$)/.test(e.name)).map((e) => [e.name, e.startTime] as [string, number]));
const weigh = async (page: Page, urls: string[]) => { let n = 0; for (const u of new Set(urls)) n += gzipSync(await (await page.request.get(u)).body()).length; return n / 1024; };
test('JS at first load, a returning visitor: at most 190 KB gzip', async ({ page }) => {
  await page.goto('/?tier=high', { waitUntil: 'load' });
  // the first idle prefetch of a room's code marks the end of the first load
  await page.waitForFunction(() => Object.keys((window as unknown as { __rooms?: { fetch: object } }).__rooms?.fetch ?? {}).length > 0, null, { timeout: 15000 });
  const at = await page.evaluate(() => Math.min(...Object.values((window as unknown as { __rooms: { fetch: Record<string, number> } }).__rooms.fetch)));
  const kb = await weigh(page, (await scripts(page)).filter(([, t]) => t < at).map(([u]) => u));
  console.log(`js first load, /: ${kb.toFixed(1)} KB gzip`); expect(kb).toBeGreaterThan(50); expect(kb).toBeLessThanOrEqual(190);
});
test('JS at first load, a direct link to a case: at most 190 KB gzip until its room is live', async ({ page }) => {
  test.setTimeout(120000);
  for (const id of ['artc', 'inferscale', 'fleetright', 'kavachpay', 'bharatterminal', 'neurofin']) {
    await page.goto(`/${id}?tier=high`, { waitUntil: 'load' });
    const live = await (await page.waitForFunction((id) => (window as unknown as { __rooms?: { live: Record<string, number> } }).__rooms?.live[id], id, { timeout: 20000 })).jsonValue() as number;
    const all = await scripts(page), kb = await weigh(page, all.filter(([, t]) => t < live).map(([u]) => u));
    console.log(`js first load, /${id}: ${kb.toFixed(1)} KB gzip, live at ${Math.round(live)} ms`);
    expect(kb, id).toBeGreaterThan(50); expect(kb, id).toBeLessThanOrEqual(190);
  }
});

// the living rooms' cast is its own chunk, fetched as its room approaches: none of it rides the first load. Two of its own words mark it
// (the person's button class, from lib/cast; the crowd's scribble timer, from lib/ring), and both are seen once the room is reached
test('the cast (crowds and micro-interactions) is not in the first load, and loads when its room approaches', async ({ page }) => {
  test.setTimeout(90000);
  const MARKS = ['cast-who', 'scribbleUntil'];
  await page.goto('/?tier=high', { waitUntil: 'load' });
  await page.waitForFunction(() => Object.keys((window as unknown as { __rooms?: { fetch: object } }).__rooms?.fetch ?? {}).length > 0, null, { timeout: 15000 });
  const first = await page.evaluate(() => { const at = Math.min(...Object.values((window as unknown as { __rooms: { fetch: Record<string, number> } }).__rooms.fetch));
    return [...new Set(performance.getEntriesByType('resource').filter((e) => e.startTime < at).map((e) => e.name).filter((n) => /\.js(\?|$)/.test(n)))]; });
  for (const u of first) { const body = (await (await page.request.get(u)).body()).toString(); for (const m of MARKS) expect(body.includes(m), `${m} in first-load ${u}`).toBe(false); }
  await page.goto('/bharatterminal?tier=high');
  await expect.poll(() => page.evaluate(() => !!(window as unknown as { __cast?: unknown }).__cast), { timeout: 20000 }).toBe(true);
  const all = await page.evaluate(() => [...new Set(performance.getEntriesByType('resource').map((e) => e.name).filter((n) => /\.js(\?|$)/.test(n)))]);
  const bodies = await Promise.all(all.map(async (u) => (await (await page.request.get(u)).body()).toString()));
  for (const m of MARKS) expect(bodies.some((b) => b.includes(m)), `${m} loaded with the room`).toBe(true);
});
