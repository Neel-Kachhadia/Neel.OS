import { test, expect } from '@playwright/test';
import { toCase } from './menu';
// CI runs without a GPU (software GL, 2 workers per shard): the long scroll-through tests get three times as long there
const SLOW = process.env.CI ? 3 : 1;
// the ride and the arrival drawn exactly where the scroll puts them (no glide): these tests read a frame right after a jump (motion.spec covers the glide)
test.beforeEach(async ({ page }) => { await page.addInitScript(() => { (window as any).__streetSnap = true; }); });

// The doors on the street (lib/street.ts), from what each frame drew, in order (window.__streetLog):
// - no pedestrian (passer-by, cast or the Investigator on the pavement) is drawn under a building door layer (leaves, its light, the
//   bank's grille): doors come first, people after. The Investigator stepping in is the one drawn in the doorway, by design.
// - no door on the tram's side: an open end platform (nothing logged as a tram door or doorway), two grab poles on it; the bulkhead
//   door between saloon and platform shut on arrival, open while the Investigator comes out of it, shut after him. The conductor on
//   the platform's floor at every stop and while the tram rides, his hand on a grab pole. On arrival the Investigator is in the saloon,
//   behind the window by the bulkhead; he comes out door -> platform -> step -> road, in that order, never overlapping the conductor.
// - the tram stands on exactly one truck with two wheels, on the rail (the wheels' bottoms on it), under the saloon, clear of the
//   platform; each wheel about a fifth of the body's height across, 40-55% of it showing below the truck's frame.
// - a long car: five or more saloon windows; the truck centred under the saloon (within 3% of its length); the ad inside the saloon's
//   red lower panel, centred along it.
// - the whole tram (both ends with their hoods and lifeguards, the truck, both wheels) is inside the frame, with 5-8% of the width clear
//   on the left; the roof's near edge is one line the full length that turns onto the front end at exactly its height; the front
//   face's top edge at 12 degrees or less.
// - sized against the people: rail to roof edge 1.6-1.8 standing pedestrians, nobody behind the tram above its roof edge, the
//   Investigator one size throughout (riding, stepping down, on the pavement).
// Every stop, through the whole arrival.
const STOPS = ['artc', 'inferscale', 'fleetright', 'kavachpay', 'bharatterminal', 'neurofin'];
const POINTS = [0, 0.1, 0.16, 0.2, 0.22, 0.26, 0.28, 0.32, 0.34, 0.38, 0.4, 0.43, 0.5, 0.7, 0.85, 0.9, 0.95, 1];
type Entry = { k: string; b: number[] };
const meets = (a: number[], b: number[]) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 0.5 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 0.5;

test('doors: nobody drawn under a building door; an open platform, no tram door; one truck on the rail, its wheels mostly behind the frame; the whole tram in frame, one roof line; sized against the people', async ({ page }) => {
  test.setTimeout(150000 * SLOW);
  await page.addInitScript(() => { (window as any).__streetLog = true; });
  await page.goto('/?tier=mid');
  await page.waitForFunction(() => (window as any).__engine?.stages?.length > 0);
  const at = (id: string, k: number) => page.evaluate(([id, k]) => scrollTo(0, document.getElementById(id as string)!.offsetTop + innerHeight * (k as number)), [id, k] as const);
  // (the first ride's street comes with its code: wait until it has drawn a frame)
  const frameLog = (id: string) => page.evaluate((id) => new Promise((ok) => { const t0 = performance.now(), look = () => requestAnimationFrame(() => requestAnimationFrame(() => {
    const e = [...(window as any).__engine.painted.entries()].find(([k]: [string]) => k.startsWith(id + '|')); if (!e?.[1].log?.length && performance.now() - t0 < 15000) look(); else ok(e?.[1].log ?? []); })); look(); }), id) as Promise<Entry[]>;
  const conductorOn = (log: Entry[], where: string) => {
    const plat = log.find((e) => e.k === 'platform')!.b, cd = log.filter((e) => e.k === 'conductor'), hand = log.find((e) => e.k === 'conductor-hand')!.b, grabs = log.filter((e) => e.k === 'grab');
    expect(cd.length, `${where}: the conductor`).toBe(1);
    expect(Math.abs(cd[0].b[3] - plat[3]) < 0.5 && (cd[0].b[0] + cd[0].b[2]) / 2 > plat[0] && (cd[0].b[0] + cd[0].b[2]) / 2 < plat[2], `${where}: the conductor on the platform`).toBe(true);
    expect(grabs.some((g) => Math.abs(g.b[0] - hand[0]) < 3 && hand[1] > g.b[1] && hand[1] < g.b[3]), `${where}: the conductor's hand ${hand.map(Math.round)} on a grab pole`).toBe(true);
  };
  for (const id of STOPS) {
    await at(id, -0.3); await at(id, 0.1); let who: number | undefined, last = -1; const seen = new Set<number>();
    // while the tram rides: the conductor on the platform, the bulkhead door shut, the Investigator in the saloon
    await at(id, -0.2); { const log = await frameLog(id); conductorOn(log, `${id} riding`); expect(log.find((e) => e.k === 'bulkhead-door')!.b[4], `${id} riding: the bulkhead door shut`).toBe(0); expect(log.some((e) => e.k === 'investigator-saloon'), `${id} riding: the Investigator in the saloon`).toBe(true); }
    for (const a of POINTS) {
      await at(id, 0.2 + 0.7 * a);
      await expect.poll(() => page.evaluate((id) => parseFloat(getComputedStyle(document.getElementById(id)!).getPropertyValue('--arrive')), id)).toBeCloseTo(a, 2);
      const { log, vw, vh }: { log: Entry[]; vw: number; vh: number } = await page.evaluate((id) => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => {
        const e = [...(window as any).__engine.painted.entries()].find(([k]: [string]) => k.startsWith(id + '|')); ok({ log: e?.[1].log ?? [], vw: e?.[1].W, vh: e?.[1].H });
      }))), id);
      const where = `${id} at ${a}`;
      expect(log.some((e) => e.k === 'tram'), `${where}: a frame was logged`).toBe(true);
      log.forEach((p, i) => { if (p.k === 'person' || p.k === 'investigator') log.slice(i + 1).forEach((d) => expect(d.k === 'door' && meets(p.b, d.b), `${where}: a pedestrian under a door layer`).toBe(false)); });
      const body = log.find((e) => e.k === 'tram')!.b, wheels = log.filter((e) => e.k === 'wheel');
      expect(log.filter((e) => e.k === 'tram-door' || e.k === 'doorway').length, `${where}: no door on the tram`).toBe(0);
      const plat = log.find((e) => e.k === 'platform')!.b, grabs = log.filter((e) => e.k === 'grab');
      expect(grabs.length, `${where}: grab poles on the platform`).toBeGreaterThanOrEqual(2);
      for (const g of grabs) expect(g.b[0] >= plat[0] - 0.5 && g.b[0] <= plat[2] + 0.5 && g.b[1] <= plat[1] + 0.5 && g.b[3] >= plat[3] - 0.5, `${where}: a grab pole from the platform's floor to its canopy`).toBe(true);
      conductorOn(log, where);
      // the bulkhead door: shut on arrival, open while he comes out of it, shut after him
      const bdoor = log.find((e) => e.k === 'bulkhead-door')!.b, open = bdoor[4];
      expect(bdoor[0] >= plat[0] - 0.5 && bdoor[2] <= plat[2], `${where}: the bulkhead door at the platform`).toBe(true);
      if (a <= 0.16 || a >= 0.44) expect(open, `${where}: the bulkhead door shut`).toBe(0);
      if (a >= 0.24 && a <= 0.36) expect(open, `${where}: the bulkhead door open`).toBeGreaterThan(0.9);
      // on arrival he is in the saloon, behind the window by the bulkhead, not on the platform
      const sal0 = log.find((e) => e.k === 'investigator-saloon')?.b, win = log.find((e) => e.k === 'saloon-window')?.b;
      if (a <= 0.1) { expect(!!sal0 && !!win, `${where}: the Investigator in the saloon`).toBe(true); const cx = (sal0![0] + sal0![2]) / 2;
        // (seated by the window until 0.03; then he walks along the saloon toward the bulkhead door, still inside)
        expect((a > 0.03 || (cx > win![0] && cx < win![2])) && cx < plat[0], `${where}: behind the saloon window, not on the platform`).toBe(true);
        expect(log.some((e) => e.k === 'investigator'), `${where}: not outside yet`).toBe(false); }
      // his way out: door -> platform -> step -> road, in order; beside the conductor, never overlapping him
      const st = log.find((e) => e.k === 'inv-stage')?.b[0];
      if (st !== undefined && st <= 3) { expect(st, `${where}: his way out in order`).toBeGreaterThanOrEqual(last); last = st; seen.add(st);
        const ib = log.find((e) => e.k === 'inv-body')!.b, cb = log.find((e) => e.k === 'conductor-body')!.b;
        if (st < 3) expect(ib[2] <= cb[0] || ib[0] >= cb[2], `${where}: the Investigator ${ib.map(Math.round)} clear of the conductor ${cb.map(Math.round)}`).toBe(true); }
      const rail = log.find((e) => e.k === 'rail')!.b[1], trucks = log.filter((e) => e.k === 'truck'), frame = log.find((e) => e.k === 'frame')!.b;
      expect(trucks.length, `${where}: one truck`).toBe(1); expect(wheels.length, `${where}: two wheels`).toBe(2);
      for (const w of wheels) {
        expect(Math.abs(w.b[3] - rail), `${where}: a wheel on the rail`).toBeLessThan(0.5);
        const D = w.b[3] - w.b[1], h = log.find((e) => e.k === 'size')!.b[0];
        expect(D / h, `${where}: a wheel about a fifth of the body's height`).toBeGreaterThan(0.17); expect(D / h).toBeLessThan(0.23);
        expect((rail - frame[3]) / D, `${where}: about half of a wheel showing below the frame (40-55%)`).toBeLessThanOrEqual(0.55);
        expect((rail - frame[3]) / D).toBeGreaterThanOrEqual(0.4);
        expect(w.b[0] >= frame[0] - 0.5 && w.b[2] <= frame[2] + 0.5 && w.b[1] >= frame[1], `${where}: the wheel's top behind the frame`).toBe(true);
      }
      expect(log.filter((e) => e.k === 'window').length, `${where}: five or more saloon windows`).toBeGreaterThanOrEqual(5);
      const t = trucks[0].b;
      // the truck centred under the saloon (equal overhang at both ends, the platform left out), most of its length
      const sal = log.find((e) => e.k === 'saloon')!.b;
      expect(Math.abs((t[0] + t[2]) / 2 - (sal[0] + sal[1]) / 2) / (sal[1] - sal[0]), `${where}: the truck centred under the saloon`).toBeLessThanOrEqual(0.03);
      expect((frame[2] - frame[0]) / (sal[1] - sal[0]), `${where}: the truck frame most of the saloon's length`).toBeGreaterThanOrEqual(0.7);
      // the ad on the red lower panel of the saloon, inside it, centred along it
      const panel = log.find((e) => e.k === 'panel')!.b, ad = log.find((e) => e.k === 'ad')?.b; // (the ad is painted with the tram: none until its painting is ready)
      if (ad) expect(ad[0] - panel[0] >= 1 && ad[1] - panel[1] >= 1 && panel[2] - ad[2] >= 1 && panel[3] - ad[3] >= 1, `${where}: the ad board ${ad.map(Math.round)} on the red panel ${panel.map(Math.round)}, red showing all round`).toBe(true);
      if (ad) expect(Math.abs((ad[0] + ad[2]) / 2 - (panel[0] + panel[2]) / 2)).toBeLessThan(1);
      const txt = log.find((e) => e.k === 'adtext')?.b;
      if (txt && ad) expect(Math.abs((txt[0] - ad[0]) - (ad[2] - txt[2])), `${where}: the lettering's left and right gaps equal`).toBeLessThanOrEqual(2);
      expect(Math.abs(t[3] - rail), `${where}: the truck on the rail`).toBeLessThan(0.5);
      expect(t[2] <= plat[0], `${where}: the truck ${t.map(Math.round)} clear of the platform ${plat.map(Math.round)}`).toBe(true);
      // the whole tram in frame (the stage, pinned to the viewport while the street shows), a clear margin on the left
      const all = log.find((e) => e.k === 'tram-all')!.b;
      for (const b of [all, t, ...wheels.map((w) => w.b)]) expect(b[0] >= 0 && b[1] >= 0 && b[2] <= vw && b[3] <= vh, `${where}: ${b.map(Math.round)} inside ${vw}x${vh}`).toBe(true);
      expect(all[0] / vw, `${where}: the left margin`).toBeGreaterThanOrEqual(0.05); expect(all[0] / vw).toBeLessThanOrEqual(0.08);
      // one roof line: the side's top edge runs the whole length (hood to front corner), the front end's top starts at that very point
      // and runs toward the vanishing point (the middle of the stage)
      const roof = log.filter((e) => e.k === 'roof'), end = log.find((e) => e.k === 'roof-end')!.b;
      expect(roof.length, `${where}: one roof line`).toBe(1); const R = roof[0].b;
      expect(R[1]).toBeCloseTo(R[3], 5); expect(R[0], `${where}: the roof over the far end`).toBeLessThanOrEqual(body[0]); expect(R[2]).toBeCloseTo(body[2], 5);
      expect(Math.abs(end[0] - R[2]) + Math.abs(end[1] - R[3]), `${where}: the front end's top meets the roof`).toBeLessThan(0.5);
      const slope = (Math.atan2(Math.abs(end[3] - end[1]), Math.abs(end[2] - end[0])) * 180) / Math.PI;
      expect(slope, `${where}: the front face's top edge at a gentle angle`).toBeLessThanOrEqual(12);
      // sized against the people: rail to roof edge 1.6-1.8 standing pedestrians; nobody behind the tram shows above its roof edge
      const ped = log.find((e) => e.k === 'ped')!.b[0], ti = log.findIndex((e) => e.k === 'tram');
      expect((rail - R[1]) / ped, `${where}: the tram's height against a pedestrian's`).toBeGreaterThanOrEqual(1.6); expect((rail - R[1]) / ped).toBeLessThanOrEqual(1.8);
      // the outline's top at x: the roof edge along the side, then the front face's top edge rising toward its far side
      const topAt = (x: number) => (x <= end[0] ? R[1] : end[1] + ((end[3] - end[1]) * Math.min(1, (x - end[0]) / (end[2] - end[0]))));
      for (const q of log.slice(0, ti).filter((e) => e.k === 'person' && e.b[2] > all[0] && e.b[0] < end[2])) expect(q.b[1], `${where}: a pedestrian behind the tram ${q.b.map(Math.round)} below its roof edge`).toBeGreaterThanOrEqual(topAt(Math.max(q.b[0], all[0])) - 0.5);
      if (a < 0.84) for (const q of log.filter((e) => e.k === 'investigator' || e.k === 'investigator-saloon')) (who ??= q.b[3] - q.b[1], expect(q.b[3] - q.b[1], `${where}: the Investigator one size throughout (riding, stepping down, crossing; he steps back a little into the doorway after 0.84)`).toBeCloseTo(who, 1));
    }
    expect([...seen].sort(), `${id}: his way out through door, platform, step and road`).toEqual([0, 1, 2, 3]);
  }
});

// The sketch-to-painting crossfade: the street fades in over its sketch, but the tram (and the people) are drawn fully opaque, so at the
// fade's midpoint nothing behind the tram shows through it: its body and wheels match the finished frame pixel for pixel, while the
// street around it is visibly mid-fade (the check is not vacuous).
test('crossfade: the tram stays fully opaque at the fade midpoint', async ({ page }) => {
  await page.addInitScript(() => { (window as any).__streetLog = true; });
  await page.goto('/?tier=mid');
  await page.waitForFunction(() => (window as any).__engine?.stages?.length > 0);
  const id = 'artc', at = (k: number) => page.evaluate(([id, k]) => scrollTo(0, document.getElementById(id as string)!.offsetTop + innerHeight * (k as number)), [id, k] as const);
  await at(-0.3); await at(0.1);
  await page.waitForFunction((id) => [...(window as any).__engine.painted.entries()].some(([k, P]: [string, any]) => k.startsWith(id + '|') && P.ready && performance.now() - P.readyAt > 600), id, { timeout: 30000 });
  await at(0.2 + 0.7 * 0.3); // stopped: the body still (no sway), the wheels at rest
  await expect.poll(() => page.evaluate((id) => parseFloat(getComputedStyle(document.getElementById(id)!).getPropertyValue('--arrive')), id)).toBeCloseTo(0.3, 2);
  // snapshot the finished frame, then restart the fade 200 ms in (its midpoint) and compare two frames later
  const r = await page.evaluate((id) => new Promise<{ fade: number; tram: number; street: number }>((ok) => {
    const P = [...(window as any).__engine.painted.entries()].find(([k]: [string]) => k.startsWith(id + '|'))[1];
    const two = (f: () => void) => requestAnimationFrame(() => requestAnimationFrame(f));
    two(() => {
      const c = document.querySelector<HTMLCanvasElement>(`#${id} .iris canvas`)!, x = c.getContext('2d')!, d = c.width / P.W, A = x.getImageData(0, 0, c.width, c.height).data;
      Object.defineProperty(P, 'readyAt', { configurable: true, get: () => performance.now() - 200, set: () => {} }); // (held at its midpoint, however slowly this machine draws)
      two(() => {
        const B = x.getImageData(0, 0, c.width, c.height).data, fade = P.log.find((e: any) => e.k === 'fade').b[0];
        const body = P.log.find((e: any) => e.k === 'tram').b, wheels = P.log.filter((e: any) => e.k === 'wheel').map((e: any) => e.b);
        const inTram = (px: number, py: number) => (px >= body[0] + 2 && px <= body[2] - 2 && py >= body[1] + 2 && py <= body[3] - 2)
          || wheels.some((w: number[]) => Math.hypot(px - (w[0] + w[2]) / 2, py - (w[1] + w[3]) / 2) < ((w[2] - w[0]) / 2) * 0.6); // inside the rim: a wheel's anti-aliased edge blends with the rail painted under it
        // (the passengers live: now and then one stirs at the window, fade or no fade, so they are left out)
        const boxes = (k: string) => P.log.filter((e: any) => e.k === k).map((e: any) => e.b), riders = boxes('passenger'), panes = boxes('window'), within = (B: number[][], px: number, py: number) => B.some((b: number[]) => px >= b[0] - 6 && px <= b[2] + 6 && py >= b[1] - 6 && py <= b[3] + 6), stirs = (px: number, py: number) => within(riders, px, py) && within(panes, px, py);
        let tn = 0, td = 0, sn = 0, sd = 0;
        for (let j = 0; j < c.height; j += 2) for (let i = 0; i < c.width; i += 2) {
          const k = (j * c.width + i) * 4, diff = Math.max(Math.abs(A[k] - B[k]), Math.abs(A[k + 1] - B[k + 1]), Math.abs(A[k + 2] - B[k + 2])) > 3;
          if (inTram(i / d, j / d)) { if (stirs(i / d, j / d)) continue; tn++; if (diff) td++; } else { sn++; if (diff) sd++; }
        }
        ok({ fade, tram: td / tn, street: sd / sn });
      });
    });
  }), id);
  expect(r.fade, 'caught near the midpoint').toBeGreaterThan(0.3); expect(r.fade).toBeLessThan(0.8);
  expect(r.street, 'the street is mid-fade').toBeGreaterThan(0.05);
  expect(r.tram, 'the tram unchanged (opaque) mid-fade').toBeLessThan(0.002);
});

// The tram is opaque within its outline (the side, the roof plane seen from above, the front face): with everything behind it replaced
// by one flat fill (window.__streetPlain), nothing inside the outline changes, so no sprite, sign or building shows through it. Every
// stop, four points of the arrival. Also: the platform open (above the dash, the platform's inside, not body red; through its front
// the street behind, the flat fill); a brass grab pole on it; no gold or brass anywhere on the truck (frame, wheels: dark iron); the ad
// board in its own colour (neighbouring stops differ), lettered at 10 px or more in full at 4.5:1 or more, its text in the page for
// screen readers.
test('the tram hides everything behind it; its platform is open; its truck dark iron; its ad panel reads', async ({ page }) => {
  test.setTimeout(150000 * SLOW);
  await page.addInitScript(() => { (window as any).__streetLog = true; });
  await page.goto('/?tier=mid');
  await page.waitForFunction(() => (window as any).__engine?.stages?.length > 0);
  const at = (id: string, k: number) => page.evaluate(([id, k]) => scrollTo(0, document.getElementById(id as string)!.offsetTop + innerHeight * (k as number)), [id, k] as const);
  const boards: string[] = [];
  for (const id of STOPS) {
    await at(id, -0.3); await at(id, 0.1);
    await page.waitForFunction((id) => [...(window as any).__engine.painted.entries()].some(([k, P]: [string, any]) => k.startsWith(id + '|') && P.ready && performance.now() - P.readyAt > 600), id, { timeout: 30000 });
    await expect(page.locator(`#${id} p.sr`)).toContainText('advertisement');
    expect(await page.evaluate((id) => !![...(window as any).__engine.painted.entries()].find(([k]: [string]) => k.startsWith(id + '|'))[1].adBox, id), `${id}: the ad painted`).toBe(true);
    for (const a of [0, 0.3, 0.5, 0.9]) {
      await at(id, 0.2 + 0.7 * a);
      await expect.poll(() => page.evaluate((id) => parseFloat(getComputedStyle(document.getElementById(id)!).getPropertyValue('--arrive')), id)).toBeCloseTo(a, 2);
      await page.waitForTimeout(250); // anyone who walked settles into standing first: the two frames are then one moment
      const r = await page.evaluate((id) => new Promise<{ n: number; bad: number[][]; adPx: number; adLines: number; row: number[][]; front: number[]; grab: number[]; gold: number; tn: number; open: number; fn: number; board: number[]; red: number[]; col: number[] }>((ok) => {
        const w = window as any, P = [...w.__engine.painted.entries()].find(([k]: [string]) => k.startsWith(id + '|'))[1];
        const grab = (plain: boolean, f: (d: Uint8ClampedArray, c: HTMLCanvasElement) => void) => { w.__streetPlain = plain; w.__engine.stages.forEach((s: any) => (s.streetKey = '')); requestAnimationFrame(() => requestAnimationFrame(() => { const c = document.querySelector<HTMLCanvasElement>(`#${id} .iris canvas`)!; f(c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data, c); })); };
        w.__streetT = 500; // the clock-driven life (walkers, the reader's page) held still: both frames at one moment
        grab(false, (A) => grab(true, (B, c) => {
          w.__streetPlain = false; delete w.__streetT; w.__engine.stages.forEach((s: any) => (s.streetKey = ''));
          const d = c.width / P.W, polys = P.log.filter((e: any) => e.k === 'outline').map((e: any) => e.b);
          const inPoly = (p: number[], px: number, py: number) => { let o = false; for (let i = 0, j = p.length / 2 - 1; i < p.length / 2; j = i++) { const [xi, yi, xj, yj] = [p[2 * i], p[2 * i + 1], p[2 * j], p[2 * j + 1]]; if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) o = !o; } return o; };
          const inside = (px: number, py: number) => [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]].every(([ox, oy]) => polys.some((p: number[]) => inPoly(p, px + ox, py + oy)));
          let n = 0; const bad: number[][] = [];
          for (let j = 0; j < c.height; j += 2) for (let i = 0; i < c.width; i += 2) { const X = i / d, Y = j / d; if (!inside(X, Y)) continue; n++; const k = (j * c.width + i) * 4;
            if (Math.max(Math.abs(A[k] - B[k]), Math.abs(A[k + 1] - B[k + 1]), Math.abs(A[k + 2] - B[k + 2])) > 3 && bad.length < 5) bad.push([Math.round(X), Math.round(Y)]); }
          const at2 = (X: number, Y: number) => { const k = (Math.round(Y * d) * c.width + Math.round(X * d)) * 4; return [A[k], A[k + 1], A[k + 2]]; };
          const ab = P.log.find((e: any) => e.k === 'ad').b, pn = P.log.find((e: any) => e.k === 'panel').b, pl = P.log.find((e: any) => e.k === 'platform').b, da = P.log.find((e: any) => e.k === 'dash').b;
          const fo = P.log.find((e: any) => e.k === 'front-open').b, gb = P.log.find((e: any) => e.k === 'grab').b, tk = P.log.find((e: any) => e.k === 'truck').b;
          const bd = P.log.find((e: any) => e.k === 'bulkhead-door').b, row: number[][] = []; for (let X = bd[2] + 2; X < da[0] - 2; X++) row.push(at2(X, (pl[1] + da[1]) / 2));
          const atB = (X: number, Y: number) => { const k = (Math.round(Y * d) * c.width + Math.round(X * d)) * 4; return [B[k], B[k + 1], B[k + 2]]; };
          // gold or brass: a warm yellow hue, saturated and bright enough to read as metal in the light (the flat fill is magenta)
          const gold = (q: number[]) => { const mx = Math.max(...q), mn = Math.min(...q), v = mx / 255, sat = mx ? (mx - mn) / mx : 0; if (mx === mn) return false; let hue = q[0] === mx ? ((q[1] - q[2]) / (mx - mn)) * 60 : q[1] === mx ? (2 + (q[2] - q[0]) / (mx - mn)) * 60 : (4 + (q[0] - q[1]) / (mx - mn)) * 60; if (hue < 0) hue += 360; return hue >= 25 && hue <= 60 && sat > 0.3 && v > 0.4; };
          let g = 0, tn = 0; for (let Y = tk[1] + 1; Y < tk[3] - 3; Y++) for (let X = tk[0]; X < tk[2]; X++) { tn++; if (gold(atB(X, Y))) g++; }
          // the truck's frame open: within its box (body to the bottom member), the flat fill behind shows through
          const fr = P.log.find((e: any) => e.k === 'frame').b; let op = 0, fn = 0;
          for (let Y = Math.ceil(fr[1]) + 1; Y < fr[3] - 1; Y++) for (let X = Math.ceil(fr[0]); X < fr[2]; X++) { fn++; const q = atB(X, Y); if (q[0] === 255 && q[1] === 0 && q[2] === 255) op++; }
          ok({ n, bad, adPx: P.adPx, adLines: P.adLines, row, front: atB((fo[0] + fo[2] + fo[4] + fo[6]) / 4, (fo[1] + fo[3] + fo[5] + fo[7]) / 4), grab: at2(gb[0], (gb[1] + gb[3]) * 0.5 - (gb[3] - gb[1]) * 0.3), gold: g, tn, open: op, fn, board: at2(ab[0] + (ab[3] - ab[1]) * 0.12 + 1, (ab[1] + ab[3]) / 2), red: at2((pn[0] + ab[0]) / 2, (pn[1] + pn[3]) / 2), col: P.adCol });
        }));
      }), id);
      expect(r.n, `${id} at ${a}: the outline sampled`).toBeGreaterThan(200);
      expect(r.bad, `${id} at ${a}: something behind the tram shows inside its outline`).toEqual([]);
      expect(r.adPx, `${id}: the ad lettered at 10 px or more`).toBeGreaterThanOrEqual(10);
      expect(r.adLines, `${id}: the ad in full (name and slogan, on one line or two)`).toBeGreaterThanOrEqual(1);
      // the board: its own colour (not the tram's red), lettering at 4.5:1 or more against it
      expect(Math.abs(r.board[0] - r.red[0]) + Math.abs(r.board[1] - r.red[1]) + Math.abs(r.board[2] - r.red[2]), `${id}: the board ${r.board} unlike the red ${r.red}`).toBeGreaterThan(60);
      const lum = (c: number[]) => { const f = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
      const [L1, L2] = [lum(r.col.slice(0, 3)), lum(r.col.slice(3))].sort((p, q) => q - p);
      expect((L1 + 0.05) / (L2 + 0.05), `${id}: the ad's lettering contrast`).toBeGreaterThanOrEqual(4.5);
      boards.push(r.col.slice(0, 3).join(','));
      // the platform open: above the dash its inside, not the body's red; through its front, what is behind the tram (the flat fill)
      expect(r.row.filter((q) => q[0] - q[1] > 60 && q[0] - q[2] > 50).length / r.row.length, `${id} at ${a}: the platform's open side not body red`).toBeLessThan(0.1);
      expect(r.front, `${id} at ${a}: the street shows through the platform's open front`).toEqual([255, 0, 255]);
      // a brass grab pole on the platform (high up, clear of the Investigator's hand); no gold or brass on the truck
      if (a >= 0.5) expect(r.grab[0] > r.grab[2] + 40 && r.grab[1] > r.grab[2] + 20, `${id} at ${a}: a brass grab pole ${r.grab}`).toBe(true);
      expect(r.tn, `${id}: the truck sampled`).toBeGreaterThan(500);
      expect(r.gold, `${id} at ${a}: gold or brass pixels on the truck`).toBe(0);
      expect(r.open / r.fn, `${id} at ${a}: the truck's frame open (what is behind shows through)`).toBeGreaterThanOrEqual(0.25);
    }
  }
  // neighbouring stops carry boards of different colours
  for (let i = 1; i < STOPS.length; i++) expect(boards.filter((_, j) => j % 4 === 0)[i], `${STOPS[i - 1]} -> ${STOPS[i]}: different board colours`).not.toBe(boards.filter((_, j) => j % 4 === 0)[i - 1]);
});

// "Ride the tram" lands at Case No. 1's stop, the end of its ride, without a scroll: the Investigator in the saloon, seen through the
// window by the bulkhead, its door shut, his way out still to come; the conductor on the platform; the platform open (above the dash,
// beside the bulkhead door, not body red; window.__streetNoRider leaves them both out to look). Each
// stop's section URL and its Cases menu link land in the opened room, past the tram (the arrival skipped; tests/tram.spec.ts).
test('Ride the tram lands with the Investigator in the saloon, the conductor on the platform; jumps open the room', async ({ page }) => {
  test.setTimeout(240000 * SLOW);
  const look = (id: string) => page.evaluate((id) => {
    const w = window as any, P = [...w.__engine.painted.entries()].find(([k]: [string]) => k.startsWith(id + '|'))[1], c = document.querySelector<HTMLCanvasElement>(`#${id} .iris canvas`)!, d = c.width / P.W;
    const D = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data, px = (X: number, Y: number) => { const k = (Math.round(Y * d) * c.width + Math.round(X * d)) * 4; return [D[k], D[k + 1], D[k + 2]]; };
    const pl = P.log.find((e: any) => e.k === 'platform').b, da = P.log.find((e: any) => e.k === 'dash').b, me = P.log.find((e: any) => e.k === 'investigator-saloon')?.b, win = P.log.find((e: any) => e.k === 'saloon-window')?.b, bd = P.log.find((e: any) => e.k === 'bulkhead-door').b;
    const row: number[][] = []; for (let X = bd[2] + 2; X < da[0] - 2; X++) row.push(px(X, (pl[1] + da[1]) / 2));
    return { row, pl, me, win, bd, cond: P.log.some((e: any) => e.k === 'conductor'), doors: P.log.filter((e: any) => e.k === 'tram-door' || e.k === 'doorway').length, arrive: parseFloat(getComputedStyle(document.getElementById(id)!).getPropertyValue('--arrive')) };
  }, id);
  const ride = async (rider: boolean) => {
    await page.goto('/'); await page.waitForTimeout(800);
    await page.locator('.ticket-ride').click();
    await page.waitForFunction(() => { const v = parseFloat(getComputedStyle(document.getElementById('artc')!).getPropertyValue('--arrive')); return v >= 0 && Math.abs(document.getElementById('artc')!.getBoundingClientRect().top + innerHeight * 0.2 + 2) < 2; }, null, { timeout: 15000 });
    await page.waitForFunction(() => [...(window as any).__engine.painted.entries()].some(([k, P]: [string, any]) => k.startsWith('artc|') && P.ready && performance.now() - P.readyAt > 1500), null, { timeout: 30000 });
    await page.waitForTimeout(300);
    const r = await look('artc');
    expect(r.arrive, 'Ride the tram: landed at the stop, his step-down still to come').toBeLessThan(0.05);
    expect(r.doors, 'Ride the tram: no door on the tram').toBe(0);
    expect(r.bd[4], 'Ride the tram: the bulkhead door shut').toBe(0); expect(r.cond, 'Ride the tram: the conductor on the platform').toBe(true);
    if (rider) expect(!!r.me && !!r.win && (r.me[0] + r.me[2]) / 2 > r.win[0] && (r.me[0] + r.me[2]) / 2 < r.win[2], `Ride the tram: the Investigator ${r.me} in the saloon window ${r.win}`).toBe(true);
    else expect(r.row.filter((c) => c[0] - c[1] > 60 && c[0] - c[2] > 50).length / r.row.length, 'Ride the tram: the platform open, not body red').toBeLessThan(0.1);
  };
  // (the mid tier: Lite holds each stop's last frame, the Investigator already stepped down)
  await page.addInitScript(() => { (window as any).__streetLog = true; localStorage.setItem('dsf-tier', 'mid'); });
  await ride(true);
  await page.addInitScript(() => { (window as any).__streetNoRider = true; });
  await ride(false);
  const room = (id: string) => expect.poll(() => page.evaluate((id) => parseFloat(getComputedStyle(document.getElementById(id)!).getPropertyValue('--iris')), id).catch(() => 0), { timeout: 15000 }).toBe(1);
  for (const id of STOPS) {
    await page.goto(`/${id}`); await room(id);
    await page.goto('/'); await page.waitForTimeout(300);
    await toCase(page, id); await room(id);
  }
});

// Whoever walks behind the tram shows through its platform's open front, hidden only where something is drawn in front (the dash,
// the poles, the conductor, the bulkhead), and is never left out for a frame. With the walkers' clock stepped through a whole lap
// (window.__streetT) and the riders left out (window.__streetNoRider), each frame is drawn with the pavement's people and without
// them (window.__streetNoPeople): where a walker's box crosses the opening, the two differ inside it.
test('a walker passing behind the tram shows in the platform opening wherever nothing is in front, and is never left out', async ({ page }) => {
  test.setTimeout(240000 * SLOW);
  await page.addInitScript(() => { (window as any).__streetLog = true; (window as any).__streetNoRider = true; });
  await page.goto('/?tier=mid');
  await page.waitForFunction(() => (window as any).__engine?.stages?.length > 0);
  const at = (id: string, k: number) => page.evaluate(([id, k]) => scrollTo(0, document.getElementById(id as string)!.offsetTop + innerHeight * (k as number)), [id, k] as const);
  let passes = 0;
  for (const id of STOPS) {
    await at(id, -0.3); await at(id, 0.1);
    await page.waitForFunction((id) => [...(window as any).__engine.painted.entries()].some(([k, P]: [string, any]) => k.startsWith(id + '|') && P.ready && performance.now() - P.readyAt > 600), id, { timeout: 30000 });
    await at(id, 0.2 + 0.7 * 0.9);
    await expect.poll(() => page.evaluate((id) => parseFloat(getComputedStyle(document.getElementById(id)!).getPropertyValue('--arrive')), id)).toBeCloseTo(0.9, 2);
    const r = await page.evaluate((id) => new Promise<{ seen: number[]; passes: number; bad: string[] }>(async (ok) => {
      const w = window as any, P = [...w.__engine.painted.entries()].find(([k]: [string]) => k.startsWith(id + '|'))[1], c = document.querySelector<HTMLCanvasElement>(`#${id} .iris canvas`)!, d = c.width / P.W;
      const frame = (t: number, none: boolean) => new Promise<{ px: Uint8ClampedArray; log: any[]; L: number; T: number; W: number }>((done) => { w.__streetT = t; w.__streetNoPeople = none; w.__engine.stages.forEach((s: any) => (s.streetKey = '')); requestAnimationFrame(() => requestAnimationFrame(() => {
        const o = P.log.find((e: any) => e.k === 'opening').b, xs = [o[0], o[2], o[4], o[6]], ys = [o[1], o[3], o[5], o[7]];
        const L = Math.floor(Math.min(...xs) * d), T = Math.floor(Math.min(...ys) * d), R = Math.ceil(Math.max(...xs) * d), B = Math.ceil(Math.max(...ys) * d);
        done({ px: c.getContext('2d')!.getImageData(L, T, R - L, B - T).data, log: P.log.slice(), L, T, W: R - L }); })); });
      const inPoly = (p: number[], px: number, py: number) => { let o = false; for (let i = 0, j = p.length / 2 - 1; i < p.length / 2; j = i++) { const [xi, yi, xj, yj] = [p[2 * i], p[2 * i + 1], p[2 * j], p[2 * j + 1]]; if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) o = !o; } return o; };
      const inside = (p: number[], px: number, py: number) => [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]].every(([ox, oy]) => inPoly(p, px + ox, py + oy));
      const seen: number[] = [], bad: string[] = []; let passes = 0, was: Map<number, number[]> | undefined; const W = P.W, most = P.U * 0.13; // (a walk is under 0.13 U a second)
      for (let t = 0; t < 48; t += 0.8) {
        const A = await frame(t, false), B = await frame(t, true), o = A.log.find((e: any) => e.k === 'opening').b;
        const walkers = A.log.filter((e: any) => e.k === 'walker' && e.b[4] >= 0), now = new Map<number, number[]>(walkers.map((e: any) => [e.b[5], e.b])), on = (b: number[]) => b[2] > most && b[0] < W - most;
        if (was) { for (const [n, b] of was) { const q = now.get(n); if (on(b) && !q) bad.push(`walker ${n} vanished at ${b[0].toFixed(0)}, ${t.toFixed(1)} s`); else if (q && on(b) && Math.abs(q[0] - b[0]) > most) bad.push(`walker ${n} jumped, ${t.toFixed(1)} s`); } for (const [n, b] of now) if (!was.has(n) && on(b)) bad.push(`walker ${n} came from nowhere at ${b[0].toFixed(0)}, ${t.toFixed(1)} s`); } was = now;
        for (const wk of walkers) {
          const [l, tp, rr, bb] = wk.b; let area = 0, diff = 0;
          for (let i = 0; i < A.px.length; i += 4) { const X = (A.L + ((i / 4) % A.W) + 0.5) / d, Y = (A.T + Math.floor(i / 4 / A.W) + 0.5) / d;
            if (X < l || X > rr || Y < tp || Y > bb || !inside(o, X, Y)) continue; area++;
            if (Math.max(Math.abs(A.px[i] - B.px[i]), Math.abs(A.px[i + 1] - B.px[i + 1]), Math.abs(A.px[i + 2] - B.px[i + 2])) > 3) diff++; }
          // a real overlap (not a corner graze): the walker shows there
          if (area * d * d > 400) { passes++; seen.push(diff); }
        }
      }
      w.__streetT = undefined; w.__streetNoPeople = false; ok({ seen, passes, bad });
    }), id);
    // busy stops: whoever is on the screen in one picture is there in the next (he may go or come only over an edge of the screen)
    expect(r.bad.slice(0, 5), `${id}: nobody is left out`).toEqual([]);
    // he shows there unless something drawn in front (dash, poles, conductor, bulkhead) covers him whole at that moment
    if (r.seen.length) { const shown = r.seen.filter((f) => f > 20).length;
      expect(shown / r.seen.length, `${id}: walkers crossing the opening show through it (${shown} of ${r.seen.length})`).toBeGreaterThanOrEqual(0.5);
      expect(Math.max(...r.seen), `${id}: one shows clearly`).toBeGreaterThan(200); }
    passes += r.passes;
  }
  expect(passes, 'people do pass behind the platform (the check is not vacuous)').toBeGreaterThan(0);
});
