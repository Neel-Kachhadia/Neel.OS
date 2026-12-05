// Records reference sites in HEADED Chrome on the real GPU at 1440 and 390.
// usage: DISPLAY=:1 node scripts/research/capture.mjs <slug> [<slug>...]   (slugs from sites.json; "all" for every site)
// Writes research/captures/<slug>/<width>/{video.webm, NN-*.png, report.json} and research/sheets/<slug>-<width>.jpg
import { chromium, devices } from '@playwright/test';
import { readFileSync, mkdirSync, renameSync, readdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const root = new URL('../../', import.meta.url).pathname;
const sites = JSON.parse(readFileSync(new URL('sites.json', import.meta.url), 'utf8'));
const wanted = process.argv.slice(2);
const list = wanted.includes('all') ? sites : sites.filter((s) => wanted.includes(s.slug));
if (!list.length) { console.error('no matching slugs'); process.exit(1); }

const VIEWPORTS = {
  1440: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  390: { ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 },
};

const fingerprint = () => {
  const canvases = [...document.querySelectorAll('canvas')].map((c) => ({ w: c.width, h: c.height }));
  const css = [];
  for (const s of document.styleSheets) { try { for (const r of s.cssRules) css.push(r.cssText); } catch { /* cross-origin sheet */ } }
  const cssText = css.join('\n');
  const res = performance.getEntriesByType('resource');
  const nav = performance.getEntriesByType('navigation')[0];
  const lcp = performance.getEntriesByType('largest-contentful-paint').at(-1);
  const g = window;
  return {
    title: document.title,
    lang: document.documentElement.lang || null,
    h1: document.querySelectorAll('h1').length,
    landmarks: { main: document.querySelectorAll('main,[role=main]').length, nav: document.querySelectorAll('nav,[role=navigation]').length },
    imgsNoAlt: [...document.images].filter((i) => !i.hasAttribute('alt')).length,
    images: document.images.length,
    buttonsNoName: [...document.querySelectorAll('button,[role=button]')].filter((b) => !(b.textContent.trim() || b.getAttribute('aria-label') || b.getAttribute('aria-labelledby') || b.title)).length,
    links: document.links.length,
    textChars: document.body.innerText.length,
    scrollHeight: document.documentElement.scrollHeight,
    canvases,
    libs: Object.entries({
      three: !!g.THREE || !!g.__THREE__, gsap: !!g.gsap, ScrollTrigger: !!g.ScrollTrigger, lenis: !!g.lenis || !!g.Lenis || document.documentElement.classList.contains('lenis'),
      next: !!g.__NEXT_DATA__ || !!g.next, nuxt: !!g.__NUXT__ || !!g.$nuxt || !!g.useNuxtApp, webflow: !!g.Webflow, barba: !!g.barba, pixi: !!g.PIXI, swup: !!g.swup, astro: !!document.querySelector('astro-island'),
    }).filter(([, v]) => v).map(([k]) => k),
    threeRev: g.__THREE__ || null,
    reducedMotionCSS: /prefers-reduced-motion/.test(cssText),
    focusVisibleCSS: /:focus-visible/.test(cssText),
    fonts: [...new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replaceAll('"', '')))],
    transferKB: Math.round((res.reduce((a, r) => a + (r.transferSize || 0), 0) + (nav?.transferSize || 0)) / 1024),
    requests: res.length,
    lcpMs: lcp ? Math.round(lcp.startTime) : null,
    domContentLoadedMs: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
  };
};

const fps = (ms) => new Promise((done) => { let n = 0; const t0 = performance.now(); const tick = (t) => { n++; if (t - t0 < ms) requestAnimationFrame(tick); else done(Math.round((n * 1000) / (t - t0))); }; requestAnimationFrame(tick); });

async function captureOne(browser, site, width) {
  const dir = `${root}research/captures/${site.slug}/${width}`;
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const ctx = await browser.newContext({ ...VIEWPORTS[width], recordVideo: { dir, size: VIEWPORTS[width].viewport } });
  await ctx.addInitScript(() => { try { new PerformanceObserver(() => {}).observe({ type: 'largest-contentful-paint', buffered: true }); } catch {} });
  const page = await ctx.newPage();
  const report = { ...site, width, url: site.url, errors: [] };
  let n = 0; const shot = async (label) => page.screenshot({ path: `${dir}/${String(n++).padStart(2, '0')}-${label}.png` }).catch((e) => report.errors.push(`shot ${label}: ${e.message}`));
  const t0 = Date.now();
  try {
    let resp = await page.goto(site.url, { waitUntil: 'commit', timeout: 60_000 }).catch((e) => { report.errors.push(e.message); return null; });
    if ((!resp || resp.status() >= 400) && site.fallback) { report.usedFallback = site.fallback; resp = await page.goto(site.fallback, { waitUntil: 'commit', timeout: 60_000 }); }
    report.status = resp?.status() ?? null;
    await page.waitForTimeout(1500); await shot('t1.5s');
    await page.waitForTimeout(3500); await shot('t5s');
    await page.waitForTimeout(3000); await shot('t8s');
    // gated sites: accept consent, then click to enter or draw the gesture the site asks for
    if (site.enter) {
      for (const name of [/allow all/i, /accept all/i, /accept/i, /agree/i, /^ok$/i, /continue/i, /enter/i, /^begin$/i, /start/i]) { const b = page.getByRole('button', { name }).or(page.getByText(name, { exact: false })).first(); if (await b.isVisible().catch(() => false)) { await b.click({ timeout: 2000 }).catch(() => {}); await page.waitForTimeout(600); } }
      const vp0 = VIEWPORTS[width].viewport;
      if (site.enter === 'circle') { await page.mouse.move(vp0.width / 2 + 120, vp0.height / 2); await page.mouse.down(); for (let i = 0; i <= 48; i++) { const a = (i / 48) * Math.PI * 2.1; await page.mouse.move(vp0.width / 2 + Math.cos(a) * 120, vp0.height / 2 + Math.sin(a) * 170); await page.waitForTimeout(16); } await page.mouse.up(); }
      else for (let k = 0; k < 2; k++) { if (width === 1440) await page.mouse.click(vp0.width / 2, vp0.height / 2); else await page.touchscreen.tap(vp0.width / 2, vp0.height / 2); await page.waitForTimeout(2500); }
      report.entered = true; await page.waitForTimeout(4000); await shot('entered');
    }
    report.fpsIdle = await page.evaluate(fps, 3000).catch(() => null);
    const vp = VIEWPORTS[width].viewport;
    if (width === 1440) {
      for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2; await page.mouse.move(vp.width / 2 + Math.cos(a) * 400, vp.height / 2 + Math.sin(a) * 250); await page.waitForTimeout(30); }
      await shot('cursor');
    } else {
      await page.touchscreen.tap(vp.width / 2, vp.height / 2).catch(() => {}); await page.waitForTimeout(800); await shot('tap');
    }
    // native wheel scrolling so smooth-scroll libraries respond; fall back to scrollBy for touch-only scrollers
    const before = await page.evaluate(() => scrollY);
    const fpsDuringScroll = page.evaluate(fps, 4000).catch(() => null);
    for (let i = 0; i < 24; i++) {
      await page.mouse.move(vp.width / 2, vp.height / 2); await page.mouse.wheel(0, 350);
      if (i === 3 && (await page.evaluate(() => scrollY)) === before) report.wheelIgnored = true;
      if (report.wheelIgnored) await page.evaluate(() => scrollBy(0, 350));
      await page.waitForTimeout(220);
      if (i % 4 === 3) await shot(`scroll${i + 1}`);
    }
    report.fpsScroll = await fpsDuringScroll;
    report.fingerprint = await page.evaluate(fingerprint).catch((e) => ({ error: e.message }));
    // keyboard: first three Tab stops and whether focus is visible
    report.tabStops = [];
    await page.evaluate(() => scrollTo(0, 0)).catch(() => {});
    for (let i = 0; i < 3; i++) {
      await page.keyboard.press('Tab');
      report.tabStops.push(await page.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return null; const s = getComputedStyle(a); return { tag: a.tagName, text: (a.innerText || a.getAttribute('aria-label') || '').trim().slice(0, 40), outline: s.outlineStyle !== 'none' && s.outlineWidth !== '0px' }; }).catch(() => null));
    }
    await shot('tab3');
  } catch (e) { report.errors.push(e.message); }
  report.seconds = Math.round((Date.now() - t0) / 1000);
  // JS-off readability
  const noJs = await browser.newContext({ ...VIEWPORTS[width], javaScriptEnabled: false });
  const p2 = await noJs.newPage();
  try { await p2.goto(report.usedFallback || site.url, { waitUntil: 'domcontentloaded', timeout: 45_000 }); report.noJsTextChars = await p2.evaluate(() => document.body?.innerText.length ?? 0); await p2.screenshot({ path: `${dir}/${String(n++).padStart(2, '0')}-nojs.png` }); }
  catch (e) { report.errors.push(`nojs: ${e.message}`); }
  await noJs.close();
  const video = await page.video()?.path();
  await ctx.close();
  if (video) renameSync(video, `${dir}/video.webm`);
  execFileSync('node', ['-e', `require('fs').writeFileSync(${JSON.stringify(dir + '/report.json')}, ${JSON.stringify(JSON.stringify(report, null, 2))})`]);
  // contact sheet
  const pngs = readdirSync(dir).filter((f) => f.endsWith('.png')).sort();
  const cols = width === 1440 ? 4 : 7; const rows = Math.ceil(pngs.length / cols); const tw = width === 1440 ? 480 : 260;
  try {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...pngs.flatMap((f) => ['-i', `${dir}/${f}`]),
      '-filter_complex', pngs.map((_, i) => `[${i}:v]scale=${tw}:-2[s${i}]`).join(';') + ';' + pngs.map((_, i) => `[s${i}]`).join('') + `xstack=inputs=${pngs.length}:layout=${pngs.map((_, i) => `${(i % cols) ? Array.from({ length: i % cols }, () => 'w0').join('+') : '0'}_${Math.floor(i / cols) ? Array.from({ length: Math.floor(i / cols) }, () => 'h0').join('+') : '0'}`).join('|')}:fill=black`,
      '-frames:v', '1', '-q:v', '5', `${root}research/sheets/${site.slug}-${width}.jpg`]);
  } catch (e) { report.errors.push(`sheet: ${e.message.slice(0, 200)}`); }
  console.log(`${site.slug}@${width}: status ${report.status} fps idle/scroll ${report.fpsIdle}/${report.fpsScroll} ${report.fingerprint?.transferKB}KB errors ${report.errors.length}`);
  void rows;
}

const browser = await chromium.launch({ headless: false, executablePath: '/usr/bin/google-chrome', args: ['--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--autoplay-policy=no-user-gesture-required'] });
for (const site of list) for (const w of [1440, 390]) await captureOne(browser, site, w);
await browser.close();
