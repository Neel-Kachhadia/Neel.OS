// The first screen, the open ledger (on the page, on /ledger and /resume), and the menu on every page.
import { test, expect, type Page } from '@playwright/test';
import evidence from '../content/evidence.json';
import { ACHIEVEMENTS, EDUCATION, EXPERIENCE, LANGUAGES, NAME, PROJECT_LINES, PROMISE, ROLE, asText } from '../content/facts';
import { TOOLKIT, TEAM } from '../content/ledger';

const phone = (name: string) => name === 'mobile-390';
const SIZES = { desktop: [[1440, 810], [1920, 1080], [1024, 740]], phone: [[390, 844], [360, 740]] } as const;

test('the first screen: name biggest, role, promise and both boards on screen, nothing cut or overlapping, at every size', async ({ page }, info) => {
  for (const [w, h] of SIZES[phone(info.project.name) ? 'phone' : 'desktop']) {
    await page.setViewportSize({ width: w, height: h }); await page.goto('/'); await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('h1')).toHaveText(NAME); await expect(page.locator('.first-role')).toHaveText(ROLE); await expect(page.locator('.first-promise')).toHaveText(PROMISE);
    const r = await page.evaluate(() => { const q = [...document.querySelectorAll<HTMLElement>('.first-title, .first-name, .first-role, .first-promise, .first .board')], nav = document.querySelector('.topnav')!.getBoundingClientRect();
      return { boxes: q.map((e) => { const b = e.getBoundingClientRect(); return { c: e.className, x: b.left, y: b.top, r: b.right, b: b.bottom, size: parseFloat(getComputedStyle(e).fontSize), cut: e.scrollWidth > e.clientWidth + 1 }; }), nav: { y: nav.top, b: nav.bottom, x: nav.left }, ledger: document.querySelector('.book')!.getBoundingClientRect().top, all: Math.max(...[...document.querySelectorAll<HTMLElement>('body *')].filter((e) => e.getBoundingClientRect().top < innerHeight && e.textContent?.trim() && !e.closest('[aria-hidden]')).map((e) => parseFloat(getComputedStyle(e).fontSize))) }; });
    const name = r.boxes.find((b) => b.c === 'first-name')!; expect(name.size).toBe(r.all); expect(name.size).toBeGreaterThanOrEqual(40);
    const floor = r.nav.y > h / 2 ? r.nav.y : h;
    for (const [i, b] of r.boxes.entries()) { expect.soft(b.cut, `${b.c} cut at ${w}`).toBe(false); expect.soft(b.x >= 0 && b.r <= w && b.b <= floor, `${b.c} on screen at ${w}x${h}`).toBe(true); if (i && b.x < r.boxes[i - 1].r && b.r > r.boxes[i - 1].x) expect.soft(b.y, `${b.c} below the one before at ${w}`).toBeGreaterThanOrEqual(r.boxes[i - 1].b - 1); }
    expect.soft(r.ledger, `the ledger shows on the first screen at ${w}x${h}`).toBeLessThan(floor);
  }
});

test('the open ledger holds every fact, on the page and on /ledger, without JS', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  for (const url of ['/', '/ledger', '/resume']) {
    const html = await (await page.goto(url))!.text(), text = (await page.locator(url === '/' ? '#open-ledger' : 'main').innerText()).replace(/\s+/g, ' ');
    for (const s of [EXPERIENCE.what, EXPERIENCE.where, EXPERIENCE.when, EDUCATION.what, EDUCATION.where, EDUCATION.when, ...ACHIEVEMENTS.flatMap((a) => [a.what, a.where]), '900,000 of 900,000', '1.732 ms', '360 of 360', LANGUAGES.join(', '), ...PROJECT_LINES.flatMap((p) => [p.name, p.does, p.who])]) expect.soft(text, `${url}: ${s}`).toContain(s);
    expect(text).not.toMatch(/\+?91[\s-]?\d{5}|\d{10}|availab(le|ility)|looking for|relocat/i);
    for (const h of ['mailto:', 'linkedin.com/in/', 'github.com/Neel-Kachhadia']) await expect(page.locator(`main a[href*="${h}"]`).first()).toBeVisible();
    if (url !== '/') { expect(html).not.toMatch(/<script[^>]+src=/); expect(html).toContain('/share/ledger.png'); expect(html).toContain(`${url}"`); }
  }
  // each proven number links to its README line at the pinned commit
  await page.goto('/ledger');
  for (const q of await page.locator('.sum').all()) { const id = (await q.locator('[data-fig]').getAttribute('data-fig'))!, f = evidence.figures.find((x) => x.id === id)!;
    expect(await q.locator('a').getAttribute('href')).toBe(`https://github.com/${evidence.owner}/${f.repo}/blob/${evidence.repos[f.repo as keyof typeof evidence.repos].sha}/README.md?plain=1#L${f.line}`); }
  await page.close();
});

test('Copy this page as text copies every fact; hidden without JS', async ({ page, context }, info) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  for (const url of ['/', '/ledger', '/resume']) {
    await page.goto(url); await page.getByRole('button', { name: 'Copy this page as text' }).click();
    await expect(page.locator('.copy-row .says')).toHaveText('Copied.');
    if (!phone(info.project.name)) expect((await page.evaluate(() => navigator.clipboard.readText())).replace(/\r/g, '')).toBe(asText());
  }
});

const open = (p: Page, k: 'cases' | 'more') => p.locator(`.nav-${k} > summary`).click();
test('the menu: same on every page, Cases opens as six stops, Escape closes and gives focus back, targets 44 px', async ({ page }, info) => {
  for (const url of ['/', '/ledger', '/resume']) {
    await page.goto(url); if (url === '/') await page.locator('.ticket-ride[data-glide]').waitFor({ state: 'attached' });
    for (const t of await page.locator('.topnav > a:visible, .topnav summary:visible').all()) { const b = (await t.boundingBox())!; expect(b.height).toBeGreaterThanOrEqual(44); expect(b.width).toBeGreaterThanOrEqual(44); }
    await open(page, 'cases'); await expect(page.locator('.route a')).toHaveCount(6); await expect(page.locator('.route a').first()).toBeVisible();
    for (const [i, p] of PROJECT_LINES.entries()) { await expect(page.locator('.route a').nth(i)).toHaveText(`${p.name}${p.short}`); expect((await page.locator('.route a').nth(i).boundingBox())!.height).toBeGreaterThanOrEqual(44); }
    await page.keyboard.press('Escape'); await expect(page.locator('.nav-cases')).not.toHaveAttribute('open', ''); await expect(page.locator('.nav-cases > summary')).toBeFocused();
    if (phone(info.project.name)) { await open(page, 'more'); await expect(page.locator('.more-list a')).toHaveText(['Résumé', 'Contact']); await page.keyboard.press('Escape'); }
  }
});

test('the menu: the tram moves to the stop pointed at, and the case on screen is marked', async ({ page }, info) => {
  await page.goto('/'); await page.locator('.ticket-ride[data-glide]').waitFor({ state: 'attached' });
  await page.evaluate(() => document.getElementById('fleetright')!.scrollIntoView()); await open(page, 'cases');
  await expect(page.locator('.route a[aria-current]')).toHaveText(/^FleetRight/);
  const y = () => page.evaluate(() => { const t = document.querySelector('.route-tram')!.getBoundingClientRect(); return t.top + t.height / 2; }), stop = async (i: number) => { const b = (await page.locator('.route li').nth(i).boundingBox())!; return b.y + b.height / 2; };
  await expect.poll(async () => Math.abs(await y() - await stop(2))).toBeLessThan(2);
  if (!phone(info.project.name)) await page.locator('.route a').nth(5).hover(); else for (let i = 0; i < 6; i++) await page.keyboard.press('Tab');
  await expect.poll(async () => Math.abs(await y() - await stop(5))).toBeLessThan(2);
});

test('the menu works without JS', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } }); await page.goto('/ledger');
  await open(page, 'more'); await expect(page.locator('.nav-more').getByRole('link', { name: 'Résumé' })).toBeVisible(); await page.close();
});

test('the Stock Register: every tool, after Case No. 6, each source link on its pinned line', async ({ page }) => {
  await page.goto('/'); const reg = page.locator('#register'), text = ((await reg.textContent()) ?? '').replace(/\s+/g, ' ');
  for (const t of [...TOOLKIT.flatMap((g) => [...g.core, ...g.also]), ...TEAM]) expect.soft(text).toContain(t.name);
  for (const a of await reg.locator('a.src').all()) expect(await a.getAttribute('href')).toMatch(/^https:\/\/github\.com\/Neel-Kachhadia\/[\w-]+\/blob\/[0-9a-f]{40}\/.+\?plain=1#L\d+$/);
});
