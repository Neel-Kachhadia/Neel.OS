import { test, expect } from '@playwright/test';

// The doors on the street (lib/street.ts), from what each frame drew, in order (window.__streetLog):
// - no pedestrian (passer-by, cast or the Investigator on the pavement) is drawn under a building door layer (leaves, its light, the
//   bank's grille): doors come first, people after. The Investigator stepping in is the one drawn in the doorway, by design.
// - the tram door's leaves stay inside the tram's body (never past its bottom edge) and never cover a wheel.
// - the tram stands on exactly one truck with two wheels, on the rail (the wheels' bottoms on it), clear of the door; each wheel about a
//   quarter of the body's height across, at least its lower half below the body, the skirt just above its top (a small gap only).
// - a long car: five or more saloon windows; the truck centred under the saloon (within 3% of its length); the doorway at least 1.4
//   times the Investigator's shoulders; the ad inside the saloon's red lower panel, centred along it.
// - the whole tram (both ends with their hoods and lifeguards, the truck, both wheels) is inside the frame, with 5-8% of the width clear
//   on the left; the roof's near edge is one line the full length that turns onto the front end at exactly its height; the front
//   face's top edge at 12 degrees or less.
// - sized against the people: rail to roof edge 1.6-1.8 standing pedestrians, nobody behind the tram above its roof edge, the
//   Investigator one size throughout (riding, stepping down, on the pavement).
// Every stop, through the whole arrival.
const STOPS = ['artc', 'inferscale', 'fleetright', 'kavachpay', 'bharatterminal', 'neurofin'];
const POINTS = [0, 0.1, 0.16, 0.2, 0.28, 0.38, 0.5, 0.7, 0.85, 0.9, 0.95, 1];
type Entry = { k: string; b: number[] };
const meets = (a: number[], b: number[]) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 0.5 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 0.5;
const inside = (a: number[], b: number[]) => a[0] >= b[0] - 0.5 && a[1] >= b[1] - 0.5 && a[2] <= b[2] + 0.5 && a[3] <= b[3] + 0.5;

test('doors: nobody drawn under a building door; the tram door inside its body, clear of the wheels; one truck on the rail, clear of the door; the whole tram in frame, one roof line; sized against the people', async ({ page }) => {
  test.setTimeout(150000);
  await page.addInitScript(() => { (window as any).__streetLog = true; });
  await page.goto('/?tier=mid');
  await page.waitForFunction(() => (window as any).__engine?.stages?.length > 0);
  const at = (id: string, k: number) => page.evaluate(([id, k]) => scrollTo(0, document.getElementById(id as string)!.offsetTop + innerHeight * (k as number)), [id, k] as const);
  for (const id of STOPS) {
    await at(id, -0.3); await at(id, 0.1); let who: number | undefined;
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
      for (const d of log.filter((e) => e.k === 'tram-door')) {
        expect(inside(d.b, body), `${where}: the tram door ${d.b.map(Math.round)} inside the body ${body.map(Math.round)}`).toBe(true);
        for (const w of wheels) expect(meets(d.b, w.b), `${where}: the tram door over a wheel`).toBe(false);
      }
      const rail = log.find((e) => e.k === 'rail')!.b[1], trucks = log.filter((e) => e.k === 'truck'), doors = log.filter((e) => e.k === 'tram-door');
      expect(trucks.length, `${where}: one truck`).toBe(1); expect(wheels.length, `${where}: two wheels`).toBe(2);
      for (const w of wheels) {
        expect(Math.abs(w.b[3] - rail), `${where}: a wheel on the rail`).toBeLessThan(0.5);
        const D = w.b[3] - w.b[1], h = log.find((e) => e.k === 'size')!.b[0];
        expect(D / h, `${where}: a wheel about a quarter of the body's height`).toBeGreaterThan(0.22); expect(D / h).toBeLessThan(0.28);
        expect((rail - body[3]) / D, `${where}: at least the lower half of a wheel below the body`).toBeGreaterThanOrEqual(0.5);
        expect(w.b[1] - body[3], `${where}: the skirt just above the wheel's top (a small gap only)`).toBeGreaterThanOrEqual(-0.5); expect((w.b[1] - body[3]) / h).toBeLessThan(0.06);
      }
      expect(log.filter((e) => e.k === 'window').length, `${where}: five or more saloon windows`).toBeGreaterThanOrEqual(5);
      const t = trucks[0].b;
      // the truck centred under the saloon (equal overhang at both ends, the platform left out); the doorway wide enough for him
      const sal = log.find((e) => e.k === 'saloon')!.b, dwy = log.find((e) => e.k === 'doorway')!.b, sho = log.find((e) => e.k === 'shoulder')!.b[0];
      expect(Math.abs((t[0] + t[2]) / 2 - (sal[0] + sal[1]) / 2) / (sal[1] - sal[0]), `${where}: the truck centred under the saloon`).toBeLessThanOrEqual(0.03);
      expect((dwy[1] - dwy[0]) / sho, `${where}: the doorway at least 1.4x the Investigator's shoulders`).toBeGreaterThanOrEqual(1.4);
      // the ad on the red lower panel of the saloon, inside it, centred along it
      const panel = log.find((e) => e.k === 'panel')!.b, ad = log.find((e) => e.k === 'ad')?.b; // (the ad is painted with the tram: none until its painting is ready)
      if (ad) expect(ad[0] - panel[0] >= 1 && ad[1] - panel[1] >= 1 && panel[2] - ad[2] >= 1 && panel[3] - ad[3] >= 1, `${where}: the ad board ${ad.map(Math.round)} on the red panel ${panel.map(Math.round)}, red showing all round`).toBe(true);
      if (ad) expect(Math.abs((ad[0] + ad[2]) / 2 - (panel[0] + panel[2]) / 2)).toBeLessThan(1);
      const txt = log.find((e) => e.k === 'adtext')?.b;
      if (txt && ad) expect(Math.abs((txt[0] - ad[0]) - (ad[2] - txt[2])), `${where}: the lettering's left and right gaps equal`).toBeLessThanOrEqual(2);
      expect(Math.abs(t[3] - rail), `${where}: the truck on the rail`).toBeLessThan(0.5);
      for (const d of doors) expect(t[2] <= d.b[0] || t[0] >= d.b[2], `${where}: the truck ${t.map(Math.round)} clear of the door ${d.b.map(Math.round)}`).toBe(true);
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
      if (a < 0.84) for (const q of log.filter((e) => e.k === 'investigator' || e.k === 'investigator-ride')) (who ??= q.b[3] - q.b[1], expect(q.b[3] - q.b[1], `${where}: the Investigator one size throughout (riding, stepping down, crossing; he steps back a little into the doorway after 0.84)`).toBeCloseTo(who, 1));
    }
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
  await at(0.2 + 0.7 * 0.3); // stopped, the door open: the body still (no sway), the wheels at rest
  await expect.poll(() => page.evaluate((id) => parseFloat(getComputedStyle(document.getElementById(id)!).getPropertyValue('--arrive')), id)).toBeCloseTo(0.3, 2);
  // snapshot the finished frame, then restart the fade 200 ms in (its midpoint) and compare two frames later
  const r = await page.evaluate((id) => new Promise<{ fade: number; tram: number; street: number }>((ok) => {
    const P = [...(window as any).__engine.painted.entries()].find(([k]: [string]) => k.startsWith(id + '|'))[1];
    const two = (f: () => void) => requestAnimationFrame(() => requestAnimationFrame(f));
    two(() => {
      const c = document.querySelector<HTMLCanvasElement>(`#${id} .iris canvas`)!, x = c.getContext('2d')!, d = c.width / P.W, A = x.getImageData(0, 0, c.width, c.height).data;
      P.readyAt = performance.now() - 200;
      two(() => {
        const B = x.getImageData(0, 0, c.width, c.height).data, fade = P.log.find((e: any) => e.k === 'fade').b[0];
        const body = P.log.find((e: any) => e.k === 'tram').b, wheels = P.log.filter((e: any) => e.k === 'wheel').map((e: any) => e.b);
        const inTram = (px: number, py: number) => (px >= body[0] + 2 && px <= body[2] - 2 && py >= body[1] + 2 && py <= body[3] - 2)
          || wheels.some((w: number[]) => Math.hypot(px - (w[0] + w[2]) / 2, py - (w[1] + w[3]) / 2) < ((w[2] - w[0]) / 2) * 0.6); // inside the rim: a wheel's anti-aliased edge blends with the rail painted under it
        let tn = 0, td = 0, sn = 0, sd = 0;
        for (let j = 0; j < c.height; j += 2) for (let i = 0; i < c.width; i += 2) {
          const k = (j * c.width + i) * 4, diff = Math.max(Math.abs(A[k] - B[k]), Math.abs(A[k + 1] - B[k + 1]), Math.abs(A[k + 2] - B[k + 2])) > 3;
          if (inTram(i / d, j / d)) { tn++; if (diff) td++; } else { sn++; if (diff) sd++; }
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
// stop, four points of the arrival. Also: the entrance open while the tram is stopped (its centre dark) and shut while it moves; the ad
// board in its own colour (neighbouring stops differ), lettered at 10 px or more in full at 4.5:1 or more, its text in the page for
// screen readers.
test('the tram hides everything behind it; its ad panel reads', async ({ page }) => {
  test.setTimeout(150000);
  await page.addInitScript(() => { (window as any).__streetLog = true; });
  await page.goto('/?tier=mid');
  await page.waitForFunction(() => (window as any).__engine?.stages?.length > 0);
  const at = (id: string, k: number) => page.evaluate(([id, k]) => scrollTo(0, document.getElementById(id as string)!.offsetTop + innerHeight * (k as number)), [id, k] as const);
  const boards: string[] = [];
  for (const id of STOPS) {
    await at(id, -0.3); await at(id, 0.1);
    await page.waitForFunction((id) => [...(window as any).__engine.painted.entries()].some(([k, P]: [string, any]) => k.startsWith(id + '|') && P.ready && performance.now() - P.readyAt > 600), id, { timeout: 30000 });
    // closed while the tram moves: mid-ride the left leaf (between its seam and its hinge) is the door's red
    await at(id, -0.2);
    const moving = await page.evaluate((id) => new Promise<number[]>((ok) => requestAnimationFrame(() => requestAnimationFrame(() => { const w = window as any, P = [...w.__engine.painted.entries()].find(([k]: [string]) => k.startsWith(id + '|'))[1], c = document.querySelector<HTMLCanvasElement>(`#${id} .iris canvas`)!, d = c.width / P.W;
      const dw = P.log.find((e: any) => e.k === 'doorway').b, td = P.log.find((e: any) => e.k === 'tram-door').b, k = (Math.round(((td[1] + td[3]) / 2) * d) * c.width + Math.round((dw[0] + (dw[1] - dw[0]) * 0.27) * d)) * 4, D = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data; ok([D[k], D[k + 1], D[k + 2]]); }))), id);
    expect(moving[0] - moving[1], `${id}: the door ${moving} closed (red) while the tram moves`).toBeGreaterThan(30);
    await expect(page.locator(`#${id} p.sr`)).toContainText('advertisement');
    expect(await page.evaluate((id) => !![...(window as any).__engine.painted.entries()].find(([k]: [string]) => k.startsWith(id + '|'))[1].adBox, id), `${id}: the ad painted`).toBe(true);
    for (const a of [0, 0.3, 0.5, 0.9]) {
      await at(id, 0.2 + 0.7 * a);
      await expect.poll(() => page.evaluate((id) => parseFloat(getComputedStyle(document.getElementById(id)!).getPropertyValue('--arrive')), id)).toBeCloseTo(a, 2);
      const r = await page.evaluate((id) => new Promise<{ n: number; bad: number[][]; adPx: number; adLines: number; door: number[]; board: number[]; red: number[]; col: number[] }>((ok) => {
        const w = window as any, P = [...w.__engine.painted.entries()].find(([k]: [string]) => k.startsWith(id + '|'))[1];
        const grab = (plain: boolean, f: (d: Uint8ClampedArray, c: HTMLCanvasElement) => void) => { w.__streetPlain = plain; w.__engine.stages.forEach((s: any) => (s.streetKey = '')); requestAnimationFrame(() => requestAnimationFrame(() => { const c = document.querySelector<HTMLCanvasElement>(`#${id} .iris canvas`)!; f(c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data, c); })); };
        grab(false, (A) => grab(true, (B, c) => {
          w.__streetPlain = false; w.__engine.stages.forEach((s: any) => (s.streetKey = ''));
          const d = c.width / P.W, polys = P.log.filter((e: any) => e.k === 'outline').map((e: any) => e.b);
          const inPoly = (p: number[], px: number, py: number) => { let o = false; for (let i = 0, j = p.length / 2 - 1; i < p.length / 2; j = i++) { const [xi, yi, xj, yj] = [p[2 * i], p[2 * i + 1], p[2 * j], p[2 * j + 1]]; if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) o = !o; } return o; };
          const inside = (px: number, py: number) => [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]].every(([ox, oy]) => polys.some((p: number[]) => inPoly(p, px + ox, py + oy)));
          let n = 0; const bad: number[][] = [];
          for (let j = 0; j < c.height; j += 2) for (let i = 0; i < c.width; i += 2) { const X = i / d, Y = j / d; if (!inside(X, Y)) continue; n++; const k = (j * c.width + i) * 4;
            if (Math.max(Math.abs(A[k] - B[k]), Math.abs(A[k + 1] - B[k + 1]), Math.abs(A[k + 2] - B[k + 2])) > 3 && bad.length < 5) bad.push([Math.round(X), Math.round(Y)]); }
          const at2 = (X: number, Y: number) => { const k = (Math.round(Y * d) * c.width + Math.round(X * d)) * 4; return [A[k], A[k + 1], A[k + 2]]; };
          const dw = P.log.find((e: any) => e.k === 'doorway').b, td = P.log.find((e: any) => e.k === 'tram-door').b, ab = P.log.find((e: any) => e.k === 'ad').b, pn = P.log.find((e: any) => e.k === 'panel').b;
          ok({ n, bad, adPx: P.adPx, adLines: P.adLines, door: at2((dw[0] + dw[1]) / 2, (td[1] + td[3]) / 2), board: at2(ab[0] + (ab[3] - ab[1]) * 0.12 + 1, (ab[1] + ab[3]) / 2), red: at2((pn[0] + ab[0]) / 2, (pn[1] + pn[3]) / 2), col: P.adCol });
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
      // the entrance open while the tram is stopped (he has stepped down from 0.45): its centre dark, not the door's red
      if (a >= 0.5) expect(lum(r.door) < 0.06 && r.door[0] - r.door[1] < 30, `${id} at ${a}: the doorway's centre ${r.door} dark (open)`).toBe(true);
    }
  }
  // neighbouring stops carry boards of different colours
  for (let i = 1; i < STOPS.length; i++) expect(boards.filter((_, j) => j % 4 === 0)[i], `${STOPS[i - 1]} -> ${STOPS[i]}: different board colours`).not.toBe(boards.filter((_, j) => j % 4 === 0)[i - 1]);
});

// A stopped tram always shows its doors open. "Ride the tram" lands at Case No. 1's stop, the end of its ride, without a scroll: the
// doorway's centre dark (the interior; window.__streetNoRider leaves out the Investigator, who waits there), and with him in it no
// closed-door red across the opening; his step-down still to come. Each stop's section URL and its Cases menu link land in the
// opened room, past the tram (the arrival skipped; tests/tram.spec.ts).
test('the tram lands stopped with its doors open; jumps open the room', async ({ page }) => {
  test.setTimeout(240000);
  const look = (id: string) => page.evaluate((id) => {
    const w = window as any, P = [...w.__engine.painted.entries()].find(([k]: [string]) => k.startsWith(id + '|'))[1], c = document.querySelector<HTMLCanvasElement>(`#${id} .iris canvas`)!, d = c.width / P.W;
    const D = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data, px = (X: number, Y: number) => { const k = (Math.round(Y * d) * c.width + Math.round(X * d)) * 4; return [D[k], D[k + 1], D[k + 2]]; };
    const dw = P.log.find((e: any) => e.k === 'doorway').b, lv = P.log.filter((e: any) => e.k === 'tram-door').map((e: any) => e.b), my = (lv[0][1] + lv[0][3]) / 2;
    const row: number[][] = []; for (let X = dw[0] + 1; X < dw[1] - 1; X++) row.push(px(X, my));
    return { centre: px((dw[0] + dw[1]) / 2, my), row, leaf: Math.max(...lv.map((b: number[]) => b[2] - b[0])) / ((dw[1] - dw[0]) / 2), arrive: parseFloat(getComputedStyle(document.getElementById(id)!).getPropertyValue('--arrive')) };
  }, id);
  const lum = (c: number[]) => { const f = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const ride = async (rider: boolean) => {
    await page.goto('/'); await page.waitForTimeout(800);
    await page.locator('.ticket-ride').click();
    await page.waitForFunction(() => { const v = parseFloat(getComputedStyle(document.getElementById('artc')!).getPropertyValue('--arrive')); return v >= 0 && Math.abs(document.getElementById('artc')!.getBoundingClientRect().top + innerHeight * 0.2 + 2) < 2; }, null, { timeout: 15000 });
    await page.waitForFunction(() => [...(window as any).__engine.painted.entries()].some(([k, P]: [string, any]) => k.startsWith('artc|') && P.ready && performance.now() - P.readyAt > 1500), null, { timeout: 30000 });
    await page.waitForTimeout(300);
    const r = await look('artc');
    expect(r.arrive, 'Ride the tram: landed at the stop, his step-down still to come').toBeLessThan(0.05);
    expect(r.leaf, 'Ride the tram: the leaves folded back').toBeLessThan(0.25);
    if (!rider) expect(lum(r.centre) < 0.06 && r.centre[0] - r.centre[1] < 30, `Ride the tram: the doorway's centre ${r.centre} dark`).toBe(true);
    else expect(r.row.filter((c) => c[0] - c[1] > 60 && c[0] - c[2] > 50).length / r.row.length, 'Ride the tram: no closed-door red across the doorway').toBeLessThan(0.1);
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
    await page.locator('.topnav .menu summary').click(); await page.locator(`.topnav .menu a[href="/#${id}"]`).click(); await room(id);
  }
});
