// Exports the code-drawn mockup scenes as placeholder paintings in the same layout commissioned art will use:
// public/scenes/<scene>/manifest.json + <variant>/{layer}@{1,2}x.webp (+ reveal: Story 2, the same room in Mumbai today, where the room has one). Written compact (no indent): the Still tier fetches each one, and the indented form was a third of a room's images.
// usage: [SCENES_DIR=somewhere else, to look before replacing] [CHROME_PATH=…] [DISPLAY=…] node scripts/export-placeholders.mjs [scene...]
import { root, fileUrl, launch } from './browser.mjs';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// the site's own people and ring code (lib/drawn's people, lib/ring), as one script for the mockup: window.RINGLIB. Everyone baked into a
// painting is drawn by the code that draws him live, from the same seed, so no visitor sees one kind of person become another.
// (each module as CommonJS by the TypeScript compiler, behind a ten-line require)
const mods = {}; const add = (name) => { if (mods[name]) return; const src = readFileSync(new URL(`../lib/${name}.ts`, import.meta.url), 'utf8');
  const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText; mods[name] = js; for (const m of js.matchAll(/require\("\.\/([\w-]+)"\)/g)) add(m[1]); };
['ring', 'people', 'broker'].forEach(add);
const RINGLIB = `(() => { const src = { ${Object.entries(mods).map(([k, js]) => `${JSON.stringify(k)}: (exports, require) => {\n${js}\n}`).join(',\n')} }, got = {};
const need = (n) => { n = n.replace('./', ''); if (!got[n]) { got[n] = {}; src[n](got[n], need); } return got[n]; };
need('sprites').useDrawn(need('people').drawPerson); const { createRing, beam, project } = need('ring'), { fan, person } = need('sprites'); window.RINGLIB = { createRing, fan, beam, project, person, broker: need('broker').broker }; })();`;

const scenes = process.argv.slice(2).length ? process.argv.slice(2) : ['intro', 'artc', 'inferscale'];
const OUT = process.env.SCENES_DIR ? `${process.env.SCENES_DIR}/` : `${root}public/scenes/`;
const VARIANTS = { desktop: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } };
// phone crops: keep the case's key object in the band above the copy (A2 for ARTC; its pile is the star)
// (ARTC's phone camera now frames A2 and A3 itself; no crop)
const CROP = {};
// encode quality per scene and layer (default .78 at 1x, .82 at 2x): BharatTerminal's cast carries the board's chalked prices and its
// scene the painted headings, which compress poorly; both are encoded a little harder to keep the scene in its Still budget (KavachPay's too, since its hanging sign was lettered; `fore` likewise for the foreground layer)
const QUALITY = { bharatterminal: { cast: [.45, .6], sky: [.5, .6], scene: [.74, .8] }, kavachpay: { cast: [.5, .6], sky: [.55, .65], scene: [.64, .68] }, artc: { sky: [.6, .68], scene: [.72, .74] } };
const browser = await launch(['--allow-file-access-from-files']);

for (const scene of scenes) {
  const manifest = { scene, placeholder: true, variants: {} };
  for (const [variant, viewport] of Object.entries(VARIANTS)) {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    await page.addInitScript(RINGLIB);
    page.on('pageerror', (e) => { throw e; });
    await page.goto(`${fileUrl('mockups/dalal.html')}?scene=${scene}&still=1&export=1`);
    await page.waitForFunction(() => window.EXPORT_DATA, null, { timeout: 120000 });
    // encode in the page: 2x straight from the canvas, 1x downscaled; masks as 1x PNG
    const out = await page.evaluate((Q) => {
      const d = window.EXPORT_DATA;
      const enc = (c, scale, type, q) => { const t = document.createElement('canvas'); t.width = Math.round(d.W * scale); t.height = Math.round(d.H * scale); const x = t.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, t.width, t.height); return t.toDataURL(type, q).split(',')[1]; };
      const both = (c, q = [.78, .82]) => ({ 1: enc(c, 1, 'image/webp', q[0]), 2: enc(c, 2, 'image/webp', q[1]) });
      return { W: d.W, H: d.H, anchors: d.anchors, layers: d.layers.map((l, i) => both(l, i === 0 ? Q.sky : i === 1 ? Q.scene : Q.fore)), cast: both(d.cast, Q.cast), reveal: d.reveal ? both(d.reveal, Q.scene) : null, revealCast: d.revealCast ? both(d.revealCast, Q.cast) : null, objects: d.objects.map((o) => ({ id: o.id, box: o.box })) };
    }, QUALITY[scene] ?? {});
    const dir = `${OUT}${scene}/${variant}`; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true }); // (the X-ray's masks and reveals go with it)
    const save = (name, b64) => { writeFileSync(`${dir}/${name}`, Buffer.from(b64, 'base64')); return `${variant}/${name}`; };
    // sky (far), scene (front) and, when a scene has one, the props nearest the camera (fore: their own parallax layer)
    const names = ['sky', 'scene', 'fore'], DEPTH = [0.3, 1, 1.3], src = (name, l) => ({ 1: save(`${name}@1x.webp`, l[1]), 2: save(`${name}@2x.webp`, l[2]) });
    manifest.variants[variant] = {
      size: [out.W, out.H],
      crop: CROP[scene]?.[variant]?.(out) ?? [0, 0, out.W, out.H],
      // cast: the people (and the intro's tram) the site animates, baked on a transparent layer for the still views only; WebGL skips it
      surface: (() => { const ls = out.layers.map((l, i) => ({ id: names[i], depth: DEPTH[i], src: src(names[i], l) })); if (out.anchors.people || out.anchors.tram || out.anchors.ring) ls.splice(2, 0, { id: 'cast', depth: 1, still: true, src: src('cast', out.cast) }); return ls; })(),
      // reveal: Story 2 (two-stories), the page the Then / Now flip turns to; its people baked for the still views (revealCast)
      reveal: out.reveal ? [{ id: 'reveal', depth: 1, src: src('reveal', out.reveal) }, ...(out.revealCast ? [{ id: 'reveal-cast', depth: 1, still: true, src: src('reveal-cast', out.revealCast) }] : [])] : [],
      objects: out.objects.map((o) => ({ id: o.id, box: [o.box.x, o.box.y, o.box.w, o.box.h].map(Math.round) })),
      anchors: out.anchors,
    };
    await ctx.close();
    console.log(scene, variant, 'ok');
  }
  writeFileSync(`${OUT}${scene}/manifest.json`, JSON.stringify(manifest) + '\n');
}
await browser.close();
execFileSync('node', [`${root}scripts/optimize-scenes.mjs`, ...scenes], { stdio: 'inherit' });
