import { test, expect } from '@playwright/test';
import { hero } from '../content/site';
import { intro } from '../content/artc';

// The poster: the title, then the two tickets on their own, then the full credit block directly below them, at every size.
// Both tickets fit and take clicks on first view; the block never overlaps the title or the tickets and never sits beside or above
// them; on desktop all three are on the first screen; on a phone the block follows the first screen. (A 1280x633 laptop window once
// had the credits over the tickets, hidden and unclickable.) The one-line summary left the poster: it is the meta description and
// opens /ledger.
// (and three heights between the short laptop and the 768 one, where the case names once printed over "Written, directed and built by")
const DESKTOP = [[1024, 600], [1280, 633], [1280, 650], [1280, 700], [1280, 750], [1366, 768], [1440, 900], [1920, 1080], [2560, 1440]];
const PHONE = [[390, 844], [360, 640]];
const TITLE = ['.t-name', '.t-in', '.t-1', '.t-2', '.t-deva'];

for (const [w, h] of [...DESKTOP, ...PHONE]) {
  test(`hero at ${w}x${h}: title, tickets, then the full credits; tickets clickable, nothing overlaps`, async ({ page }, info) => {
    const phone = w < 600;
    test.skip(phone !== (info.project.name === 'mobile-390'), 'each size on its own project');
    await page.setViewportSize({ width: w, height: h });
    await page.goto('/');
    await page.waitForTimeout(4000); // the title painted (to 2.75 s), the tickets inked (to 2.3 s), the billing printed (to 3.5 s)
    const r = await page.evaluate((title) => {
      const box = (e: Element) => { const b = e.getBoundingClientRect(); return { x: b.left, y: b.top, r: b.right, b: b.bottom }; };
      // the block's lines as printed, in order: "Written, directed and built by", the name, the six cases, the KavachPay team, the
      // divider (the tagline's rule) and the tagline: each one's box (the text's own line boxes; the divider is the rule's 1.5 px)
      const lines = (bill: Element) => { const by = bill.querySelector('.by')!, rg = document.createRange(); rg.selectNodeContents(by.firstChild!); const r0 = rg.getBoundingClientRect();
        const tg = bill.querySelector('.tagline')!, t = tg.getBoundingClientRect(), bw = parseFloat(getComputedStyle(tg).borderTopWidth), pad = parseFloat(getComputedStyle(tg).paddingTop);
        const text = (e: Element) => { const q = document.createRange(); q.selectNodeContents(e); const b = q.getBoundingClientRect(); return { x: b.left, y: b.top, r: b.right, b: b.bottom }; };
        return [['by', { x: r0.left, y: r0.top, r: r0.right, b: r0.bottom }], ['name', text(by.querySelector('b')!)], ['cases', text(bill.querySelector('.billing-cases')!)], ['with', text(bill.querySelector('.with')!)],
          ['divider', { x: t.left, y: t.top, r: t.right, b: t.top + bw }], ['tagline', { x: t.left, y: t.top + bw + pad, r: t.right, b: t.bottom }]] as [string, { x: number; y: number; r: number; b: number }][]; };
      const tickets = [...document.querySelectorAll('.hero-tickets .ticket')].map((t) => {
        const b = box(t), hit = document.elementFromPoint((b.x + b.r) / 2, (b.y + b.b) / 2);
        return { name: t.textContent, ...b, self: !!hit && t.contains(hit), hit: hit ? `${hit.tagName}.${hit.className} "${hit.textContent?.slice(0, 40)}"` : null };
      });
      const shown = [...document.querySelectorAll<HTMLElement>('.billing')].filter((e) => e.getClientRects().length);
      const bill = shown[0];
      return {
        tickets, vw: innerWidth, vh: innerHeight, billings: shown.length,
        title: title.map((s) => ({ s, ...box(document.querySelector(s)!) })),
        row: box(document.querySelector('.hero-tickets')!),
        bill: bill && { ...box(bill), text: bill.innerText, lines: lines(bill), cast: [...bill.querySelectorAll('.billing-cases > span')].map((c) => c.textContent!.replace(/\s*·\s*/, '').trim()) },
        summaryOnPoster: !!document.querySelector('#intro .summary') || (document.getElementById('intro')!.textContent ?? '').includes('B.Tech'),
        meta: [...document.querySelectorAll('meta[name=description], meta[property="og:description"], meta[name="twitter:description"]')].map((m) => m.getAttribute('content')),
      };
    }, TITLE);

    for (const t of r.tickets) {
      expect.soft(t.x, `${t.name} left`).toBeGreaterThanOrEqual(0);
      expect.soft(t.y, `${t.name} top`).toBeGreaterThanOrEqual(0);
      expect.soft(t.r, `${t.name} right`).toBeLessThanOrEqual(r.vw);
      expect.soft(t.b, `${t.name} bottom`).toBeLessThanOrEqual(r.vh);
      expect.soft(t.self, `${t.name} takes the click at its centre (got ${t.hit})`).toBe(true);
    }
    expect(r.tickets).toHaveLength(2);
    // the title stays on screen horizontally and above the tickets
    for (const b of r.title) {
      expect.soft(b.r, `${b.s} right edge`).toBeLessThanOrEqual(r.vw);
      expect.soft(b.b, `${b.s} above the tickets`).toBeLessThanOrEqual(r.row.y + 0.5);
    }

    // the full credit block: one copy displayed, complete, directly below the tickets (never beside or above), overlapping nothing
    expect(r.billings, 'one credit block displayed').toBe(1);
    const b = r.bill!;
    expect(b.cast).toEqual(intro.billing.cast);
    for (const line of [intro.billing.by, intro.billing.name, intro.billing.with, intro.billing.tag]) expect.soft(b.text.replace(/\s+/g, ' ')).toContain(line);
    // its lines in order, top to bottom, none overlapping another
    expect(b.lines.map(([n]) => n)).toEqual(['by', 'name', 'cases', 'with', 'divider', 'tagline']);
    for (let i = 0; i < b.lines.length; i++) for (let j = i + 1; j < b.lines.length; j++) {
      const [n1, p] = b.lines[i], [n2, q] = b.lines[j];
      expect.soft(q.y, `${n2} below ${n1}`).toBeGreaterThanOrEqual(p.b - 0.5);
      const overlap = Math.min(p.r, q.r) - Math.max(p.x, q.x) > 0.5 && Math.min(p.b, q.b) - Math.max(p.y, q.y) > 0.5;
      expect.soft(overlap, `${n1} overlaps ${n2}`).toBe(false);
    }
    expect.soft(b.y, 'credits start below the tickets').toBeGreaterThanOrEqual(r.row.b - 0.5);
    for (const o of [...r.title, { s: 'tickets', ...r.row }]) {
      const overlap = Math.min(o.r, b.r) - Math.max(o.x, b.x) > 0.5 && Math.min(o.b, b.b) - Math.max(o.y, b.y) > 0.5;
      expect.soft(overlap, `credits overlap ${o.s}`).toBe(false);
    }
    if (!phone) {
      // desktop and laptop: all three on the first screen
      expect.soft(b.y, 'credits top on screen').toBeGreaterThanOrEqual(0);
      expect.soft(b.b, 'credits fully on the first screen').toBeLessThanOrEqual(r.vh);
      expect.soft(b.r, 'credits right edge').toBeLessThanOrEqual(r.vw);
    } else {
      // phone: title and tickets fill the first screen; the block follows as you scroll
      expect.soft(b.r - b.x, 'credits fit the phone width').toBeLessThanOrEqual(r.vw + 0.5);
    }

    // the one-line summary is gone from the poster and is the page's description and share text
    expect.soft(r.summaryOnPoster, 'summary not on the poster').toBe(false);
    expect.soft(r.meta).toEqual([hero.summary, hero.summary, hero.summary]);
  });
}

test('/ledger opens with the one-line summary', async ({ page }) => {
  await page.goto('/ledger');
  await expect(page.locator('meta[name=description]')).toHaveAttribute('content', hero.summary);
  const first = page.locator('main p:not(.back)').first();
  await expect(first).toHaveText(hero.summary);
});
