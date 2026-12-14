import { test, expect, type Page } from '@playwright/test';

// The people in every room, as the code draws them on the painted surface (lib/sprites records each figure's feet while a test sets
// window.__feet; the engine marks each room's surface canvas). Two rules, at both widths:
//  - Walkers walk on the ground: a FleetRight guest's feet are on the street lane he is on (up the street, the queue by the door, away
//    to the left), at every crowd setting; in the other rooms every walker's feet are on the floor the painting's people stand on. (A
//    guest leaving the lodge was once drawn in image px instead of the stage's, at the height of the RECEPTION sign on any window but
//    1440 x 900, along the shopfronts and behind the controls card.)
//  - Scale: everyone standing at a depth is the height of the others at that depth, within 10% (children and seated people aside).
//    (Children: the errand boys and messenger boys, drawn with `child`.) Depth is the feet's height in the picture; the room's ground gives each depth its height (a line fitted through everyone standing).
//    (The reception clerk was half a traveller's height, and the inspector smaller still, in front of the travellers by the booth.)
const ROOMS = ['artc', 'inferscale', 'fleetright', 'kavachpay', 'bharatterminal', 'neurofin'];
type F = { x: number; y: number; h: number; walk: boolean; sit: boolean; kind: string };
type W = Window & { __feet?: unknown[]; __engine?: any; __frSim?: { set: (o: { load: number }) => void } };

async function open(page: Page, room: string) {
  await page.goto(`/${room}?tier=high`);
  await page.mouse.move(4, 300); await page.mouse.wheel(0, 1);
  await page.locator(`[data-stage="${room}"]`).scrollIntoViewIfNeeded();
  // the room's painter is drawing (its figures come with its code)
  await page.waitForFunction((room) => { const w = window as W; w.__feet ??= []; return (w.__feet as unknown[][]).some((f) => f[0] === room); }, room, { timeout: 30000 });
}
/** The figures drawn over `ms`, in the painting's image px (each frame's figures, all of them). */
async function figures(page: Page, room: string, ms: number): Promise<{ fs: F[]; anchors: Record<string, any>; H: number }> {
  await page.evaluate(() => { (window as W).__feet = []; });
  await page.waitForTimeout(ms);
  return page.evaluate((room) => { const w = window as W, s = w.__engine.stages.find((x: any) => x.scene === room), k = s.map.k, [ox, oy] = s.map.p([0, 0]);
    const fs = (w.__feet as any[]).filter((f) => f[0] === room).map(([, X, Y, h, walk, sit, kind]) => ({ x: (X - ox) / k, y: (Y - oy) / k, h: h / k, walk, sit, kind }));
    w.__feet = undefined; return { fs, anchors: s.vr.anchors, H: (s.vr.size ?? [0, 900])[1] as number }; }, room);
}
/** Where a lane (image px [x, y, h?] points) is at x: its y, between the two points around x (the end points beyond them). */
const laneY = (lane: number[][], x: number) => { const L = [...lane].sort((a, b) => a[0] - b[0]);
  if (x <= L[0][0]) return L[0][1]; if (x >= L.at(-1)![0]) return L.at(-1)![1];
  for (let i = 1; i < L.length; i++) if (x <= L[i][0]) { const t = (x - L[i - 1][0]) / Math.max(1e-6, L[i][0] - L[i - 1][0]); return L[i - 1][1] + (L[i][1] - L[i - 1][1]) * t; } return L.at(-1)![1]; };

test.describe('walkers walk on the ground', () => {
  test('FleetRight: every guest in the street has his feet on his lane, at every crowd setting', async ({ page }) => {
    test.setTimeout(120000);
    await open(page, 'fleetright');
    for (const load of [0, 0.25, 0.5, 0.75, 1]) {
      await page.evaluate((load) => (window as W).__frSim!.set({ load }), load);
      await page.waitForTimeout(load ? 2500 : 500);
      const { fs, anchors: A } = await figures(page, 'fleetright', 2000);
      const lanes = [A.walk, A.queue, A.leave, [A.queue[0], A.window]] as number[][][];
      const walkers = fs.filter((f) => f.walk);
      if (load >= 0.5) expect(walkers.length, `walkers at ${load * 100}%`).toBeGreaterThan(0);
      for (const f of walkers) {
        const off = Math.min(...lanes.map((l) => Math.abs(f.y - laneY(l, f.x))));
        expect(off, `a walker at ${load * 100}% crowd, feet at (${f.x.toFixed(0)}, ${f.y.toFixed(0)}), is ${off.toFixed(0)} px off the street`).toBeLessThanOrEqual(Math.max(4, f.h * 0.08));
      }
    }
  });

  for (const room of ROOMS.filter((r) => r !== 'fleetright')) test(`${room}: every walker's feet are on the floor its people stand on`, async ({ page }) => {
    test.setTimeout(90000);
    await open(page, room);
    const { fs, anchors: A } = await figures(page, room, 4000);
    // the floor: from the farthest person standing in the painting to the nearest (the cut-outs and the code's own standing figures)
    const ground = [...((A.people ?? []) as { y: number; h: number }[]), ...fs.filter((f) => !f.walk && !f.sit)];
    expect(ground.length, 'people standing in the room').toBeGreaterThan(0);
    const top = Math.min(...ground.map((g) => g.y - g.h * 0.25)), bottom = Math.max(...ground.map((g) => g.y + g.h * 0.6));
    for (const f of fs.filter((f) => f.walk)) {
      expect(f.y, `a walker's feet at (${f.x.toFixed(0)}, ${f.y.toFixed(0)}) are above the floor (from ${top.toFixed(0)})`).toBeGreaterThanOrEqual(top);
      expect(f.y, `a walker's feet at (${f.x.toFixed(0)}, ${f.y.toFixed(0)}) are below the floor (to ${bottom.toFixed(0)})`).toBeLessThanOrEqual(bottom);
    }
  });
});

test.describe('everyone at a depth is the same height', () => {
  for (const room of ROOMS) test(`${room}: each standing person is within 10% of the height of his depth`, async ({ page }) => {
    test.setTimeout(90000);
    await open(page, room);
    if (room === 'fleetright') { await page.evaluate(() => (window as W).__frSim!.set({ load: 0.6 })); await page.waitForTimeout(2500); }
    const { fs } = await figures(page, room, 2500);
    // grown people standing or walking, one sample each (a figure drawn every frame is the same person)
    const seen = new Map<string, F>();
    for (const f of fs) if (!f.sit && f.kind !== 'child' && f.kind !== 'raised') seen.set(`${Math.round(f.x / 6)}|${Math.round(f.y / 3)}`, f);
    const ps = [...seen.values()];
    expect(ps.length, 'people in the room').toBeGreaterThan(0);
    // the height each depth gives: a line through (feet y, height) of everyone, fitted by least squares; one depth only, their median
    const n = ps.length, my = ps.reduce((a, p) => a + p.y, 0) / n, mh = ps.reduce((a, p) => a + p.h, 0) / n, vy = ps.reduce((a, p) => a + (p.y - my) ** 2, 0);
    const spread = Math.max(...ps.map((p) => p.y)) - Math.min(...ps.map((p) => p.y));
    const med = [...ps.map((p) => p.h)].sort((a, b) => a - b)[Math.floor(n / 2)];
    const slope = spread > 6 && vy > 0 ? ps.reduce((a, p) => a + (p.y - my) * (p.h - mh), 0) / vy : 0, at = (y: number) => (slope ? mh + slope * (y - my) : med);
    for (const p of ps) {
      const d = p.h / at(p.y) - 1;
      expect(Math.abs(d), `a ${p.kind} at (${p.x.toFixed(0)}, ${p.y.toFixed(0)}) is ${p.h.toFixed(0)} px tall; his depth gives ${at(p.y).toFixed(0)} (${(d * 100).toFixed(0)}%)`).toBeLessThanOrEqual(0.1);
    }
  });
});
