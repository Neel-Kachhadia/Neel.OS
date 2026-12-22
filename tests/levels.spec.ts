// The Effects levels: which one is picked, and that the WebGL library (lib/gl) is fetched only by a level that draws with it.
import { test, expect, type Page } from '@playwright/test';

type W = Window & { __engine: { tier: string; woke: boolean; gl?: unknown; G?: unknown; manual: boolean } };
/** The scripts the page has fetched that hold the WebGL library (its Renderer's own message). */
async function library(page: Page) {
  const urls = await page.evaluate(() => [...new Set(performance.getEntriesByType('resource').map((e) => e.name).filter((n) => /\.js(\?|$)/.test(n)))]);
  const out: string[] = []; for (const u of urls) if ((await (await page.request.get(u)).text()).includes('unable to create webgl context')) out.push(u);
  return out;
}
/** A browser of the given means: its cores, memory, and what its WebGL says it is drawn by (the context itself stays the real one). */
const device = (page: Page, d: { cores: number; memory: number; renderer: string | null }) => page.addInitScript((d) => {
  Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => d.cores }); Object.defineProperty(navigator, 'deviceMemory', { get: () => d.memory });
  const get = HTMLCanvasElement.prototype.getContext as (this: HTMLCanvasElement, k: string, a?: unknown) => RenderingContext | null;
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, k: string, a?: unknown) { return d.renderer === null && k.startsWith('webgl') ? null : get.call(this, k, a); } as never;
  const par = WebGL2RenderingContext.prototype.getParameter; WebGL2RenderingContext.prototype.getParameter = function (this: WebGL2RenderingContext, n: number) { return n === 0x9246 ? d.renderer : par.call(this, n); };
}, d);
const wake = async (page: Page) => { await page.waitForFunction(() => (window as unknown as W).__engine?.tier && document.documentElement.dataset.tier); await page.evaluate(() => scrollTo(0, 40)); await page.waitForFunction(() => (window as unknown as W).__engine.woke); await page.waitForTimeout(1500); };
const level = (page: Page) => page.evaluate(() => { const e = (window as unknown as W).__engine; return { tier: e.tier, gl: !!e.gl }; });

const GPU = 'ANGLE (NVIDIA GeForce RTX 4060)', SOFT = 'ANGLE (Google, Vulkan (SwiftShader Device))';
for (const [name, d, want] of [
  ['a strong desktop', { cores: 16, memory: 8, renderer: GPU }, 'high'],
  ['four cores', { cores: 4, memory: 8, renderer: GPU }, 'mid'],
  ['little memory', { cores: 8, memory: 2, renderer: GPU }, 'lite'],
  ['software WebGL', { cores: 16, memory: 8, renderer: SOFT }, 'lite'],
  ['no WebGL', { cores: 16, memory: 8, renderer: null }, 'lite'],
] as const) test(`Auto on ${name}: ${want}, and the WebGL library ${want === 'lite' ? 'never fetched' : 'fetched for it'}`, async ({ page }, info) => {
  await device(page, d); await page.goto('/'); await wake(page);
  const tier = want === 'high' && info.project.name === 'mobile-390' ? 'mid' : want; // (a touch screen starts at Calmer)
  expect(await level(page)).toEqual({ tier, gl: want !== 'lite' });
  expect((await library(page)).length).toBe(want === 'lite' ? 0 : 1);
});

test('Still pictures never fetches the WebGL library; choosing Full motion then does, and draws', async ({ page }) => {
  await page.goto('/?tier=lite'); await wake(page);
  expect(await library(page)).toEqual([]);
  await page.evaluate(() => (window as unknown as { __engine: { setTier(t: string, m: boolean): void } }).__engine.setTier('high', true));
  await expect.poll(() => level(page), { timeout: 10000 }).toEqual({ tier: 'high', gl: true });
  expect((await library(page)).length).toBe(1);
});
