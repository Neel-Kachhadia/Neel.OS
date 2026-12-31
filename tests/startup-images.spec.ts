import { test, expect } from '@playwright/test';

// Startup fix 4: at load, before any interaction, only pictures near the screen are fetched, decoded and painted: the intro's and the
// next room's (ARTC; the next scene is prepared a screen ahead). Far rooms' stages skip rendering (content-visibility, fix 3), their
// manifests come in idle time and their paintings only as they approach. Both the Still tier and Auto before WebGL wakes.
for (const q of ['', '?tier=lite']) {
  test(`at load only the near pictures: ${q || 'Auto'}`, async ({ page }) => {
    const scenes = new Set<string>(), urls: string[] = [], t0 = performance.now();
    page.on('request', (r) => { const m = r.url().match(/\/scenes\/([a-z]+)\/(?!manifest)/); if (r.resourceType() === 'image' && m) { scenes.add(m[1]); urls.push(`${Math.round(performance.now() - t0)}ms ${r.url().split('/scenes/')[1]} ${r.frame()?.url() === page.url() ? '' : 'frame'} ${r.isNavigationRequest() ? 'nav' : ''}`); } });
    await page.goto('/' + q); await page.waitForTimeout(4000); // no interaction: WebGL never wakes
    if (process.env.CI && [...scenes].length > 2) console.log('startup-images diagnostics', urls.filter((u) => !/ (intro|artc)\//.test(' ' + u.split(' ')[1])).slice(0, 15).join(' | '), JSON.stringify(await page.evaluate(() => ({ conn: (navigator as unknown as { connection?: { effectiveType?: string; rtt?: number; downlink?: number } }).connection && { e: (navigator as any).connection.effectiveType, rtt: (navigator as any).connection.rtt, d: (navigator as any).connection.downlink },
      vh: innerHeight, imgs: [...document.querySelectorAll<HTMLImageElement>('.scene-room .stage img')].filter((i) => i.complete && i.naturalWidth > 0).map((i) => [i.closest('.scene-room')!.id, Math.round(i.getBoundingClientRect().top), i.loading, i.currentSrc.split('/').slice(-3).join('/')]).slice(0, 12),
      rooms: [...document.querySelectorAll<HTMLElement>('.scene-room')].map((r) => [r.id, Math.round(r.getBoundingClientRect().top), Math.round(r.getBoundingClientRect().height)]) }))));
    expect([...scenes]).toContain('intro'); expect([...scenes].filter((s) => s !== 'intro' && s !== 'artc')).toEqual([]);
    // and nothing far is painted: every decoded picture of a room stage beyond the next one is still unloaded
    const far = await page.evaluate(() => [...document.querySelectorAll<HTMLImageElement>('.scene-room:not(#artc) > .stage img')].filter((i) => i.complete && i.naturalWidth > 0).length);
    expect(far).toBe(0);
  });
}

test('a still picture gives way to the living scene when motion starts, and comes back up to date when it stops', async ({ page }) => {
  test.setTimeout(90000);
  await page.goto('/?tier=lite#fleetright'); const st = page.locator('#fleetright > .stage'), still = st.locator('.still'), tier = (t: string) => page.evaluate((t) => (window as any).__engine.setTier(t), t);
  await expect(still).toBeVisible({ timeout: 20000 });
  await page.mouse.move(200, 200); await page.mouse.move(220, 210);
  await tier('mid'); await expect(st).toHaveAttribute('data-gl', 'on', { timeout: 30000 }); await expect(still).toBeHidden();
  await tier('lite'); await expect(still).toBeVisible({ timeout: 20000 });
});
