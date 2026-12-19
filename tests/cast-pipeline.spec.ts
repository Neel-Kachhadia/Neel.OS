import { test, expect } from '@playwright/test';

// The figure pipeline (CAST.md, lib/figures, scripts/cast-art.mjs), tested on its placeholder type in the trading ring
// (?cast=placeholder: everyone standing in the ring drawn from the placeholder's pose images).
// - Feet on the floor plane: every pose's feet anchor is its image's bottom edge (the lowest ink), and each figure's anchor lands
//   exactly on the ring's floor where he stands (window.__ringFloor, the ring's own projection), within half a pixel.
// - No overlap at the same depth: two people less than the band apart in depth never share any of their bodies' width.
// - Head size shrinks with depth: of two people, the farther one's head is smaller (each normalised by his own height factor).
type Log = { foot: [number, number]; box: number[]; body: [number, number]; head: number; h: number; depth: number; wx: number; wz: number; hs: number; pose: string };

test('figure pipeline: feet on the floor plane, nobody overlapping at one depth, heads smaller with depth', async ({ page }) => {
  test.setTimeout(120000);
  const man = await (await page.request.get('/cast/placeholder/manifest.json')).json();
  for (const [pose, a] of Object.entries(man.poses as Record<string, { h: number; foot: number[] }>)) expect(a.foot[1], `${pose}: the feet anchor on the image's bottom edge`).toBe(a.h);
  await page.goto('/?tier=mid&cast=placeholder');
  await page.evaluate(() => scrollTo(0, document.getElementById('bharatterminal')!.offsetTop + innerHeight * 1.4)); await page.waitForTimeout(800);
  await page.evaluate(() => scrollTo(0, document.getElementById('bharatterminal')!.offsetTop + innerHeight * 1.9));
  await page.waitForFunction(() => !!(window as any).__ringFloor, null, { timeout: 60000 });
  // the placeholder's poses loaded and drawn: a whole frame's log
  await expect.poll(() => page.evaluate(() => new Promise<number>((ok) => { (window as any).__figLog = new Map(); requestAnimationFrame(() => requestAnimationFrame(() => ok((window as any).__figLog.size))); })), { timeout: 30000 }).toBeGreaterThan(10);
  const r = await page.evaluate(() => new Promise<{ log: Log[]; floor: number[][] }>((ok) => {
    const w = window as any; w.__figLog = new Map();
    requestAnimationFrame(() => requestAnimationFrame(() => { const log = [...w.__figLog.values()].filter((e: Log) => e.depth !== undefined) as Log[]; ok({ log, floor: log.map((e) => w.__ringFloor(e.wx, e.wz)) }); }));
  }));
  expect(r.log.length, 'figures drawn').toBeGreaterThan(10);
  r.log.forEach((e, i) => {
    expect(Math.abs(e.foot[0] - r.floor[i][0]), `figure ${i}: feet on the floor (x)`).toBeLessThan(0.5);
    expect(Math.abs(e.foot[1] - r.floor[i][1]), `figure ${i}: feet on the floor (y)`).toBeLessThan(0.5);
    expect(Math.abs(e.box[3] - e.foot[1]), `figure ${i}: the image's bottom on the anchor`).toBeLessThan(0.5);
  });
  for (let i = 0; i < r.log.length; i++) for (let j = i + 1; j < r.log.length; j++) {
    const a = r.log[i], b = r.log[j];
    if (Math.abs(a.wz - b.wz) < 0.35) expect(Math.min(a.body[1], b.body[1]) - Math.max(a.body[0], b.body[0]), `figures ${i} and ${j} at one depth: apart`).toBeLessThanOrEqual(0);
    if (Math.abs(a.depth - b.depth) > 0.3) { const [n, f] = a.depth < b.depth ? [a, b] : [b, a];
      expect(n.head / n.hs, `the nearer of ${i} and ${j} has the bigger head`).toBeGreaterThan((f.head / f.hs) * 1.015); }
  }
});
