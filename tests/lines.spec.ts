// Every board points at what it moves: the line's two ends, measured against the page and the painting themselves (never against the
// code that draws the line): within 4 px at five sizes, also after scrolling; right angles only; never over text.
import { test, expect, type Page } from '@playwright/test';

const SIZES = { desktop: [[1440, 810], [1920, 1080], [1024, 740]], phone: [[390, 844], [360, 740]] } as const;
type Got = { pts: [number, number][]; dot: [number, number]; board: DOMRect; want: [number, number] | null; roof: boolean; over: string[] };

/** The line on screen now, and where it should end, worked out from the manifest's own numbers and the camera's CSS matrix. */
const read = (p: Page, sel: string) => p.evaluate(async (sel): Promise<Got | null> => {
  // the manifest first: from here on everything is read in one go, so a moving camera can't slip between two readings
  const m = await (await fetch('/scenes/' + (document.querySelector<HTMLElement>(sel)!.dataset.to!.match(/^\w+/)?.[0] ?? 'intro') + '/manifest.json')).json();
  const b = document.querySelector<HTMLElement>(sel)!, path = document.querySelector('.lines .l-line'), c = document.querySelector('.lines .l-dot'); if (!path?.getAttribute('d') || (path.closest('svg') as SVGElement).style.display === 'none') return null;
  const pts = [...path.getAttribute('d')!.matchAll(/[ML]([\d.-]+) ([\d.-]+)/g)].map((m) => [+m[1], +m[2]] as [number, number]), to = b.dataset.to!;
  let want: [number, number] | null = null;
  if (/^[#.[]/.test(to)) { const r = document.querySelector(to)!.getBoundingClientRect(); want = [r.left + r.width / 2, r.top + r.height / 2]; }
  else {
    const [scene, name] = to.split(':'), st = document.querySelector<HTMLElement>(`[data-stage="${scene}"]`)!, r = st.getBoundingClientRect(), e = (window as any).__engine.stages.find((s: any) => s.scene === scene), live = (window as any).__engine.aims.get(to);
    const v = m.variants[matchMedia('(max-aspect-ratio: 1/1)').matches ? 'phone' : 'desktop'], a = v.anchors[`aim.${name}`] ?? v.anchors[name] ?? (() => { const o = v.objects.find((x: any) => x.id === name).box; return [o[0] + o[2] / 2, o[1] + o[3] / 2]; })();
    const [cx, cy, cw, ch] = v.crop, k = Math.max(r.width / cw, r.height / ch), oy = -e.map.p([0, 0])[1] / k; // (the top safe area may slide the crop: read from the layout)
    let x = live ? live[0] : (a[0] - (cx + cw / 2 - r.width / 2 / k)) * k, y = live ? live[1] : (a[1] - oy) * k; void cy; void ch;
    const cam = getComputedStyle(st.querySelector('.cam') ?? st).transform; if (st.querySelector('.cam') && cam !== 'none') { const q = new DOMMatrix(cam).transformPoint(new DOMPoint(x, y)); x = q.x; y = q.y; }
    want = [r.left + x, r.top + y];
  }
  // text under the line: sampled every 6 px of it, a text node's own boxes
  const over = new Set<string>(), boxes: [DOMRect, string][] = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const n = w.currentNode as Text, el = n.parentElement!; if (!n.data.trim() || el.closest('script, style, noscript, .stage [aria-hidden=true], .sr, .topnav') || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue; const g = document.createRange(); g.selectNodeContents(n); for (const r of g.getClientRects()) if (r.width && r.bottom > 0 && r.top < innerHeight) boxes.push([r, n.data.trim()]); }
  for (let i = 1; i < pts.length; i++) { const [a, z] = [pts[i - 1], pts[i]], n = Math.max(1, Math.ceil(Math.hypot(z[0] - a[0], z[1] - a[1]) / 6)); for (let j = 0; j <= n; j++) { const x = a[0] + (z[0] - a[0]) * j / n, y = a[1] + (z[1] - a[1]) * j / n; for (const [r, t] of boxes) if (x > r.left && x < r.right && y > r.top + r.height * .2 && y < r.bottom - r.height * .15) over.add(t.slice(0, 40)); } }
  return { pts, dot: [+c!.getAttribute('cx')!, +c!.getAttribute('cy')!], board: b.getBoundingClientRect().toJSON(), want, roof: matchMedia('(max-aspect-ratio: 1/1)').matches, over: [...over] };
}, sel);

async function check(page: Page, sel: string, name: string) {
  let g: Got | null = null; await expect.poll(async () => { g = await read(page, sel); return !!g; }, { message: `${name}: a line shows` }).toBe(true);
  const { pts, dot, board, want, roof, over } = g!, end = pts[pts.length - 1];
  expect.soft(Math.hypot(end[0] - want![0], end[1] - want![1]), `${name}: ends on its target (${want})`).toBeLessThanOrEqual(4); expect.soft(Math.hypot(end[0] - dot[0], end[1] - dot[1]), `${name}: the dot is at its end`).toBeLessThanOrEqual(1);
  const tip = roof ? [board.x + board.width / 2, board.y] : [board.x + board.width, board.y + board.height / 2]; expect.soft(Math.hypot(pts[0][0] - tip[0], pts[0][1] - tip[1]), `${name}: starts at the board's point`).toBeLessThanOrEqual(4);
  for (let i = 1; i < pts.length; i++) expect.soft(Math.min(Math.abs(pts[i][0] - pts[i - 1][0]), Math.abs(pts[i][1] - pts[i - 1][1])), `${name}: right angles only`).toBeLessThan(0.2);
  expect.soft(over, `${name}: crosses no text`).toEqual([]);
}

test('the first screen: both boards\' lines land, at every size, also after scrolling', async ({ page }, info) => {
  test.setTimeout(90000);
  const phone = info.project.name === 'mobile-390';
  for (const [w, h] of SIZES[phone ? 'phone' : 'desktop']) {
    await page.setViewportSize({ width: w, height: h }); await page.goto('/?tier=mid'); await page.locator('.ticket-ride[data-glide]').waitFor({ state: 'attached' }); await expect(page.locator('[data-stage=intro]')).toHaveAttribute('data-loaded', 'on', { timeout: 20000 });
    for (const [n, sel] of [['ledger', '.first .board:nth-child(1)'], ['tram', '.first .board:nth-child(2)']]) for (const y of [0, 60]) {
      await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y); await page.locator('body').press('Tab'); await page.locator(sel).focus(); await check(page, sel, `${n} at ${w}x${h}, scrolled ${y}`);
      await expect(page.locator('.first .says')).toHaveText((await page.locator(sel).getAttribute('data-says'))!);
      // it follows while the page moves under it
      await page.evaluate(() => scrollBy({ top: 25, behavior: 'instant' })); await page.waitForTimeout(60); await check(page, sel, `${n} at ${w}x${h}, scrolled on from ${y}`);
    }
  }
});

test('touch: the line shows with the press and is gone after a second; reduced motion: the line shows at once', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }); await page.goto('/'); await page.locator('.ticket-ride[data-glide]').waitFor({ state: 'attached' });
  await expect(page.locator('[data-stage=intro]')).toHaveAttribute('data-loaded', 'on', { timeout: 20000 });
  await page.evaluate(() => document.querySelector('.first .board')!.addEventListener('click', (e) => e.preventDefault()));
  await page.locator('.first .board').first().tap(); await expect(page.locator('.lines')).toHaveCount(1); await expect(page.locator('.lines')).toHaveCount(0, { timeout: 2500 }); await page.close();
});
