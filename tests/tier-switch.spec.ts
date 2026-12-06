// The Effects switch, Auto -> Full -> Still -> Full, quickly and with pauses: the page keeps drawing (no freeze), the scene
// is never left blank (painting hidden while WebGL is off), and nothing errors. Headless uses software GL, so this checks
// correctness, not speed; run it with --headed on DISPLAY=:1 for the real GPU.
import { test, expect, type Page } from '@playwright/test';

const frames = (p: Page) => p.evaluate(() => (window as unknown as { __engine: { frames: number[] } }).__engine.frames.length);
// under 600 px Effects sits in the ☰ menu
const pick = async (p: Page, v: string) => {
  const more = p.locator('.more');
  if (await more.locator('> summary').isVisible() && !(await more.evaluate((d) => (d as HTMLDetailsElement).open))) await more.locator('> summary').click();
  await p.getByRole('navigation', { name: 'Site' }).getByRole('combobox').selectOption(v);
};

async function healthy(p: Page, tier: string) {
  await expect(p.locator('html')).toHaveAttribute('data-tier', tier);
  // software GL under a full parallel run can stall a few hundred ms while textures upload; a freeze never recovers
  const f0 = await frames(p);
  await expect.poll(() => frames(p), { message: `frames advance on ${tier}`, timeout: 4000 }).toBeGreaterThan(f0 + 5);
  // the room on screen is drawn: by WebGL (stage marked gl, canvas shown) or by its static painting, never neither
  const ok = await p.evaluate(() => { const st = document.querySelector('[data-stage="artc"]') as HTMLElement, gl = st.dataset.gl === 'on', canvas = getComputedStyle(document.querySelector('canvas.gl')!).display !== 'none', img = getComputedStyle(st.querySelector('.painting')!).visibility !== 'hidden'; return gl ? canvas : img; });
  expect(ok, `artc stage drawn on ${tier}`).toBe(true);
}

test('Effects: Auto -> Full -> Still -> Full keeps drawing, slow and fast', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await page.evaluate(() => scrollTo(0, document.getElementById('artc')!.offsetTop + innerHeight * 1.9));
  await page.waitForTimeout(800);
  for (const [v, t] of [['high', 'high'], ['lite', 'lite'], ['high', 'high']]) { await pick(page, v); await healthy(page, t); }
  // fast: no time for a load to finish between switches
  for (const v of ['lite', 'high', 'lite', 'high']) await pick(page, v);
  await page.waitForTimeout(1500); await healthy(page, 'high');
  await pick(page, 'lite'); await page.waitForTimeout(1500); await healthy(page, 'lite');
  expect(errors).toEqual([]);
  await page.evaluate(() => localStorage.clear());
});
