import { test, expect } from '@playwright/test';

// Startup fix 4: at load, before any interaction, only pictures near the screen are fetched, decoded and painted: the intro's and the
// next room's (ARTC; the next scene is prepared a screen ahead). Far rooms' stages skip rendering (content-visibility, fix 3), their
// manifests come in idle time and their paintings only as they approach. Both the Still tier and Auto before WebGL wakes.
for (const q of ['', '?tier=lite']) {
  test(`at load only the near pictures: ${q || 'Auto'}`, async ({ page }) => {
    const scenes = new Set<string>();
    page.on('request', (r) => { const m = r.url().match(/\/scenes\/([a-z]+)\/(?!manifest)/); if (r.resourceType() === 'image' && m) scenes.add(m[1]); });
    await page.goto('/' + q); await page.waitForTimeout(4000); // no interaction: WebGL never wakes
    expect([...scenes].sort()).toEqual(['artc', 'intro']);
    // and nothing far is painted: every decoded picture of a room stage beyond the next one is still unloaded
    const far = await page.evaluate(() => [...document.querySelectorAll<HTMLImageElement>('.scene-room:not(#artc) > .stage img')].filter((i) => i.complete && i.naturalWidth > 0).length);
    expect(far).toBe(0);
  });
}
