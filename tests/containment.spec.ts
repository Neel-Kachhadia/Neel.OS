import { test, expect, type Page } from '@playwright/test';

// Startup fix 3: rooms' stages skip rendering until near (content-visibility: auto). It must change no geometry: every element outside
// the stages, and each stage's own box, sits exactly where it sits with the rule off, at the top and scrolled into every room,
// in the Still and Mid tiers and in reduced motion. Left out: the intro's ticker and the rooms' state lines ("Day: 7 of 30"), which change
// as their simulations run, and the Still tier's reveal overlays, which show and hide with the reveal state.
// Each stage is measured without its runtime transform: on phones the band slides the stage up (translateY) by an amount that depends
// on whether the room's objects have loaded yet, which is timing, not layout (it made a 0.2 px flake at #fleetright).
const geometry = (p: Page) => p.evaluate(() => {
  const stages = [...document.querySelectorAll<HTMLElement>('.scene-room > .stage')], saved = stages.map((s) => s.style.transform);
  stages.forEach((s) => { s.style.transform = 'none'; });
  const out = [...document.querySelectorAll('body *')]
    .filter((e) => !e.closest('.ticker, .states, .now-still') && (!e.closest('.scene-room > .stage') || e.matches('.scene-room > .stage')))
    .map((e) => { const r = e.getBoundingClientRect(); return `${e.tagName}#${e.id} ${r.x.toFixed(2)},${(r.y + scrollY).toFixed(2)},${r.width.toFixed(2)},${r.height.toFixed(2)}`; });
  stages.forEach((s, i) => { s.style.transform = saved[i]; });
  return out;
});
const OFF = '.scene-room > .stage { content-visibility: visible !important }';

for (const [tier, rm] of [['lite', false], ['mid', false], ['mid', true]] as const) {
  test(`stages skip rendering until near, and nothing moves: ${tier}${rm ? ', reduced motion' : ''}`, async ({ page }) => {
    test.setTimeout(90000);
    const open = async (p: Page, css: string) => {
      if (rm) await p.emulateMedia({ reducedMotion: 'reduce' });
      if (css) await p.route((u) => u.pathname === '/', async (r) => { const res = await r.fetch(); await r.fulfill({ response: res, body: (await res.text()).replace('</head>', `<style>${css}</style></head>`) }); });
      await p.goto(`/?tier=${tier}`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
    };
    const off = await page.context().newPage(); // same device settings
    await open(page, ''); await open(off, OFF);
    await page.waitForTimeout(3500); // the title sequence and the first-screen entrances settle on both
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('.scene-room > .stage')!).contentVisibility)).toBe('auto');
    expect(await geometry(page)).toEqual(await geometry(off));
    for (const id of ['artc', 'fleetright', 'neurofin', 'contact']) {
      for (const p of [page, off]) await p.evaluate((id) => document.getElementById(id)!.scrollIntoView(), id);
      await page.waitForTimeout(300);
      // the end card's poster lists the visit's facts once its code is in (as the credits come near): both pages in the same state
      if (id === 'contact') for (const p of [page, off]) await expect.poll(() => p.evaluate(() => !!document.querySelector('.poster-facts li')), { timeout: 15000 }).toBe(true);
      expect(await geometry(page), `scrolled to ${id}`).toEqual(await geometry(off));
    }
    await off.close();
  });
}
