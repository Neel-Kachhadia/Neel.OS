// The first screen, the open ledger (on the page, on /ledger and /resume), and the menu on every page.
import { test, expect } from '@playwright/test';
import { toCase } from './menu';
import evidence from '../content/evidence.json';
import { ACHIEVEMENTS, EDUCATION, EXPERIENCE, LANGUAGES, NAME, PROJECT_LINES, PROMISE, ROLE, asText } from '../content/facts';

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
    if (h >= 800) expect.soft(r.ledger, `the ledger shows on the first screen at ${w}x${h}`).toBeLessThan(floor);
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

test('the menu: the same sill on every page, four words left, where you are and the next stop right, 44 px targets', async ({ page }) => {
  for (const [url, here] of [['/', 'Dalal Street'], ['/ledger', 'Ledger'], ['/resume', 'Résumé']] as const) {
    await page.goto(url); await expect(page.locator('.topnav > a, .nav-cases > summary')).toHaveText(['Cases', 'Ledger', 'Résumé', 'Contact']); await expect(page.locator('.topnav [data-here]')).toHaveText(here); await expect(page.locator('.topnav [data-next]')).toHaveText(PROJECT_LINES[0].name);
    for (const t of await page.locator('.topnav :is(a, summary):visible').all()) { const b = (await t.boundingBox())!; expect(b.height).toBeGreaterThanOrEqual(43.5); expect(b.width).toBeGreaterThanOrEqual(44); }
    await expect(page.locator('.nav-cases')).not.toHaveAttribute('open', '');
  }
});

test('the menu says where you are and what comes next, all along the street; two clicks reach any project', async ({ page }) => {
  test.setTimeout(60000); await page.goto('/'); await page.locator('.ticket-ride[data-glide]').waitFor({ state: 'attached' });
  const names = PROJECT_LINES.map((p) => p.name), at = page.locator('[data-here]'), next = page.locator('[data-next]');
  for (const [i, p] of PROJECT_LINES.entries()) { await page.evaluate((id) => document.getElementById(id)!.scrollIntoView(), p.slug); await expect(at).toHaveText(p.name); await expect(next).toHaveText(names[i + 1] ?? 'Contact'); }
  await toCase(page, 'fleetright'); await expect(at).toHaveText('FleetRight'); await next.click(); await expect(at).toHaveText('KavachPay');
});

test('the menu works without JS', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } }); await page.goto('/ledger');
  for (const name of ['Ledger', 'Résumé', 'Contact']) await expect(page.locator('.topnav').getByRole('link', { name })).toBeVisible();
  await page.locator('.nav-cases summary').click(); await expect(page.locator('.route a')).toHaveCount(6); await expect(page.locator('.route a').last()).toBeVisible(); await page.close();
});

test('Cases opens the tram\'s route, one line a stop, above the sill; Ledger goes to the ledger: never the same place', async ({ page }) => {
  for (const url of ['/', '/ledger']) {
    await page.goto(url); const d = page.locator('.nav-cases'), sum = d.locator('summary'), stops = page.locator('.route a');
    await sum.click(); await expect(stops).toHaveCount(6); await expect(stops.locator('b')).toHaveText(PROJECT_LINES.map((p) => p.name)); await page.waitForTimeout(350);
    const r = await page.evaluate(() => { const nav = document.querySelector('.topnav')!.getBoundingClientRect(); return { top: nav.top, w: innerWidth, rows: [...document.querySelectorAll('.route a')].map((a) => { const b = a.getBoundingClientRect(), t = document.createRange(); t.selectNodeContents(a); const q = t.getBoundingClientRect(); return { y: b.top, b: b.bottom, h: b.height, r: q.right, lines: [...a.children].map((c) => c.getClientRects().length) }; }) }; });
    r.rows.forEach((q, i) => { expect.soft(q.h).toBeGreaterThanOrEqual(44); expect.soft(q.y).toBeGreaterThanOrEqual(0); expect.soft(q.b).toBeLessThanOrEqual(r.top + 1); expect.soft(q.r).toBeLessThanOrEqual(r.w); expect.soft(q.lines).toEqual([1, 1]); if (i) expect.soft(q.y).toBeGreaterThanOrEqual(r.rows[i - 1].b - 1); });
    await page.keyboard.press('Escape'); await expect(d).not.toHaveAttribute('open', ''); await expect(sum).toBeFocused(); // (Escape puts it away and gives the keyboard back)
    await sum.click(); await page.mouse.click(200, 30); await expect(d).not.toHaveAttribute('open', ''); expect(new URL(page.url()).pathname).toBe(url);
  }
  await page.goto('/'); await page.locator('.topnav').getByRole('link', { name: 'Ledger' }).first().click(); await expect(page).toHaveURL(/\/ledger$/);
});
