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
// (NeuroFin has one hand; BharatTerminal's are a clerk on a ladder and brokers cut at the shoulders; the heights by depth are KavachPay's, the only room with people at several depths)
const ROOMS = ['artc', 'inferscale', 'fleetright', 'kavachpay'];
type F = { x: number; y: number; h: number; walk: boolean; sit: boolean; kind: string; low: number };
type W = Window & { __feet?: unknown[]; __engine?: any };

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
    const fs = (w.__feet as any[]).filter((f) => f[0] === room).map(([, X, Y, h, walk, sit, kind, low]) => ({ x: (X - ox) / k, y: (Y - oy) / k, h: h / k, walk, sit, kind, low }));
    w.__feet = undefined; return { fs, anchors: s.vr.anchors, H: (s.vr.size ?? [0, 900])[1] as number }; }, room);
}
test.describe('everybody stands on the ground', () => {
  for (const room of ROOMS) test(`${room}: every sole is on the floor, standing or walking`, async ({ page }) => {
    test.setTimeout(90000);
    await open(page, room); const { fs } = await figures(page, room, 3000);
    expect(fs.length, 'people in the room').toBeGreaterThan(0);
    // (a hair of the painting's own unevenness; a step in the air only while he walks or runs)
    for (const f of fs) { expect(f.low, `a person at (${f.x.toFixed(0)}, ${f.y.toFixed(0)}): his lowest sole is under the floor`).toBeGreaterThan(-0.03); expect(f.low, `a person at (${f.x.toFixed(0)}, ${f.y.toFixed(0)}): his lowest sole is in the air`).toBeLessThan(f.walk ? 0.12 : 0.02); }
  });
});

test.describe('everyone at a depth is the same height', () => {
  for (const room of ['kavachpay']) test(`${room}: each standing person is within 10% of the height of his depth`, async ({ page }) => {
    test.skip(room === 'kavachpay' && page.viewportSize()!.width < 600, 'only the two runners stand there (lib/actor, one height)'); test.setTimeout(90000);
    await open(page, room);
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
