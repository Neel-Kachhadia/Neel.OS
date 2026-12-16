// C4 copy: nothing marked DRAFT ships, and every string keeps the limit COPY_REVIEW.md set for it (what the layout holds at 390 px).
// The limits are checked on the copy itself (every live state, not only the one on screen) and on the rendered page at both widths:
// the case question lines hold on their sign without shrinking, and no limited line overflows its box.
import { test, expect } from '@playwright/test';
import { hero } from '../content/site';
import { intro, artc } from '../content/artc';
import { inferscale } from '../content/inferscale';
import { fleetright } from '../content/fleetright';
import { kavachpay } from '../content/kavachpay';
import { bharatterminal } from '../content/bharatterminal';
import { neurofin } from '../content/neurofin';
import { ending } from '../content/site';
import { FESTIVALS } from '../lib/festivals';

type Seg = string | { text: string };
const txt = (s: Seg[] | string) => (typeof s === 'string' ? s : s.map((x) => (typeof x === 'string' ? x : x.text)).join(''));
const LONGEST_FEST = FESTIVALS.map(([, n]) => n).sort((a, b) => b.length - a.length)[0];

test('every string within its limit (COPY_REVIEW.md)', () => {
  const over: string[] = [];
  const at = (id: string, s: string, max: number) => { if ([...s].length > max) over.push(`${id}: ${[...s].length} > ${max}: "${s}"`); };
  at('hero.summary', hero.summary, 180); at('hero.tagline', intro.billing.tag, 48); at('ending.note', ending.note, 40);
  const rooms = { artc, inferscale, fleetright, kavachpay, bharatterminal, neurofin } as Record<string, any>;
  for (const [id, c] of Object.entries(rooms)) {
    const nf = id === 'neurofin';
    c.question.forEach((q: string, i: number) => at(`${id}.question.${i + 1}`, q, 16));
    at(`${id}.headline`, c.headline, 36); at(`${id}.sentence`, c.sentence, 130); at(`${id}.caption`, txt(c.caption), 280);
    for (const [k, v] of Object.entries(c.live as Record<string, Seg[]>)) at(`${id}.live.${k}`, txt(v).replace('{festival}', LONGEST_FEST), nf ? 130 : 180);
    c.verdict.forEach((v: string, i: number) => at(`${id}.verdict.${i + 1}`, v, nf ? 70 : 90));
  }
  expect(over, over.join('\n')).toEqual([]);
});

// J06 (jury 2026-12-16): the restored feed called simulated values "Real prices" while the plate and the case file say every price
// is invented: every price is "from the simulated feed", and the notice stays in the scene's description and its case-file line
test('J06: BharatTerminal never calls a price real; the invented-price notice is in the description and the house line', () => {
  const all = JSON.stringify(bharatterminal);
  expect(all).not.toMatch(/real price/i);
  for (const k of ['back', 'back-guess'] as const) expect(txt((bharatterminal.live as Record<string, Seg[]>)[k])).toContain('Prices from the simulated feed');
  expect(bharatterminal.alt).toMatch(/prices are invented and not market data/);
  expect(bharatterminal.sim).toMatch(/Every price is invented, not market data/);
});

for (const path of ['/', '/resume', '/contact', '/artc', '/neurofin', '/ledger']) {
  test(`no DRAFT badge or [DRAFT] marker rendered: ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('.draft')).toHaveCount(0);
    const text = await page.evaluate(() => document.body.innerText + ' ' + document.title);
    expect(text).not.toMatch(/\[?DRAFT\]?/);
    expect(await page.content()).not.toMatch(/\[DRAFT\]|>DRAFT</);
  });
}

test('limited lines fit their boxes at this width; case questions hold on their sign', async ({ page }) => {
  await page.goto('/?tier=lite');
  const bad = await page.evaluate(() => {
    const out: string[] = [];
    const sel = '.summary, .tagline, .case-q .letter, .h3, .lede, .caption, .live, .v-line, .end-note, .poster-h, .poster-note, .tc-board .letter';
    for (const el of document.querySelectorAll<HTMLElement>(sel)) {
      const box = el.closest('.panel, .tc-board, .billing, .end, .poster, section') as HTMLElement | null;
      const r = el.getBoundingClientRect(), b = box?.getBoundingClientRect();
      if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== 'visible') out.push(`overflows: ${el.className} "${el.textContent!.slice(0, 40)}"`);
      if (b && b.width && (r.left < b.left - 1 || r.right > b.right + 1)) out.push(`outside its box: ${el.className} "${el.textContent!.slice(0, 40)}"`);
    }
    // each question line stays one line on its sign (the lettering shrinks rather than wrap; a line past 16 characters would)
    for (const l of document.querySelectorAll<HTMLElement>('.tc-board .letter, .case-q .letter')) {
      const face = l.querySelector<HTMLElement>('.l-face'); if (!face) continue;
      const lh = parseFloat(getComputedStyle(face).lineHeight) || parseFloat(getComputedStyle(face).fontSize) * 1.2;
      if (face.getBoundingClientRect().height > lh * 1.5) out.push(`question wraps: "${l.textContent!.slice(0, 30)}"`);
    }
    return out;
  });
  expect(bad, bad.join('\n')).toEqual([]);
});

test('the résumé page leaves out the lines without a source (no CHECK mark shown)', async ({ page }) => {
  const { resume } = await import('../content/resume');
  const flagged = resume.projects.flatMap((p) => p.items.filter((i) => i.flag).map((i) => i.text));
  await page.goto('/resume');
  const text = await page.locator('main').innerText();
  expect(text).not.toMatch(/CHECK/);
  for (const t of flagged) expect(text).not.toContain(t.slice(0, 60));
  await expect(page.locator('.resume article li').first()).toBeVisible();
});
