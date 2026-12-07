import { test, expect } from '@playwright/test';

// The doors on the street (lib/street.ts), from what each frame drew, in order (window.__streetLog):
// - no pedestrian (passer-by, cast or the Investigator on the pavement) is drawn under a building door layer (leaves, its light, the
//   bank's grille): doors come first, people after. The Investigator stepping in is the one drawn in the doorway, by design.
// - the tram door's leaves stay inside the tram's body (never past its bottom edge) and never cover a wheel.
// - the tram stands on two trucks, each on the rail (its wheels' bottoms on it) and fully clear of the door.
// Every stop, through the whole arrival.
const STOPS = ['artc', 'inferscale', 'fleetright', 'kavachpay', 'bharatterminal', 'neurofin'];
const POINTS = [0, 0.1, 0.16, 0.2, 0.28, 0.38, 0.5, 0.7, 0.85, 0.9, 0.95, 1];
type Entry = { k: string; b: number[] };
const meets = (a: number[], b: number[]) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 0.5 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 0.5;
const inside = (a: number[], b: number[]) => a[0] >= b[0] - 0.5 && a[1] >= b[1] - 0.5 && a[2] <= b[2] + 0.5 && a[3] <= b[3] + 0.5;

test('doors: nobody drawn under a building door; the tram door inside its body, clear of the wheels; both trucks on the rail, clear of the door', async ({ page }) => {
  test.setTimeout(150000);
  await page.addInitScript(() => { (window as any).__streetLog = true; });
  await page.goto('/?tier=mid');
  await page.waitForFunction(() => (window as any).__engine?.stages?.length > 0);
  const at = (id: string, k: number) => page.evaluate(([id, k]) => scrollTo(0, document.getElementById(id as string)!.offsetTop + innerHeight * (k as number)), [id, k] as const);
  for (const id of STOPS) {
    await at(id, -0.3); await at(id, 0.1);
    for (const a of POINTS) {
      await at(id, 0.2 + 0.7 * a);
      await expect.poll(() => page.evaluate((id) => parseFloat(getComputedStyle(document.getElementById(id)!).getPropertyValue('--arrive')), id)).toBeCloseTo(a, 2);
      const log: Entry[] = await page.evaluate((id) => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => {
        const e = [...(window as any).__engine.painted.entries()].find(([k]: [string]) => k.startsWith(id + '|')); ok(e?.[1].log ?? []);
      }))), id);
      const where = `${id} at ${a}`;
      expect(log.some((e) => e.k === 'tram'), `${where}: a frame was logged`).toBe(true);
      log.forEach((p, i) => { if (p.k === 'person' || p.k === 'investigator') log.slice(i + 1).forEach((d) => expect(d.k === 'door' && meets(p.b, d.b), `${where}: a pedestrian under a door layer`).toBe(false)); });
      const body = log.find((e) => e.k === 'tram')!.b, wheels = log.filter((e) => e.k === 'wheel');
      for (const d of log.filter((e) => e.k === 'tram-door')) {
        expect(inside(d.b, body), `${where}: the tram door ${d.b.map(Math.round)} inside the body ${body.map(Math.round)}`).toBe(true);
        for (const w of wheels) expect(meets(d.b, w.b), `${where}: the tram door over a wheel`).toBe(false);
      }
      for (const w of wheels) expect(w.b[1] < body[3] && w.b[3] > body[3], `${where}: a wheel's top tucks under the body's bottom edge`).toBe(true);
      const rail = log.find((e) => e.k === 'rail')!.b[1], trucks = log.filter((e) => e.k === 'truck'), doors = log.filter((e) => e.k === 'tram-door');
      expect(trucks.length, `${where}: two trucks`).toBe(2);
      for (const w of wheels) expect(Math.abs(w.b[3] - rail), `${where}: a wheel on the rail`).toBeLessThan(0.5);
      for (const t of trucks) {
        expect(Math.abs(t.b[3] - rail), `${where}: a truck on the rail`).toBeLessThan(0.5);
        for (const d of doors) expect(t.b[2] <= d.b[0] || t.b[0] >= d.b[2], `${where}: a truck ${t.b.map(Math.round)} clear of the door ${d.b.map(Math.round)}`).toBe(true);
      }
    }
  }
});
