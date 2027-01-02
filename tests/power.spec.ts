// The power cut on the last screen (components/EndCard, lib/engine cut and restore): the WebGL context is really lost, nothing is drawn,
// the page and its links carry on, and the power brings back the same place. If it cannot come back, the page stays usable.
import { test, expect, type Page } from '@playwright/test';

const gl = (p: Page) => p.evaluate(() => { const c = document.querySelector<HTMLCanvasElement>('canvas.gl')!, g = c.getContext('webgl2'); return { lost: g ? g.isContextLost() : null, off: document.documentElement.dataset.power ?? '',
  seen: [...document.querySelectorAll<HTMLElement>('canvas, .painting img')].filter((e) => { const r = e.getBoundingClientRect(); return r.width * r.height > 0 && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && r.bottom > 0 && r.top < innerHeight; }).length }; });
const frames = (p: Page) => p.evaluate(async () => { const e = (window as unknown as { __engine: { frames: number[] } }).__engine, n = e.frames.length; await new Promise((ok) => setTimeout(ok, 400)); return e.frames.length - n; });
async function arrive(p: Page, path = '/contact?tier=high') {
  await p.goto(path); await p.mouse.move(40, 300); await p.locator('#contact').scrollIntoViewIfNeeded();
  await expect.poll(() => p.evaluate(() => document.querySelector<HTMLElement>('[data-stage=finale]')!.dataset.loaded ?? ''), { timeout: 20000 }).toBe('on');
  await expect.poll(() => p.evaluate(() => !!(window as unknown as { __rooms: { live: Record<string, number> } }).__rooms.live.contact), { timeout: 20000 }).toBe(true);
}

test('cut the power: the context is lost, nothing is drawn, the links and the menu work; restore: the same place', async ({ page }) => {
  test.setTimeout(90000); await arrive(page);
  await expect.poll(async () => (await gl(page)).lost, { timeout: 15000 }).toBe(false); expect(await frames(page)).toBeGreaterThan(0);
  const y = await page.evaluate(() => scrollY), sw = page.locator('#contact .board'), state = page.locator('.end-state');
  await expect(page.locator('.end-closing')).toBeHidden(); await expect(state).toHaveText('Dalal Street is lit.');
  await sw.focus(); await page.keyboard.press('Enter');
  await expect(state).toHaveText('Switching off the lights.'); expect((await gl(page)).lost).toBe(false); // it says off only once it is
  await expect(state).toHaveText('Graphics are off. The page still works.', { timeout: 10000 });
  expect(await gl(page)).toEqual({ lost: true, off: 'off', seen: 0 }); expect(await frames(page)).toBe(0);
  await expect(page.locator('.end-closing')).toHaveText('I build backends that stay correct under load.'); await expect(page.locator('.end-closing')).toBeVisible();
  // what is left on the street's side is one flat colour and the words
  const box = (await page.locator('#contact .stage').boundingBox())!, shot = await page.screenshot({ clip: { x: box.x + 4, y: box.y + box.height - 24, width: box.width - 8, height: 6 } });
  const colours = await page.evaluate(async (b64) => { const i = new Image(); i.src = `data:image/png;base64,${b64}`; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d')!; x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data, s = new Set<string>(); for (let k = 0; k < d.length; k += 4) s.add(`${d[k]},${d[k + 1]},${d[k + 2]}`); return s.size; }, shot.toString('base64'));
  expect(colours).toBe(1);
  // the links answer, the menu answers, the rooms keep their words
  for (const [name, href] of [['Email me', 'mailto:'], ['Résumé', '/resume'], ['LinkedIn', 'linkedin.com/in/'], ['GitHub', 'github.com/']] as const) await expect(page.locator('.end-links a', { hasText: name })).toHaveAttribute('href', new RegExp(href.replace(/[./]/g, '\\$&')));
  expect((await page.request.get('/resume')).ok()).toBe(true);
  await expect(page.locator('.topnav > a, .nav-cases > summary')).toHaveCount(4); await expect(page.locator('[data-here]')).toHaveText('Contact');
  expect(await page.evaluate(() => scrollY)).toBe(y); await expect(sw).toBeFocused({ timeout: 1000 }).catch(async () => { await sw.focus(); });
  await page.keyboard.press('Enter'); await expect(state).toHaveText('Dalal Street is back.', { timeout: 20000 });
  expect(await page.evaluate(() => scrollY)).toBe(y); await expect.poll(async () => { const g = await gl(page); return `${g.lost}|${g.off}|${g.seen > 0}`; }).toBe('false||true'); expect(await frames(page)).toBeGreaterThan(0);
  await expect(page.locator('.end-closing')).toBeHidden();
});

test('a street that cannot come back leaves a usable page, and says so', async ({ page }) => {
  test.setTimeout(90000); await arrive(page); await expect.poll(async () => (await gl(page)).lost, { timeout: 15000 }).toBe(false);
  await page.locator('#contact .board').click(); await expect(page.locator('.end-state')).toHaveText(/Graphics are off/, { timeout: 10000 });
  await page.evaluate(() => { (window as unknown as { __engine: { ext: { restoreContext: () => void } } }).__engine.ext = { restoreContext: () => {} }; });
  await page.locator('#contact .board').click(); await expect(page.locator('.end-state')).toHaveText('The street couldn’t load. Your links still work.', { timeout: 10000 });
  await expect(page.locator('.end-links a').first()).toBeVisible(); await expect(page.locator('#contact .board')).toHaveText('Restore the power');
});

test('still pictures: the switch goes straight to dark and back', async ({ page }) => {
  await arrive(page, '/contact?tier=lite'); await page.locator('#contact .board').click();
  await expect(page.locator('.end-state')).toHaveText(/Graphics are off/); expect((await gl(page)).seen).toBe(0);
  await page.locator('#contact .board').click(); await expect(page.locator('.end-state')).toHaveText('Dalal Street is back.'); expect((await gl(page)).seen).toBeGreaterThan(0);
});

test('the power may be cut while a room is still loading: no error, and the room loads once the power is back', async ({ page }) => {
  test.setTimeout(process.env.CI ? 120000 : 60000); const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/?tier=mid'); await page.mouse.move(40, 300); await page.mouse.wheel(0, 60); await page.waitForFunction(() => (window as any).__engine?.stages?.length > 0 && (window as any).__engine.gl);
  // (cut as soon as its first picture is up as a texture, with the others still to come)
  const cut = await page.evaluate(async () => { const E = (window as any).__engine, s = E.stages.find((q: any) => q.scene === 'neurofin'), gl = E.gl, real = gl.texSubImage2D.bind(gl); let first: () => void; const up = new Promise<void>((ok) => { first = ok; }); gl.texSubImage2D = (...a: unknown[]) => { real(...a); first(); }; void E.load(s); await up; const ok = await E.cut(); await new Promise((r) => setTimeout(r, 1500)); return { ok, off: document.documentElement.dataset.power, loaded: s.loaded }; });
  expect(cut).toEqual({ ok: true, off: 'off', loaded: false });
  expect(await page.evaluate(() => (window as any).__engine.restore('intro'))).toBe(true); expect(await page.evaluate(async () => { const E = (window as any).__engine, s = E.stages.find((q: any) => q.scene === 'neurofin'); void E.load(s); for (let i = 0; i < 300 && !s.loaded; i++) await new Promise((r) => setTimeout(r, 50)); return s.loaded; })).toBe(true);
  expect(errors).toEqual([]);
});
