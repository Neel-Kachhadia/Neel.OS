import { test, expect, type Page } from '@playwright/test';

// The tram between cases: half a screen of ride to the case's building (title card on its signboard), then the iris on its door.
// The Cases menu, hash links and section URLs land in the opened room, never on the ride.
const iris = (p: Page, id: string) => p.evaluate((id) => parseFloat(getComputedStyle(document.getElementById(id)!).getPropertyValue('--iris')), id);
const at = (p: Page, id: string, k: number) => p.evaluate(([id, k]) => scrollTo(0, document.getElementById(id as string)!.offsetTop + innerHeight * (k as number)), [id, k] as const);

test('direct jumps land in the opened room', async ({ page }) => {
  await page.goto('/#fleetright');
  await expect.poll(() => iris(page, 'fleetright')).toBe(1);
  await page.goto('/kavachpay');
  await expect.poll(() => iris(page, 'kavachpay')).toBe(1);
  // the Cases menu
  await page.locator('.menu summary').click(); await page.locator('.menu a[href="/#neurofin"]').click();
  await expect.poll(() => iris(page, 'neurofin')).toBe(1);
  expect(await page.evaluate(() => (scrollY - document.getElementById('neurofin')!.offsetTop) / innerHeight)).toBeGreaterThan(1.29);
});

test('the ride: the sign on the building, the iris shut; then the door opens', async ({ page }) => {
  await page.goto('/?tier=mid');
  await at(page, 'inferscale', 0.25); // waits polled: a loaded machine can take more than a frame
  await expect.poll(() => iris(page, 'inferscale')).toBe(0);
  await expect(page.locator('#inferscale .iris canvas')).toHaveCount(1);
  const vw = page.viewportSize()!.width;
  await expect.poll(async () => { const b = await page.locator('#inferscale .tc-board').boundingBox(); return Math.abs(b!.x + b!.width / 2 - vw / 2); }).toBeLessThan(vw * 0.2); // nearly arrived
  await at(page, 'inferscale', 0.9);
  await expect.poll(() => iris(page, 'inferscale')).toBeGreaterThan(0.3); expect(await iris(page, 'inferscale')).toBeLessThan(0.7);
  await at(page, 'inferscale', 1.35);
  await expect.poll(() => iris(page, 'inferscale')).toBe(1);
});

test('Still: the building drawn once, then a cut', async ({ page }) => {
  await page.goto('/?tier=lite');
  for (const [k, want] of [[0.6, 0], [0.8, 1]] as const) { await at(page, 'artc', k); await expect.poll(() => iris(page, 'artc')).toBe(want); } // polled: a loaded machine can take more than a frame
});

// Never a blank street: a fast scroll or a jump can reach a stop before its painting is ready; the quick sketch of the same street
// must be there from the first frame (then the painting crossfades over it).
const look = (p: Page, id: string) => p.evaluate((id) => new Promise<{ colours: number; rows: number; ready: boolean[] }>((ok) => requestAnimationFrame(() => requestAnimationFrame(() => {
  const c = document.querySelector<HTMLCanvasElement>(`#${id} .iris canvas`), ready = [...((window as any).__engine?.painted?.values() ?? [])].map((P: any) => P.ready);
  if (!c || !c.width) return ok({ colours: 0, rows: 0, ready });
  const x = c.getContext('2d')!, d = x.getImageData(0, 0, c.width, c.height).data, seen = new Set<number>(); let rows = 0;
  for (let j = 1; j < 24; j++) { const y = Math.floor((c.height * j) / 24), row = new Set<number>();
    for (let i = 1; i < 40; i++) { const k = (y * c.width + Math.floor((c.width * i) / 40)) * 4, q = ((d[k] >> 4) << 8) | ((d[k + 1] >> 4) << 4) | (d[k + 2] >> 4); seen.add(q); row.add(q); }
    if (row.size >= 3) rows++; }
  ok({ colours: seen.size, rows, ready });
}))), id);

test('fast scroll and jumps: the street is never blank, sketch first, painting after', async ({ page }) => {
  await page.goto('/?tier=mid');
  await page.waitForFunction(() => (window as any).__engine?.stages?.length > 0 && (window as any).__engine.frames.length > 2);
  let sketched = 0;
  for (const id of ['artc', 'fleetright', 'bharatterminal', 'neurofin']) {
    await at(page, id, 0.15); // straight from wherever we were, no approach: the painting cannot be ready yet
    const r = await look(page, id);
    expect(r.colours, `${id}: colours in the first frame`).toBeGreaterThanOrEqual(8);
    expect(r.rows, `${id}: rows with detail`).toBeGreaterThanOrEqual(8);
    if (r.ready.includes(false)) sketched++;
  }
  expect(sketched, 'at least one stop was reached before its painting was ready').toBeGreaterThan(0);
  // the Cases menu lands in the room; scrolling back up from there shows the ride at once, never blank
  await page.locator('.menu summary').click(); await page.locator('.menu a[href="/#kavachpay"]').click();
  await expect.poll(() => iris(page, 'kavachpay')).toBe(1);
  await at(page, 'kavachpay', 0.2);
  const r = await look(page, 'kavachpay');
  expect(r.colours).toBeGreaterThanOrEqual(8); expect(r.rows).toBeGreaterThanOrEqual(8);
  // and the painting arrives
  await expect.poll(async () => (await look(page, 'kavachpay')).ready.includes(true), { timeout: 10000 }).toBe(true);
  await page.waitForTimeout(500); const done = await look(page, 'kavachpay'); expect(done.colours).toBeGreaterThanOrEqual(r.colours);
});
