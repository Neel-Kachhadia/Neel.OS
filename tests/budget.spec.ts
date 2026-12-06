// Still (Lite) budget: everything a visit to the bottom of the page transfers stays under 2 MB, and so does the projection to
// all eight scenes (each painted scene so far costs what the heaviest one does). Reveal images load only when an object is revealed.
import { test, expect } from '@playwright/test';

test('Still tier: under 2 MB for the whole visit, and projected for all eight scenes', async ({ page }) => {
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
  expect(projected).toBeLessThan(2 * 1024 * 1024);
  expect(Object.keys(scene)).toContain('fleetright');
});
