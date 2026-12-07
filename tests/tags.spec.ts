import { test, expect, type Page } from '@playwright/test';

// Under "Reveal all" every room shows its tags and stamps at once. None may overlap another, or sit under the site's nav.
// Tags are tilted, so each is tested as its real rotated rectangle (separating axes), not its axis-aligned box.
// Phone: only what shows in the scene band counts (the panel covers the rest of the stage).
const ROOMS = ['artc', 'inferscale', 'fleetright', 'kavachpay', 'bharatterminal', 'neurofin'];

async function open(page: Page, id: string, phone: boolean) {
  if (phone) await page.locator(`#${id} .bench`).evaluate((b) => scrollTo(0, scrollY + b.getBoundingClientRect().top - innerHeight * 0.42));
  else await page.evaluate((id) => scrollTo(0, document.getElementById(id)!.offsetTop + innerHeight * 1.7), id);
  await page.waitForTimeout(900);
  // the room must have loaded (masks, objects, layout) before Reveal all: clicked earlier, a phone once showed no tags
  await expect(page.locator(`#${id} [data-stage]`)).toHaveAttribute('data-loaded', 'on', { timeout: 20000 });
  await page.locator(`#${id}`).getByRole('button', { name: 'Reveal all' }).click();
  await page.waitForTimeout(1400); // the stamps land (.55 s) and the camera settles
}

test('Reveal all: the tags of every room clear each other and the nav', async ({ page }, info) => {
  test.setTimeout(90000);
  const phone = info.project.name === 'mobile-390';
  await page.goto('/');
  for (const id of ROOMS) {
    await open(page, id, phone);
    const r = await page.evaluate(({ id, phone }) => {
      type P = [number, number];
      const nav = document.querySelector('.topnav')!.getBoundingClientRect(), panel = document.querySelector<HTMLElement>(`#${id} > .panel`)!;
      const cut = phone && panel.style.clipPath.startsWith('inset(') ? parseFloat(panel.style.clipPath.slice(6)) + panel.getBoundingClientRect().top : innerHeight;
      // a tag's corners: its untransformed size, turned by its transform's angle about its centre
      const quad = (el: HTMLElement): P[] => {
        const b = el.getBoundingClientRect(), m = new DOMMatrix(getComputedStyle(el).transform), a = Math.atan2(m.b, m.a), s = Math.hypot(m.a, m.b);
        const w = (el.offsetWidth * s) / 2, h = (el.offsetHeight * s) / 2, cx = b.left + b.width / 2, cy = b.top + b.height / 2, c = Math.cos(a), n = Math.sin(a);
        return ([[-w, -h], [w, -h], [w, h], [-w, h]] as P[]).map(([x, y]) => [cx + x * c - y * n, cy + x * n + y * c]);
      };
      const overlap = (A: P[], B: P[], pad = 1) => {
        for (const Q of [A, B]) for (let i = 0; i < 4; i++) {
          const [x0, y0] = Q[i], [x1, y1] = Q[(i + 1) % 4], ax = y0 - y1, ay = x1 - x0, L = Math.hypot(ax, ay);
          const pa = A.map(([x, y]) => (x * ax + y * ay) / L), pb = B.map(([x, y]) => (x * ax + y * ay) / L);
          if (Math.max(...pa) - pad <= Math.min(...pb) || Math.max(...pb) - pad <= Math.min(...pa)) return false;
        }
        return true;
      };
      const tags = [...document.querySelectorAll<HTMLElement>(`#${id} .tag.on[data-active="true"]`)]
        .filter((t) => !t.hidden && getComputedStyle(t).opacity !== '0')
        .map((t) => ({ name: t.textContent!.trim().slice(0, 30), q: quad(t) }))
        .filter((t) => Math.min(...t.q.map((p) => p[1])) < cut && Math.max(...t.q.map((p) => p[1])) > 0); // in view (phone: in the band)
      const navQ: P[] = [[nav.left, nav.top], [nav.right, nav.top], [nav.right, nav.bottom], [nav.left, nav.bottom]];
      const bad: string[] = [];
      tags.forEach((a, i) => { if (overlap(a.q, navQ)) bad.push(`${a.name} / nav`); tags.slice(i + 1).forEach((b) => { if (overlap(a.q, b.q)) bad.push(`${a.name} / ${b.name}`); }); });
      return { n: tags.length, bad };
    }, { id, phone });
    expect.soft(r.n, `${id}: tags shown`).toBeGreaterThan(0);
    expect.soft(r.bad, id).toEqual([]);
    await page.locator(`#${id}`).getByRole('button', { name: 'Cover all' }).click();
  }
});
