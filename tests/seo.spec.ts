import { test, expect } from '@playwright/test';
import { CASES, lost } from '../content/site';

// J08 / J09: a missing page is the film's own (a lost tram ticket) with three ways back, and still answers 404.
test('J08 / J09: a missing page is a lost tram ticket with Home, Ledger and Contact, and status 404', async ({ page }) => {
  const res = await page.goto('/no-such-stop');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(lost.title.toUpperCase());
  await expect(page.locator('.lost')).toContainText(lost.say);
  for (const g of lost.go) await expect(page.locator(`.lost a[href="${g.href}"]`)).toHaveCount(1);
  for (const a of await page.locator('.lost a').all()) expect((await a.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect(await page.locator('meta[name=robots][content*=noindex]').count()).toBeGreaterThanOrEqual(1);
});

// J11: crawlers find a robots file and a sitemap of the canonical pages
test('J11: robots.txt and sitemap.xml', async ({ request }) => {
  const robots = await request.get('/robots.txt'); expect(robots.status()).toBe(200);
  const r = await robots.text(); expect(r).toMatch(/User-Agent: \*/i); expect(r).toMatch(/Allow: \//); expect(r).toMatch(/Sitemap: https?:\/\/[^\s]+\/sitemap\.xml/);
  const map = await request.get('/sitemap.xml'); expect(map.status()).toBe(200);
  const x = await map.text();
  for (const p of [...CASES.map((c) => `/${c.slug}`), '/contact', '/ledger', '/resume']) expect(x, p).toMatch(new RegExp(`<loc>https?://[^<]+${p}</loc>`));
  expect(x).not.toContain('/sheet');
});

// J05: each case URL is its own canonical, with its own title, description and share URL
test('J05: every case page is its own canonical, title, description and og:url', async ({ request }) => {
  const seen = new Set<string>();
  for (const c of CASES) {
    const html = await (await request.get(`/${c.slug}`)).text();
    expect(html, c.slug).toMatch(new RegExp(`<link rel="canonical" href="https?://[^"]+/${c.slug}"`));
    expect(html, c.slug).toMatch(new RegExp(`<meta property="og:url" content="https?://[^"]+/${c.slug}"`));
    expect(html.match(/<title>([^<]+)<\/title>/)?.[1], c.slug).toContain(c.project.repo);
    const d = html.match(/<meta name="description" content="([^"]+)"/)?.[1] ?? '';
    expect(d, c.slug).toContain(c.question.join(' ')); expect(seen.has(d), `${c.slug}: a description of its own`).toBe(false); seen.add(d);
  }
});
