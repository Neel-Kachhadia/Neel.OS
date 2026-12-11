import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

// Devanagari on the site (Rozha One): every string is rendered with the site's subset and with the full original font
// (tests/fixtures, OFL) and must match pixel for pixel, so subsetting never drops the shaping (GSUB/GPOS: conjuncts, matras, nukta).
// And no conjunct may fall to a form that misreads: Rozha One's own प्त ligature reads as ब, so प्त is written with a joiner (प्‍त).
const MISREAD = [/प्त/u];
const ref = readFileSync('tests/fixtures/RozhaOne-Regular.ttf').toString('base64');

test('Devanagari renders like the full font, with no misreading conjunct', async ({ page }) => {
  await page.goto('/?tier=lite');
  await page.evaluate(() => document.fonts.ready);
  const res = await page.evaluate(async (b64) => {
    const face = new FontFace('RefRozha', Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer); await face.load(); document.fonts.add(face);
    const strings = [...document.querySelectorAll<HTMLElement>('.letter[lang="hi"]')].map((el) => ({ text: (el.querySelector('.sr') ?? el.querySelector('.l-face'))!.textContent!, family: getComputedStyle(el).fontFamily }));
    const draw = (s: string, family: string) => { const c = document.createElement('canvas'); c.width = 2000; c.height = 160; const x = c.getContext('2d')!; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#000'; x.font = `96px ${family}`; x.fillText(s, 10, 120); return x.getImageData(0, 0, c.width, c.height).data; };
    return strings.map(({ text, family }) => {
      for (const f of family.split(',')) document.fonts.check(`96px ${f}`, text);
      // (a pixel differs only if the other drawing has no ink within 2 px of it: renderers hint and position glyphs to a fraction
      // of a pixel differently (Linux's FreeType against Windows), while a dropped conjunct or matra moves whole strokes)
      const a = draw(text, family), b = draw(text, 'RefRozha'), W = 2000, H = 160, R = 2; let diff = 0, ink = 0;
      const near = (d: Uint8ClampedArray, X: number, Y: number) => { for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const x = X + dx, y = Y + dy; if (x >= 0 && y >= 0 && x < W && y < H && d[(y * W + x) * 4] < 128) return true; } return false; };
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, ia = a[i] < 128, ib = b[i] < 128; if (ia) ink++; if ((ia && !near(b, x, y)) || (ib && !near(a, x, y))) diff++; }
      const m = (f: string) => { const c = document.createElement('canvas').getContext('2d')!; c.font = `96px ${f}`; return c.measureText(text).width; };
      return { text, ink, diff, wa: m(family), wb: m('RefRozha') };
    });
  }, ref);
  if (process.env.CI && res.some((r) => r.diff / r.ink >= 0.01)) console.log('devanagari diagnostics', JSON.stringify(await page.evaluate(() => [...document.fonts].map((f) => [f.family, f.status, f.unicodeRange.slice(0, 60), f.weight]))), JSON.stringify(res));
  const texts = res.map((r) => r.text.normalize('NFC'));
  expect(texts).toContain('दलाल स्ट्रीट का बही-खाता'.normalize('NFC')); // the intro subtitle (renamed: The Dalal Street Ledger)
  expect(texts.join(' ')).not.toMatch(/फ़?ाइल|फ़ाइल/u); // the old subtitle (फ़ाइल्स) is gone
  expect(texts.some((t) => t.startsWith('समाप'))).toBe(true); // under CASE CLOSED
  expect(res.length).toBeGreaterThanOrEqual(2);
  for (const r of res) {
    expect(r.ink, `${r.text} is drawn`).toBeGreaterThan(500);
    expect(r.diff / r.ink, `${r.text}: site subset vs the full font`).toBeLessThan(0.01);
    expect(Math.abs(r.wa - r.wb) / r.wb, `${r.text}: the same width as with the full font`).toBeLessThan(0.01);
    for (const m of MISREAD) expect(r.text, `${r.text} uses a misreading conjunct`).not.toMatch(m);
  }
});
