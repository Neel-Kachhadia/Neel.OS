// Readability on every view: rendered text is at least 15 px (the DRAFT badges, which never ship, aside), and contrast is 4.5:1 for body text (3:1 for large text, WCAG).
// Text on a solid backing is checked against that colour; text over a painting against the painting's own pixels
// (a screenshot with all text hidden), taking the 10th-percentile pixel so a busy patch cannot hide behind an average.
// Lettered display lines are checked face against their ink outline. Runs on the Still tier so the paintings are <img>s.
import { test, expect, type Page } from '@playwright/test';

const VIEWS: [string, (p: Page) => Promise<void>][] = [
  ['hero', async (p) => { await p.waitForTimeout(3800); }], // the title painted (to 2.7 s) and the billing printed (to 3.5 s)
  ['artc title card', async (p) => { await p.evaluate(() => scrollTo(0, document.getElementById('artc')!.offsetTop)); }],
  ['artc room', async (p) => { await p.evaluate(() => scrollTo(0, document.getElementById('artc')!.offsetTop + innerHeight * 1.9)); await p.locator('#artc').getByRole('button', { name: 'Reveal all' }).click(); await p.waitForTimeout(600); }],
  ['inferscale room', async (p) => { await p.evaluate(() => scrollTo(0, document.getElementById('inferscale')!.offsetTop + innerHeight * 1.9)); await p.locator('#inferscale').getByRole('button', { name: 'Reveal all' }).click(); await p.waitForTimeout(600); }],
  ['inferscale cards', async (p) => { await p.locator('#inferscale .results').scrollIntoViewIfNeeded(); }],
  ['fleetright room', async (p) => { await p.evaluate(() => scrollTo(0, document.getElementById('fleetright')!.offsetTop + innerHeight * 1.9)); await p.locator('#fleetright').getByRole('button', { name: 'Reveal all' }).click(); await p.waitForTimeout(600); }],
  ['fleetright cards', async (p) => { await p.locator('#fleetright .results').scrollIntoViewIfNeeded(); }],
  ['kavachpay room', async (p) => { await p.evaluate(() => scrollTo(0, document.getElementById('kavachpay')!.offsetTop + innerHeight * 1.9)); await p.locator('#kavachpay').getByRole('button', { name: 'Reveal all' }).click(); await p.waitForTimeout(600); }],
  ['kavachpay credits', async (p) => { await p.locator('#kavachpay .credits').scrollIntoViewIfNeeded(); }],
  ['bharatterminal room', async (p) => { await p.evaluate(() => scrollTo(0, document.getElementById('bharatterminal')!.offsetTop + innerHeight * 1.9)); await p.locator('#bharatterminal').getByRole('button', { name: 'Reveal all' }).click(); await p.waitForTimeout(600); }],
  ['bharatterminal cards', async (p) => { await p.locator('#bharatterminal .card').first().scrollIntoViewIfNeeded(); }],
  ['artc cards', async (p) => { await p.locator('#artc .results').scrollIntoViewIfNeeded(); }],
  ['artc verdict', async (p) => { await p.locator('#artc .verdict').scrollIntoViewIfNeeded(); }],
  ['neurofin room', async (p) => { await p.evaluate(() => scrollTo(0, document.getElementById('neurofin')!.offsetTop + innerHeight * 1.9)); await p.locator('#neurofin').getByRole('button', { name: 'Reveal all' }).click(); await p.waitForTimeout(600); }],
  ['neurofin cards', async (p) => { await p.locator('#neurofin .card').first().scrollIntoViewIfNeeded(); }],
  ['credits', async (p) => { await p.locator('#credits .roll-cases li').nth(3).scrollIntoViewIfNeeded(); }],
  ['credits end', async (p) => { await p.locator('#credits .roll-by').scrollIntoViewIfNeeded(); }],
  ['end card', async (p) => { await p.locator('#contact').scrollIntoViewIfNeeded(); }],
];

type Item = { text: string; px: number; large: boolean; fg: number[]; bg: number[] | null; rect: number[]; letter?: number[][] };

const collect = (p: Page) => p.evaluate(() => {
  const rgb = (c: string) => { const m = c.match(/[\d.]+/g)!.map(Number); return [m[0], m[1], m[2], m[3] ?? 1]; };
  const out: Item[] = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set<Element>();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement!; if (!n.textContent!.trim() || seen.has(el)) continue; seen.add(el);
    if (el.closest('.sr, .tier-l, [aria-hidden="true"]:not(.ticker):not(.tag):not(.titlecard):not(.l-face), .l-ext, .l-out, script, style, option, .srcline')) continue;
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
    let bg: number[] | null = null, layers: number[][] = [];
    for (let a: Element | null = el; a; a = a.parentElement) { if (a.matches('.stage, .scene-intro')) break; const c = rgb(getComputedStyle(a).backgroundColor); if (c[3] > 0) layers.push(c); if (c[3] >= 1) { bg = [0, 0, 0]; break; } if (a === document.documentElement) { bg = [0, 0, 0]; } }
    if (bg) { bg = [255, 255, 255]; for (const c of layers.reverse()) bg = bg.map((v, i) => v * (1 - c[3]) + c[i] * c[3]); }
    out.push({ text: n.textContent!.trim().slice(0, 40), px, large: large || !!letter, fg: rgb(cs.color), bg, rect: [r.left, r.top, r.width, r.height], letter });
  }
  return out;
});

const lum = ([r, g, b]: number[]) => { const f = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const ratio = (a: number[], b: number[]) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

test('every view: text at least 15 px (DRAFT badges aside), contrast 4.5:1 (3:1 large) on both layers', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto('/?tier=lite');
  const fails: string[] = [];
  for (const [view, go] of VIEWS) {
    await go(page); await page.waitForTimeout(400);
    // colours caught mid-transition are not what the visitor reads (a control fading from stamped to ready measured 3.18:1 once): wait for finite transitions and animations to end
    await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || (a.effect?.getComputedTiming().iterations ?? 1) === Infinity), undefined, { timeout: 4000 }).catch(() => {});
    const items = await collect(page);
    // the painting behind, with every glyph hidden
    await page.addStyleTag({ content: '*, *::before, *::after { color: transparent !important; -webkit-text-stroke-color: transparent !important; text-shadow: none !important; } .l-face { background: none !important; } .draft { background-color: inherit; }' }).then((h) => h.evaluate((s) => (s as Element).setAttribute('id', 'hide-text')));
    const shot = (await page.screenshot()).toString('base64');
    await page.evaluate(() => document.getElementById('hide-text')?.remove());
    const samples = await page.evaluate(async ([b64, rects]) => {
      const img = new Image(); img.src = `data:image/png;base64,${b64}`; await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d')!; x.drawImage(img, 0, 0); const k = img.width / innerWidth;
      return (rects as number[][]).map(([l, t, w, h]) => { const px: number[][] = []; for (let i = 0; i < 64; i++) { const sx = Math.round((l + w * ((i % 8) + 0.5) / 8) * k), sy = Math.round((t + h * (Math.floor(i / 8) + 0.5) / 8) * k); if (sx < 0 || sy < 0 || sx >= c.width || sy >= c.height) continue; const d = x.getImageData(sx, sy, 1, 1).data; px.push([d[0], d[1], d[2]]); } return px; });
    }, [shot, items.map((i) => i.rect)] as const);
    items.forEach((it, i) => {
      if (it.px < 14.95 && !/^DRAFT/.test(it.text)) fails.push(`${view}: "${it.text}" is ${it.px.toFixed(1)} px`);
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

// The ledger is NeuroFin's key object and its entries are painted on the canvas, not in the DOM: the painter reports where it writes
// each row (data-ledger on the stage). Each row must be lettered large enough to read, and its ink and the margin kind must hold
// 4.5:1 against the page, measured in a screenshot of the live room.
test('NeuroFin ledger: the rendered rows are large enough to read and hold 4.5:1 on the page, sorted and one drawer', async ({ page }, info) => {
  test.setTimeout(120000);
  const phone = info.project.name.includes('390'), minPx = phone ? 13 : 20;
  await page.goto('/?tier=mid#neurofin'); // the live painter (a WebGL tier)
  await page.evaluate(() => scrollTo(0, document.getElementById('neurofin')!.offsetTop + innerHeight * 1.9));
  // the live painter must be running: under parallel workers the room can take a while to load (a fixed wait was flaky)
  const state = () => page.evaluate(() => { const st = document.querySelector('[data-stage="neurofin"]') as HTMLElement; return { tier: document.documentElement.dataset.tier, gl: st.dataset.gl ?? null, rows: (JSON.parse(st.dataset.ledger ?? 'null')?.rows ?? []).length as number }; });
  await expect.poll(async () => { const s = await state(); return s.tier === 'lite' ? 'no WebGL: the page fell back to the Still tier' : s.gl === 'on' && s.rows >= 3 ? 'ok' : JSON.stringify(s); }, { timeout: 20000, message: 'the live painter reports the ledger' }).toBe('ok');
  const fails: string[] = [];
  for (const mode of ['Sorted by kind (NeuroFin)', 'One drawer']) {
    await page.locator('#neurofin').getByRole('button', { name: mode }).click();
    // a few entries written in this mode (under parallel workers the month runs slower than real time: wait on the ledger, not the clock)
    if (mode === 'One drawer') await expect.poll(() => page.evaluate(() => { const L = JSON.parse((document.querySelector('[data-stage="neurofin"]') as HTMLElement).dataset.ledger ?? 'null'); return !!L && L.rows.length >= 3 && L.rows.slice(-2).every((r: { kind: string }) => r.kind === ''); }), { timeout: 30000, message: 'two entries written in One drawer' }).toBe(true);
    await page.waitForTimeout(mode === 'One drawer' ? 1500 : 5000); // the camera settled
    // the camera pushes into the book as entries are written: a frame caught mid-push is measured again (best of three)
    let best: string[] | null = null, res: { text: string; kind: string; h: number; ink: number; margin: number | null }[] = [];
    const read = () => page.evaluate(() => JSON.parse((document.querySelector('[data-stage="neurofin"]') as HTMLElement).dataset.ledger ?? 'null'));
    for (let attempt = 0, steady = 0; steady < 3 && attempt < 12 && (best === null || best.length); attempt++) {
      if (attempt) await page.waitForTimeout(600);
      // measure only a frame in which the book did not move: the rows reported before and after the screenshot must agree
      // (under load a screenshot can take long enough for the camera's push to shift the page under stale boxes)
      const L = await read();
      expect(L, 'the painter reports the ledger').not.toBeNull();
      expect(L.rows.length).toBeGreaterThanOrEqual(3);
      const shot = (await page.screenshot()).toString('base64');
      const L2 = await read(), boxes = (x: { rows: { rect: number[]; kindRect: number[] }[] }) => JSON.stringify(x.rows.map((r) => [r.rect, r.kindRect].map((b) => b.map(Math.round))));
      if (boxes(L) !== boxes(L2)) continue;
      steady++;
      res = await page.evaluate(async ([b64, rows]) => {
        const img = new Image(); img.src = `data:image/png;base64,${b64}`; await img.decode();
        const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d')!; x.drawImage(img, 0, 0); const k = img.width / innerWidth;
        const lum = (p: number[]) => { const f = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(p[0]) + 0.7152 * f(p[1]) + 0.0722 * f(p[2]); };
        // ink = the 1st-percentile pixel by luminance in the cell, page = the median: a stroke's darkest pixels against its paper
        const measure = ([l, t, w, h]: number[]) => { const d = x.getImageData(Math.round(l * k), Math.round(t * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))).data, L: number[] = [];
          for (let i = 0; i < d.length; i += 4) L.push(lum([d[i], d[i + 1], d[i + 2]])); L.sort((a, b) => a - b); const ink = L[Math.floor(L.length * 0.01)], pg = L[Math.floor(L.length * 0.5)]; return (pg + 0.05) / (ink + 0.05); };
        return (rows as { text: string; kind: string; rect: number[]; kindRect: number[] }[]).map((r) => ({ text: r.text, kind: r.kind, h: r.rect[3], ink: measure(r.rect), margin: r.kind ? measure(r.kindRect) : null }));
      }, [shot, L.rows] as const);
      const f: string[] = [];
      for (const r of res) {
        // the lettering fills 78% of a row's height
        if (r.h * 0.78 < minPx) f.push(`${mode}: "${r.text}" lettered at ${(r.h * 0.78).toFixed(1)} px (needs ${minPx})`);
        if (r.ink < 4.5) f.push(`${mode}: "${r.text}" ink ${r.ink.toFixed(2)}:1 on the page`);
        if (r.margin !== null && r.margin < 4.5) f.push(`${mode}: kind "${r.kind}" ${r.margin.toFixed(2)}:1 on the page`);
      }
      if (best === null || f.length < best.length) best = f;
    }
    expect(best, `${mode}: a frame in which the ledger held still`).not.toBeNull();
    fails.push(...best!);
    if (mode === 'One drawer') expect(res.every((r) => r.kind === '' || res.indexOf(r) < res.length - 2)).toBe(true); // the newest entries carry no kind
  }
  expect(fails, fails.join('\n')).toEqual([]);
});
