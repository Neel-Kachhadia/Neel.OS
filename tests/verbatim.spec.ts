import { test, expect } from '@playwright/test';
import evidence from '../content/evidence.json';
import { plain } from '../content/index';

test('every figure on the page is verbatim from its evidence quote', async ({ page }) => {
  await page.goto('/');
  const figs = await page.locator('[data-fig]').evaluateAll((ns) => ns.map((n) => [(n as HTMLElement).dataset.fig!, n.textContent!.trim()]));
  expect(figs.length).toBeGreaterThan(10);
  for (const [id, text] of figs) {
    const f = evidence.figures.find((x) => x.id === id);
    expect(f, id).toBeTruthy(); expect(plain(f!.quote).replace(/(\d)\/(?=\d)/g, '$1 of '), id).toContain(text.replace(/(\d)\/(?=\d)/g, '$1 of ')); // (a README's "360/360" is written "360 of 360")
  }
});

test('no markdown reaches the page: README lines are shown as read', async ({ page }) => {
  await page.goto('/');
  const text = await page.locator('body').evaluate((b) => [...b.querySelectorAll('.srcline, .case-closed, main')].map((n) => n.textContent).join('\n'));
  expect(text).toContain('196.9 ms');
  expect(text).not.toMatch(/\*\*|`|\]\(|__\w/);
});

test('BharatTerminal board: figures change by hand (wiped, then chalked), never swapped at once', async ({ page }) => {
  test.setTimeout(90000);
  await page.goto('/?tier=mid#bharatterminal');
  await page.waitForFunction(() => !!(window as any).__btBoard, null, { timeout: 30000 });
  // watch the board for a few seconds, every frame
  const r = await page.evaluate(() => new Promise<{ swaps: string[]; chalked: number; maxHands: number }>((ok) => {
    const B = (window as any).__btBoard; let prev = B.tiles.map((t: any) => t.shown), chalked = 0, maxHands = 0; const swaps: string[] = []; const t0 = performance.now();
    const f = () => { const now = B.tiles.map((t: any) => t.shown);
      now.forEach((s: string | null, i: number) => { if (prev[i] !== null && s !== null && s !== prev[i]) swaps.push(`${i}: ${prev[i]} -> ${s}`); if (prev[i] === null && s !== null) chalked++; });
      maxHands = Math.max(maxHands, B.clerk.sweep ? 1 : B.tiles.filter((t: any) => t.job && t.job.kind !== 'fade').length); prev = now;
      if (performance.now() - t0 < 14000) requestAnimationFrame(f); else ok({ swaps, chalked, maxHands }); };
    requestAnimationFrame(f); }));
  expect(r.swaps, 'no figure swapped in an instant').toEqual([]);
  expect(r.chalked, 'figures were chalked up by hand').toBeGreaterThan(0);
  expect(r.maxHands).toBeLessThanOrEqual(2);
});
