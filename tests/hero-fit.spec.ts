import { test, expect } from '@playwright/test';

// The intro card and both tickets fit and take clicks on first view at every size; the title, card and credits never overlap
// (a 1280x633 laptop window once had the credits over the card, the tickets hidden and unclickable)
const DESKTOP = [[1024, 600], [1280, 633], [1366, 768], [1440, 900], [1920, 1080], [2560, 1440]];
const PHONE = [[390, 844], [360, 640]];
const HERO = ['.t-name', '.t-in', '.t-1', '.t-2', '.t-deva', '.hero-card', '.billing'];

for (const [w, h] of [...DESKTOP, ...PHONE]) {
  test(`hero fits at ${w}x${h}: both tickets in view and clickable, nothing overlaps`, async ({ page }, info) => {
    test.skip((w < 600) !== (info.project.name === 'mobile-390'), 'each size on its own project');
    await page.setViewportSize({ width: w, height: h });
    await page.goto('/');
    await page.waitForTimeout(4000); // the title painted (to 2.75 s), the card inked (to 2.3 s), the billing printed (to 3.5 s)
    const r = await page.evaluate((sel) => {
      const box = (e: Element) => { const b = e.getBoundingClientRect(); return { x: b.left, y: b.top, r: b.right, b: b.bottom }; };
      const tickets = [...document.querySelectorAll('.hero-card .ticket')].map((t) => {
        const b = box(t), hit = document.elementFromPoint((b.x + b.r) / 2, (b.y + b.b) / 2);
        return { name: t.textContent, ...b, self: !!hit && t.contains(hit), hit: hit ? `${hit.tagName}.${hit.className} "${hit.textContent?.slice(0, 40)}"` : null };
      });
      // a box shown on screen: rendered, and at least partly inside the viewport (the credits may wait below the fold)
      const shown = sel.map((s) => { const e = document.querySelector(s); if (!e || !(e as HTMLElement).offsetParent && getComputedStyle(e).position !== 'fixed') return null; const b = box(e); return b.r > b.x && b.b > b.y && b.y < innerHeight && b.b > 0 ? { s, ...b } : null; }).filter(Boolean) as { s: string; x: number; y: number; r: number; b: number }[];
      const overlaps: string[] = [];
      for (let i = 0; i < shown.length; i++) for (let j = i + 1; j < shown.length; j++) {
        const a = shown[i], c = shown[j];
        if (Math.min(a.r, c.r) - Math.max(a.x, c.x) > 0.5 && Math.min(a.b, c.b) - Math.max(a.y, c.y) > 0.5) overlaps.push(`${a.s} / ${c.s}`);
      }
      const name = document.querySelector('.t-name')!.getBoundingClientRect().height;
      return { tickets, overlaps, vw: innerWidth, vh: innerHeight, name, shown };
    }, HERO);
    for (const t of r.tickets) {
      expect.soft(t.x, `${t.name} left`).toBeGreaterThanOrEqual(0);
      expect.soft(t.y, `${t.name} top`).toBeGreaterThanOrEqual(0);
      expect.soft(t.r, `${t.name} right`).toBeLessThanOrEqual(r.vw);
      expect.soft(t.b, `${t.name} bottom`).toBeLessThanOrEqual(r.vh);
      expect.soft(t.self, `${t.name} takes the click at its centre (got ${t.hit})`).toBe(true);
    }
    expect(r.tickets).toHaveLength(2);
    expect.soft(r.overlaps, 'hero elements overlapping').toEqual([]);
    // the title stays on screen horizontally
    for (const b of r.shown.filter((b) => b.s !== '.billing')) expect.soft(b.r, `${b.s} right edge`).toBeLessThanOrEqual(r.vw);
  });
}
