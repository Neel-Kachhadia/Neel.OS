import { test, expect } from '@playwright/test';

// Phone: the scene keeps the top ~40% while the panel scrolls beneath it, so the scene and its controls are seen together.
test('phone rooms: scene band above the controls, nothing pinned over the copy', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile-390', 'phone layout');
  // retried once on a network change only (Windows dropped the connection mid-run once: net::ERR_NETWORK_CHANGED)
  await page.goto('/').catch((e: Error) => { if (!/ERR_NETWORK_CHANGED/.test(e.message)) throw e; return page.goto('/'); });
  for (const id of ['artc', 'inferscale', 'fleetright', 'kavachpay', 'bharatterminal', 'neurofin']) {
    await page.locator(`#${id} .bench`).evaluate((b) => scrollTo(0, scrollY + b.getBoundingClientRect().top - innerHeight * 0.42)); // controls just under the band
    await expect.poll(() => page.locator(`#${id} > .panel`).evaluate((p) => p.style.clipPath)).toMatch(/^inset\(\d/);
    const m = await page.evaluate((id) => {
      const vh = innerHeight, panel = document.querySelector<HTMLElement>(`#${id} > .panel`)!, bench = document.querySelector(`#${id} .bench`)!.getBoundingClientRect();
      const cut = parseFloat(panel.style.clipPath.slice(6)) + panel.getBoundingClientRect().top;
      return { vh, cut, benchTop: bench.top, benchBottom: bench.bottom, pinned: getComputedStyle(document.querySelector(`#${id} .bench`)!).position };
    }, id);
    expect(m.cut / m.vh, id).toBeGreaterThan(0.38); expect(m.cut / m.vh, id).toBeLessThan(0.42); // the band
    expect(m.benchTop, id).toBeGreaterThanOrEqual(m.cut); expect(m.benchBottom, id).toBeLessThanOrEqual(m.vh); // controls in view beneath it
    expect(m.pinned, id).not.toMatch(/fixed|sticky/);
  }
});
