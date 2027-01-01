import { test, expect, type Page } from '@playwright/test';

// The navbar never covers a scene's signs: every painted sign, board heading and lettered plate (anchors.signs, read from the
// painting's mockup by scripts/sign-anchors.mjs) and the case's title board at its tram stop stay clear of the bar's box, at every
// stop and in every room, on both widths.
test.beforeEach(async ({ page }) => { await page.addInitScript(() => { (window as unknown as { __streetSnap: boolean }).__streetSnap = true; }); });
const ROOMS = ['artc', 'inferscale', 'fleetright', 'kavachpay', 'bharatterminal', 'neurofin'];
const at = (p: Page, id: string, k: number) => p.evaluate(([id, k]) => { const s = document.getElementById(id as string)!; scrollTo(0, s.offsetTop + innerHeight * (s.matches('.whole') && k as number > 2 ? 1.55 : k as number)); }, [id, k] as const);
type Box = { x: number; y: number; r: number; b: number };
const hits = (a: Box, n: Box) => Math.min(a.r, n.r) - Math.max(a.x, n.x) > 0.5 && Math.min(a.b, n.b) - Math.max(a.y, n.y) > 0.5;

/** The painted signs of a room, where they are on screen now: a probe at each corner inside the camera layer, so the stage's and the
 *  camera's transforms are both taken into account. Only what is on screen and not under the room's panel counts. */
const signs = (p: Page, id: string) => p.evaluate((id) => {
  const e = (window as unknown as { __engine: { stages: { scene: string; map: { p: (q: number[]) => [number, number] }; vr: { anchors: Record<string, unknown> }; camEl: HTMLElement }[] } }).__engine;
  const s = e.stages.find((x) => x.scene === id)!, all = (s.vr.anchors.signs as number[][][]) ?? [];
  // the lettering, not the plate round it: a quad that holds another one is that one's plate
  const bb = (q: number[][]) => [Math.min(...q.map((p) => p[0])), Math.min(...q.map((p) => p[1])), Math.max(...q.map((p) => p[0])), Math.max(...q.map((p) => p[1]))], q = all.filter((a) => !all.some((b) => { const [A, B] = [bb(a), bb(b)]; return a !== b && A[0] < B[0] && A[1] < B[1] && A[2] > B[2] && A[3] > B[3]; }));
  const panel = document.querySelector<HTMLElement>(`#${id} > .panel`), cut = panel && panel.style.clipPath.startsWith('inset(') ? parseFloat(panel.style.clipPath.slice(6)) + panel.getBoundingClientRect().top : innerHeight, left = panel && innerWidth > innerHeight ? panel.getBoundingClientRect().right : 0; // (what lies behind a desktop panel is not on show)
  const probe = (pt: number[]) => { const [x, y] = s.map.p(pt), d = document.createElement('i'); d.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:0;height:0`; s.camEl.appendChild(d); const b = d.getBoundingClientRect(); d.remove(); return [b.left, b.top]; };
  return { total: q.length, boxes: q.map((quad) => { const c = quad.map(probe), xs = c.map((v) => v[0]), ys = c.map((v) => v[1]); return { x: Math.min(...xs), y: Math.min(...ys), r: Math.max(...xs), b: Math.max(...ys) }; })
    .filter((b) => b.r > left && b.x < innerWidth && b.b > 0 && b.y < Math.min(innerHeight, cut)) };
}, id);
const navBox = (p: Page) => p.evaluate(() => { const b = document.querySelector('.topnav')!.getBoundingClientRect(); return { x: b.left, y: b.top, r: b.right, b: b.bottom }; });

test('the menu is the low wooden sill, along the whole foot of the screen', async ({ page }) => {
  await page.goto('/');
  const s = await page.evaluate(() => { const n = document.querySelector<HTMLElement>('.topnav')!, c = getComputedStyle(n); return { h: n.offsetHeight, foot: innerHeight - n.getBoundingClientRect().bottom, w: n.offsetWidth - document.documentElement.clientWidth, bg: c.backgroundColor, blur: c.backdropFilter || (c as unknown as { webkitBackdropFilter: string }).webkitBackdropFilter }; });
  expect(s.h).toBeLessThanOrEqual(page.viewportSize()!.width < 600 ? 88 : 56); expect(Math.abs(s.foot)).toBeLessThan(1); expect(s.w).toBe(0);
});

for (const id of ROOMS) test(`${id}: no sign or title under the navbar, at its stop and in the room`, async ({ page }, info) => {
  test.setTimeout(60000);
  const phone = info.project.name === 'mobile-390';
  await page.goto('/');
  // the stop: the tram at the case's building, its title board on the signboard
  await at(page, id, 0.2); await page.waitForTimeout(500);
  const nav = await navBox(page);
  const board = await page.evaluate((id) => [...document.querySelectorAll(`#${id} .tc-board > *`)].map((e) => { const b = e.getBoundingClientRect(); return { t: e.textContent, x: b.left, y: b.top, r: b.right, b: b.bottom }; }).filter((b) => b.r > b.x), id);
  expect(board.length).toBeGreaterThan(0);
  for (const b of board) expect.soft(hits(b, nav), `${id} stop: "${b.t}" under the navbar`).toBe(false);
  // the room
  if (phone && await page.locator(`#${id} .bench`).count()) await page.locator(`#${id} .bench`).evaluate((b) => scrollTo(0, scrollY + b.getBoundingClientRect().top - innerHeight * 0.42));
  else await at(page, id, 2.5);
  await expect(page.locator(`#${id} [data-stage]`)).toHaveAttribute('data-loaded', 'on', { timeout: 20000 });
  await page.waitForTimeout(900);
  const r = await signs(page, id), nav2 = await navBox(page);
  expect(r.total, 'the painting lists its signs').toBeGreaterThan(0);
  for (const b of r.boxes) expect.soft(hits(b, nav2), `${id} room: a sign at ${Math.round(b.x)},${Math.round(b.y)}-${Math.round(b.r)},${Math.round(b.b)} under the navbar ${JSON.stringify(nav2)}`).toBe(false);
});

// the desktop windows people have; on a very short or ultra-wide one the room's event stays whole and a sign may pass behind the menu
for (const [w, h] of [[1024, 740], [1280, 720], [1440, 810], [1920, 1080], [2560, 1440]]) test(`rooms at ${w}x${h}: no sign under the navbar`, async ({ page }, info) => {
  test.skip(info.project.name === 'mobile-390', 'desktop sizes');
  test.setTimeout(90000);
  await page.setViewportSize({ width: w, height: h }); await page.goto('/');
  for (const id of ROOMS) {
    await at(page, id, 2.5);
    await expect(page.locator(`#${id} [data-stage]`)).toHaveAttribute('data-loaded', 'on', { timeout: 20000 });
    await page.waitForTimeout(700);
    const r = await signs(page, id), nav = await navBox(page);
    for (const b of r.boxes) expect.soft(hits(b, nav), `${id} at ${w}x${h}: a sign at ${Math.round(b.x)},${Math.round(b.y)}-${Math.round(b.r)},${Math.round(b.b)} under the navbar`).toBe(false);
  }
});
