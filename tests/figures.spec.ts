// Figures are swappable through the scene manifest: a cut-out named for a role replaces the code-drawn placeholder (FIGURE_BRIEF.md).
import { test, expect } from '@playwright/test';

test('a manifest cut-out replaces the placeholder at the same feet and height', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile-390', 'nobody is on the bench there');
  await page.goto('/?tier=high');
  await page.evaluate(() => scrollTo(0, document.getElementById('kavachpay')!.offsetTop + innerHeight * 1.7));
  await page.waitForFunction(() => (window as any).__engine.stages.find((s: any) => s.scene === 'kavachpay')?.spr, null, { timeout: 20000 });
  const at = () => page.evaluate(() => {
    const s = (window as any).__engine.stages.find((x: any) => x.scene === 'kavachpay'), a = s.vr.anchors.people.find((p: any) => p.role === 'bench.0');
    // (the sprites are drawn through the camera)
    const [X, Y] = s.map.p([a.x, a.y - a.h * 0.85]), q = s.spr.sx.getTransform().transformPoint(new DOMPoint(X, Y)), d = s.spr.sx.getImageData(Math.round(q.x), Math.round(q.y), 1, 1).data; return [d[0], d[1], d[2], d[3]];
  });
  expect(await at()).not.toEqual([255, 0, 255, 255]);
  await page.evaluate(() => { const s = (window as any).__engine.stages.find((x: any) => x.scene === 'kavachpay'), c = document.createElement('canvas'); c.width = 30; c.height = 60; const x = c.getContext('2d')!; x.fillStyle = '#ff00ff'; x.fillRect(0, 0, 30, 60); s.vr.anchors.figures = { 'bench.0': { src: c.toDataURL() } }; });
  await expect.poll(at, { timeout: 5000 }).toEqual([255, 0, 255, 255]);
});
