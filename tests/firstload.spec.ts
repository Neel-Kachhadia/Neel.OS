// The first screen of a fresh visit (empty cache): after four seconds its painting is there, every time, however the visitor behaves meanwhile; and
// until it is there its words stand on a dark ground and can be read. (scripts/first-load.mjs does the same with a slow connection, with pictures.)
import { test, expect, type Browser } from '@playwright/test';

const CI = process.env.CI ? 2 : 1;
const lum = (c: number[]) => { const f = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
const contrast = (a: number[], b: number[]) => { const [p, q] = [lum(a), lum(b)].sort((x, y) => y - x); return (p + 0.05) / (q + 0.05); };

test('thirty fresh loads: the painting is there after four seconds, every time', async ({ browser, viewport, isMobile, hasTouch }) => {
  test.setTimeout(240000 * CI); const bad: string[] = []; let next = 0;
  const one = async (i: number, b: Browser) => {
    const c = await b.newContext({ viewport, isMobile, hasTouch }), p = await c.newPage(); await p.goto('http://localhost:3100/', { waitUntil: 'commit' });
    if (i % 5 === 1) for (let k = 0; k < 8; k++) { await p.mouse.move(150 + k * 10, 300).catch(() => {}); await p.waitForTimeout(60); }
    if (i % 5 > 1) { await p.waitForTimeout([600, 500, 1500][(i % 5) - 2]); await p.mouse.move(200, 300); if (i % 5 === 3) await p.mouse.wheel(0, 40).catch(() => {}); }
    await p.waitForTimeout(4000 - (i % 5) * 300);
    const r = await p.evaluate(() => { const s = document.querySelector<HTMLElement>('#intro [data-stage]')!; return { gl: s.dataset.gl, pics: [...s.querySelectorAll<HTMLImageElement>('.painting img')].filter((q) => q.getClientRects().length).map((q) => q.complete && q.naturalWidth > 0) }; });
    if (r.gl !== 'on' && (!r.pics.length || r.pics.includes(false))) bad.push(`load ${i}: ${JSON.stringify(r)}`); await c.close();
  };
  await Promise.all([0, 1, 2].map(async () => { while (next < 30) await one(next++, browser); })); expect(bad).toEqual([]);
});

test('before the painting has come, and if it never comes, the words stand on a dark ground and can be read', async ({ page }) => {
  await page.route(/\/scenes\//, (r) => r.abort()); await page.goto('/', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(800);
  const words = await page.evaluate(() => { const rgb = (s: string) => (s.match(/[\d.]+/g) ?? []).map(Number), sec = document.querySelector('.scene-intro')!, out: { text: string; ink: number[]; ground: number[]; big: boolean }[] = [];
    for (const e of sec.querySelectorAll<HTMLElement>('h1, h1 *, p, a, button')) { const own = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent!.trim()).join(''), b = e.getBoundingClientRect(); if (!own || b.width < 20 || b.top > innerHeight || b.bottom < 0) continue; const st = getComputedStyle(e); if (st.visibility === 'hidden' || +st.opacity < 0.5 || e.closest('.sr')) continue;
      // what is under the word: the first thing below it that has a colour
      let ground = [0, 0, 0]; for (const u of document.elementsFromPoint(Math.min(innerWidth - 2, b.left + b.width / 2), b.top + b.height / 2)) { const q = getComputedStyle(u), g = rgb(q.backgroundColor); if (q.backgroundImage !== 'none' && /url|gradient/.test(q.backgroundImage)) { ground = []; break; } if (g.length === 3 || g[3] === 1) { ground = g; break; } const wall = ['::after', '::before'].map((k) => getComputedStyle(u, k)).find((w) => w.position === 'absolute' && parseFloat(w.width) >= u.clientWidth - 9 && parseFloat(w.height) >= u.clientHeight - 9 && rgb(w.backgroundColor).length === 3); if (wall) { ground = rgb(wall.backgroundColor); break; } } // (or a wall laid behind it)
      if (ground.length) out.push({ text: own.slice(0, 40), ink: rgb(st.color), ground, big: parseFloat(st.fontSize) >= 24 }); } return out; });
  expect(words.length, 'words were looked at').toBeGreaterThan(1); for (const w of words) expect.soft(contrast(w.ink, w.ground), `"${w.text}" ${w.ink} on ${w.ground}`).toBeGreaterThanOrEqual(w.big ? 3 : 4.5);
});
