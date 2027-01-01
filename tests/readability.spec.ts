// Readability on every view: rendered text is at least 15 px, and contrast is 4.5:1 for body text (3:1 for large text, WCAG).
// Text on a solid backing is checked against that colour; text over a painting against the painting's own pixels
// (a screenshot with all text hidden), taking the 10th-percentile pixel so a busy patch cannot hide behind an average.
// Lettered display lines are checked face against their ink outline. Runs on the Still tier so the paintings are <img>s.
import { test, expect, type Page } from '@playwright/test';

const room = async (p: Page, id: string, open: boolean) => {
  await p.evaluate(([id, k]) => { const h = document.querySelector<HTMLDetailsElement>(`#${id} .how`); if (h) h.open = false; document.querySelector(`#${id} .after`)?.removeAttribute('data-open'); const s = document.getElementById(id as string)!; scrollTo(0, s.offsetTop + innerHeight * (s.matches('.whole') ? 1.55 : k as number)); }, [id, p.viewportSize()!.width < 600 ? 2.1 : 2.5] as const);
  if (open) { await p.locator(`#${id} a[data-how]`).click(); await p.locator(`#${id} .results`).scrollIntoViewIfNeeded(); } await p.waitForTimeout(500);
};
const VIEWS: [string, (p: Page) => Promise<void>][] = [
  ['first screen', async (p) => { await p.waitForTimeout(1200); }],
  ['the ledger', async (p) => { await p.locator('#open-ledger').evaluate((e) => e.scrollIntoView()); }],
  ['the ledger, further', async (p) => { await p.locator('#l-proj').scrollIntoViewIfNeeded(); }],
  ...['artc', 'inferscale', 'fleetright', 'kavachpay', 'bharatterminal', 'neurofin'].flatMap((id): [string, (p: Page) => Promise<void>][] => [
    [`${id} title card`, async (p) => { await p.evaluate((id) => scrollTo(0, document.getElementById(id)!.offsetTop), id); }], [`${id} room`, (p) => room(p, id, false)], [`${id}: how it works`, (p) => room(p, id, true)]]),
  ['the last screen', async (p) => { await p.locator('#contact').scrollIntoViewIfNeeded(); await p.waitForTimeout(500); }],
  ['the last screen, power off', async (p) => { await p.locator('#contact .board').click(); await expect(p.locator('.end-state')).toHaveText(/Graphics are off/); }],
];

type Item = { text: string; px: number; large: boolean; fg: number[]; bg: number[] | null; rect: number[]; letter?: number[][] };

const collect = (p: Page) => p.evaluate(() => {
  const rgb = (c: string) => { const m = c.match(/[\d.]+/g)!.map(Number); return [m[0], m[1], m[2], m[3] ?? 1]; };
  const out: Item[] = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set<Element>();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement!; if (!el.checkVisibility()) continue; /* (the menu's closed route) */ if (!n.textContent!.trim() || seen.has(el)) continue; seen.add(el);
    if ((el.closest('.states')?.clientWidth ?? 9) <= 1) continue; /* (the phone shows those two in the painting itself: NeuroFin) */ if (el.closest('.sr, .tier-l, [aria-hidden="true"]:not(.ticker):not(.tag):not(.titlecard):not(.l-face), .l-ext, .l-out, script, style, option, .srcline')) continue;
    const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
    let vis = true; for (let a: Element | null = el; a; a = a.parentElement) { const s = getComputedStyle(a); if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity < 0.5) { vis = false; break; } } if (!vis) continue;
    // topmost at its centre? (text covered by the nav or a panel is not what the visitor reads)
    const top = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2)));
    if (top && !el.contains(top) && !top.contains(el) && !el.closest('.letter')) continue;
    const cs = getComputedStyle(el), k = el.offsetHeight ? r.height / el.offsetHeight : 1, scale = Math.abs(k - 1) < 0.05 ? 1 : k /* offsetHeight is rounded: only a real transform scales */, px = parseFloat(cs.fontSize) * scale;
    const large = px >= 24 || (px >= 18.66 && +cs.fontWeight >= 700);
    const L = el.closest('.letter'); let letter: number[][] | undefined;
    if (L) { const ls = getComputedStyle(L); const v = (k: string) => { const d = document.createElement('i'); d.style.color = ls.getPropertyValue(k); document.body.append(d); const c = rgb(getComputedStyle(d).color); d.remove(); return c; };
      letter = [v('--face'), v('--face2'), v('--o')]; }
    // effective background: composite backgrounds up the tree until opaque; stop at the painting
    // a cut board paints its own shape (::before): its words are read against the picture's own pixels
    let cut = false; for (let a: Element | null = el; a && !a.matches('.stage, .panel, main, body'); a = a.parentElement) if (['::before', '::after'].some((q) => { const b = getComputedStyle(a!, q); return b.content !== 'none' && (b.clipPath !== 'none' || a!.matches('.topnav')); })) cut = true;
    let bg: number[] | null = null, layers: number[][] = [];
    for (let a: Element | null = el; a; a = a.parentElement) { if (a.matches('.stage, .scene-intro')) break; const c = rgb(getComputedStyle(a).backgroundColor); if (c[3] > 0) layers.push(c); if (c[3] >= 1) { bg = [0, 0, 0]; break; } if (a === document.documentElement) { bg = [0, 0, 0]; } }
    if (cut) bg = null; if (bg) { bg = [255, 255, 255]; for (const c of layers.reverse()) bg = bg.map((v, i) => v * (1 - c[3]) + c[i] * c[3]); }
    out.push({ text: n.textContent!.trim().slice(0, 40), px, large: large || !!letter, fg: rgb(cs.color), bg, rect: ((g) => { g.selectNodeContents(n!); const q = g.getBoundingClientRect(), e = q.height > px * 1.3 ? px * 0.22 : 0; return [q.left, q.top + e, q.width, q.height - 2 * e]; /* (the letters, not the font's empty space over and under them) */ })(document.createRange()), letter });
  }
  return out;
});

const lum = ([r, g, b]: number[]) => { const f = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const ratio = (a: number[], b: number[]) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

test('every view: text at least 15 px, contrast 4.5:1 (3:1 large) on both layers', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto('/?tier=lite');
  const fails: string[] = [];
  for (const [view, go] of VIEWS) {
    await go(page); await page.waitForTimeout(400);
    // colours caught mid-transition are not what the visitor reads (a control fading from stamped to ready measured 3.18:1 once): wait for finite transitions and animations to end
    await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || (a.effect?.getComputedTiming().iterations ?? 1) === Infinity), undefined, { timeout: 4000 }).catch(() => {});
    const items = await collect(page);
    // the painting behind, with every glyph hidden
    await page.addStyleTag({ content: '*, *::before, *::after { color: transparent !important; -webkit-text-stroke-color: transparent !important; text-shadow: none !important; } .l-face { background: none !important; }' }).then((h) => h.evaluate((s) => (s as Element).setAttribute('id', 'hide-text')));
    const shot = (await page.screenshot()).toString('base64');
    await page.evaluate(() => document.getElementById('hide-text')?.remove());
    const samples = await page.evaluate(async ([b64, rects]) => {
      const img = new Image(); img.src = `data:image/png;base64,${b64}`; await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d')!; x.drawImage(img, 0, 0); const k = img.width / innerWidth;
      return (rects as number[][]).map(([l, t, w, h]) => { const px: number[][] = []; for (let i = 0; i < 64; i++) { const sx = Math.round((l + w * ((i % 8) + 0.5) / 8) * k), sy = Math.round((t + h * (Math.floor(i / 8) + 0.5) / 8) * k); if (sx < 0 || sy < 0 || sx >= c.width || sy >= c.height) continue; const d = x.getImageData(sx, sy, 1, 1).data; px.push([d[0], d[1], d[2]]); } return px; });
    }, [shot, items.map((i) => i.rect)] as const);
    items.forEach((it, i) => {
      if (it.px < 14.95) fails.push(`${view}: "${it.text}" is ${it.px.toFixed(1)} px`);
      if (it.letter) { const [f1, f2, o] = it.letter; let r = Math.min(ratio(f1, o), ratio(f2, o));
        if (r < 1.2 && it.bg) r = Math.min(ratio(f1, it.bg), ratio(f2, it.bg)); // outline is the face colour: the ground carries the contrast
        if (r < 3) fails.push(`${view}: lettering "${it.text}" ${r.toFixed(2)}:1`); return; }
      const need = it.large ? 3 : 4.5;
      const r = it.bg ? ratio(it.fg, it.bg) : (() => { const rs = samples[i].map((p) => ratio(it.fg, p)).sort((a, b) => a - b); return rs.length ? rs[Math.floor(rs.length * 0.1)] : 21; })();
      if (r < need) fails.push(`${view}: "${it.text}" ${r.toFixed(2)}:1 ${it.bg ? 'on its backing' : 'over the painting'} (needs ${need})`);
    });
  }
  expect(fails, fails.join('\n')).toEqual([]);
});
