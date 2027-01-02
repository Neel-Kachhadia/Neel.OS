// The festivals on the street (lib/festivals.ts, lib/festive.ts): on the day itself in India, wherever the visitor is, and never on
// another day. The page's clock is set; `?day=` shows a day for testing.
import { test, expect, type Page } from '@playwright/test';
import { FESTIVALS, STREET, WAITS, istDate, today } from '../lib/festivals';

const ids = (now: string) => today('', Date.parse(now)).map((f) => f.id);

test('a festival begins and ends at midnight in India', () => {
  // (midnight in India is half past six in the evening in London, the day before)
  expect(ids('2027-01-13T18:29:00Z')).toEqual([]); expect(ids('2027-01-13T18:31:00Z')).toEqual(['sankranti']); expect(ids('2027-01-14T18:29:00Z')).toEqual(['sankranti']); expect(ids('2027-01-14T18:31:00Z')).toEqual([]);
  expect(ids('2027-01-25T18:29:00Z')).toEqual([]); expect(ids('2027-01-25T18:31:00Z')).toEqual(['republic']); expect(ids('2027-01-26T18:31:00Z')).toEqual([]);
  expect(ids('2035-06-01T00:00:00Z')).toEqual([]); // (after the table's end: an ordinary street)
});
test('?day= shows a day; a wrong value shows the ordinary street', () => {
  const q = (s: string) => today(s, Date.parse('2027-02-02T06:00:00Z')).map((f) => f.id);
  expect(q('?day=2027-01-26')).toEqual(['republic']); for (const s of ['', '?day=', '?day=2027-02-31', '?day=tomorrow', '?day=2027-1-26', '?day=<b>']) expect(q(s), s).toEqual([]);
});
test('the table: every day is a real one with its source, every festival has one sentence, and both calendars agree', () => {
  for (const f of STREET) { expect(['MH', 'DoPT', 'PAN']).toContain(f.source); expect(f.line).toMatch(/^[^.]+\.$/); for (const d of f.days) { expect(istDate(Date.parse(`${d}T00:00:00+05:30`))).toBe(d); const same = FESTIVALS.find(([e, n]) => n === f.name && e.slice(0, 4) === d.slice(0, 4)); if (same) expect(same[0]).toBe(d); } }
});

const line = (p: Page) => p.locator('.blind-today'), sheet = (p: Page) => p.locator('canvas.festive');
for (const zone of ['Asia/Kolkata', 'Europe/London', 'America/New_York']) test(`the page's own clock, ${zone}: ordinary a minute before midnight in India, the festival a minute after`, async ({ browser, baseURL }, info) => {
  const c = await browser.newContext({ ...info.project.use, baseURL, timezoneId: zone }), got: string[] = [];
  for (const [at, want] of [['2027-01-25T18:29:00Z', 0], ['2027-01-25T18:31:00Z', 1]] as const) {
    const p = await c.newPage(); p.on('request', (r) => got.push(r.url())); await p.clock.setFixedTime(new Date(at)); await p.goto('/'); await p.waitForLoadState('networkidle');
    await expect(sheet(p)).toHaveCount(want); await expect(line(p)).toHaveCount(want); if (want) await expect(line(p)).toHaveText('India’s first Republic Day was 26 January 1950.'); await p.close();
  }
  await c.close();
});
test('an ordinary day loads nothing of the festivals and hangs nothing out', async ({ page }) => {
  const js: string[] = []; page.on('response', async (r) => { if (/\.js/.test(r.url())) js.push(await r.text().catch(() => '')); });
  await page.clock.setFixedTime(new Date('2027-02-02T06:00:00Z')); await page.goto('/'); await page.mouse.move(40, 300); await page.evaluate(() => scrollTo(0, innerHeight * 2)); await page.waitForTimeout(2500);
  await expect(sheet(page)).toHaveCount(0); await expect(line(page)).toHaveCount(0); expect(js.length).toBeGreaterThan(3); expect(js.some((t) => t.includes('canvas.festive') || t.includes('"festive"'))).toBe(false);
});
for (const day of ['2027-01-14', '2027-01-26']) test(`${day}: the line is on the paper on the street, clear of its words, and folded away in the rooms; the page does not move`, async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`/?day=${day}`); await expect(line(page)).toBeVisible(); await expect(sheet(page)).toHaveCount(1);
  const over = () => page.evaluate(() => { const r = document.createRange(), box = (e: Element) => { r.selectNodeContents(e); return r.getBoundingClientRect(); }, l = box(document.querySelector('.blind-today')!), p = document.querySelector('.blind-today')!.getBoundingClientRect(); return { words: [...document.querySelectorAll('.blind b, .blind a')].every((e) => box(e).top >= l.bottom - 1), inside: l.left >= p.left && l.right <= p.right && p.right <= innerWidth, wide: document.documentElement.scrollWidth <= innerWidth }; });
  expect(await over()).toEqual({ words: true, inside: true, wide: true });
  await page.mouse.move(40, 300); await page.evaluate(() => { location.hash = 'artc'; }); await page.waitForFunction(() => parseFloat(document.getElementById('artc')!.style.getPropertyValue('--iris')) >= 1); await expect(line(page)).toBeHidden();
  expect(errors).toEqual([]);
});
test('the published address waits for its OK: an ordinary street, even on the day', async ({ page, baseURL }) => {
  test.skip(!WAITS.length, 'the festivals are live');
  await page.route(`http://${WAITS[0]}/**`, async (r) => { const u = new URL(r.request().url()), a = await page.request.get(baseURL + u.pathname + u.search); await r.fulfill({ response: a }); });
  await page.clock.setFixedTime(new Date('2027-01-26T06:00:00Z')); await page.goto(`http://${WAITS[0]}/`); await expect(page.locator('h1')).toBeVisible(); await page.waitForLoadState('networkidle'); await expect(sheet(page)).toHaveCount(0); await expect(line(page)).toHaveCount(0);
});
test('reduced motion: the day is there and stands still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto('/?day=2027-01-14'); await expect(sheet(page)).toHaveCount(1); await page.waitForTimeout(600);
  const shot = () => page.evaluate(() => (document.querySelector('canvas.festive') as HTMLCanvasElement).toDataURL()); const a = await shot(); await page.waitForTimeout(700); expect(await shot()).toBe(a);
  expect(await page.evaluate(() => { const c = document.querySelector('canvas.festive') as HTMLCanvasElement, d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 200) n++; return n; })).toBeGreaterThan(200);
});
