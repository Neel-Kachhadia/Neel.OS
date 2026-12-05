// Exports the code-drawn mockup scenes as placeholder paintings in the same layout commissioned art will use:
// public/scenes/<scene>/manifest.json + <variant>/{layer}@{1,2}x.webp + mask-<object>.png.
// usage: DISPLAY=:1 node scripts/export-placeholders.mjs [scene...]
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const root = new URL('../', import.meta.url).pathname;
const scenes = process.argv.slice(2).length ? process.argv.slice(2) : ['intro', 'artc', 'inferscale'];
const VARIANTS = { desktop: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } };
// phone crops: keep the case's key object in the band above the copy (A2 for ARTC; its pile is the star)
// (ARTC's phone camera now frames A2 and A3 itself; no crop)
const CROP = {};
const browser = await chromium.launch({ headless: false, executablePath: '/usr/bin/google-chrome', args: ['--allow-file-access-from-files'] });

for (const scene of scenes) {
  const manifest = { scene, placeholder: true, variants: {} };
  for (const [variant, viewport] of Object.entries(VARIANTS)) {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => { throw e; });
    await page.goto(`file://${root}mockups/dalal.html?scene=${scene}&still=1&export=1`);
    await page.waitForFunction(() => window.EXPORT_DATA, null, { timeout: 120000 });
    // encode in the page: 2x straight from the canvas, 1x downscaled; masks as 1x PNG
    const out = await page.evaluate(() => {
      const d = window.EXPORT_DATA;
      const enc = (c, scale, type, q) => { const t = document.createElement('canvas'); t.width = Math.round(d.W * scale); t.height = Math.round(d.H * scale); const x = t.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, t.width, t.height); return t.toDataURL(type, q).split(',')[1]; };
      const both = (c) => ({ 1: enc(c, 1, 'image/webp', .78), 2: enc(c, 2, 'image/webp', .82) });
      return { W: d.W, H: d.H, anchors: d.anchors, layers: d.layers.map(both), cast: both(d.cast), reveal: both(d.reveal), objects: d.objects.map((o) => ({ id: o.id, box: o.box, mask: enc(o.mask, 1, 'image/png') })) };
    });
    const dir = `${root}public/scenes/${scene}/${variant}`; mkdirSync(dir, { recursive: true });
    const save = (name, b64) => { writeFileSync(`${dir}/${name}`, Buffer.from(b64, 'base64')); return `${variant}/${name}`; };
    // sky (far), scene (front) and, when a scene has one, the props nearest the camera (fore: their own parallax layer)
    const names = ['sky', 'scene', 'fore'], DEPTH = [0.3, 1, 1.3], src = (name, l) => ({ 1: save(`${name}@1x.webp`, l[1]), 2: save(`${name}@2x.webp`, l[2]) });
    manifest.variants[variant] = {
      size: [out.W, out.H],
      crop: CROP[scene]?.[variant]?.(out) ?? [0, 0, out.W, out.H],
      // cast: the people (and the intro's tram) the site animates, baked on a transparent layer for the still views only; WebGL skips it
      surface: (() => { const ls = out.layers.map((l, i) => ({ id: names[i], depth: DEPTH[i], src: src(names[i], l) })); if (out.anchors.people || out.anchors.tram) ls.splice(2, 0, { id: 'cast', depth: 1, still: true, src: src('cast', out.cast) }); return ls; })(),
      reveal: [{ id: 'reveal', depth: 1, src: src('reveal', out.reveal) }],
      objects: out.objects.map((o) => ({ id: o.id, mask: save(`mask-${o.id}.png`, o.mask), box: [o.box.x, o.box.y, o.box.w, o.box.h].map(Math.round) })),
      anchors: out.anchors,
    };
    await ctx.close();
    console.log(scene, variant, 'ok');
  }
  writeFileSync(`${root}public/scenes/${scene}/manifest.json`, JSON.stringify(manifest, null, 1) + '\n');
}
await browser.close();
execFileSync('node', [`${root}scripts/optimize-scenes.mjs`, ...scenes], { stdio: 'inherit' });
