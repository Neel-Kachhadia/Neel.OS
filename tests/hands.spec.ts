import { test, expect } from '@playwright/test';

/**
 * The hand signs (Neel, 2026-12-16): every sign shows exactly the labelled fingers held up, index first, the rest folded below the
 * knuckle line, the thumb tucked for one to four and out for five; never the middle finger alone; raised fingers kept apart.
 */
type T = { extended: number[]; folded: number[]; tips: [number, number][]; F: number[][]; thumb: string; view: string };

function check(t: T, n: number) {
  expect(t.extended, `sign ${n}: fingers held up`).toEqual([0, 1, 2, 3].slice(0, n));
  expect(t.folded.length, `sign ${n}: fingers folded`).toBe(Math.max(0, 4 - n));
  expect(t.extended.length === 1 && t.extended[0] === 1, 'a lone middle finger').toBe(false);
  expect(t.thumb, `sign ${n}: thumb`).toBe(n >= 5 ? 'out' : 'tucked');
  for (const i of t.extended) expect(t.tips[i][1] - t.F[i][1], `finger ${i} raised well clear of the knuckles`).toBeGreaterThan(0.25);
  for (const i of t.folded) expect(t.tips[i][1] - t.F[i][1], `finger ${i} folded no higher than its knuckle`).toBeLessThan(0.04);
  for (let k = 1; k < t.extended.length; k++) {
    const a = t.extended[k - 1], b = t.extended[k], gap = Math.hypot(t.tips[a][0] - t.tips[b][0], t.tips[a][1] - t.tips[b][1]);
    expect(gap, `fingertips ${a} and ${b} apart`).toBeGreaterThan((t.F[a][2] + t.F[b][2]) * 0.4);
  }
}

test('every hand sign shows exactly its fingers', async ({ page }) => {
  await page.goto('/sheet');
  await page.waitForFunction(() => (window as unknown as { __signs?: unknown[] }).__signs?.length === 12);
  const { signs, hands } = await page.evaluate(() => { const w = window as unknown as { __signs: { n: number; palm: string; t: T }[]; __hands: (T & { name: string })[] }; return { signs: w.__signs, hands: w.__hands }; });
  for (const s of signs) check(s.t, s.n);
  // the sheet's labelled signs match their labels
  const words: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, 'a fist': 0 };
  let labelled = 0;
  for (const h of hands) { const w = Object.keys(words).find((k) => h.name.startsWith(k)); if (w === undefined) continue; labelled++; check(h, words[w]);
    expect(h.view, h.name).toBe(h.name.includes('palm out') ? 'palm' : 'back'); }
  expect(labelled).toBe(10);
});
