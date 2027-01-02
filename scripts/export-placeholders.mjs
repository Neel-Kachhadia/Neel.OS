// Exports the code-drawn mockup scenes as placeholder paintings in the same layout commissioned art will use:
// public/scenes/<scene>/manifest.json + <variant>/{layer}@{1,2}x.webp . Written compact (no indent): the Still tier fetches each one, and the indented form was a third of a room's images.
// usage: [CHROME_PATH=…] [DISPLAY=…] node scripts/export-placeholders.mjs [scene...]
import { root, fileUrl, launch } from './browser.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

// the site's own sprite code (lib/sprites.ts, lib/tram.ts, lib/exchange.ts), types stripped, for the scenes whose Still views bake what
// the site animates with it: window.RINGLIB, CLERK and EXCHANGE in the mockup
const strip = (f) => stripTypeScriptTypes(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')).replace(/^import [^;]*;$/gm, '').replace(/^export (?=const|function|let)/gm, '');
const mod = (f, ...names) => `const { ${names} } = (() => {\n${strip(f).replaceAll("Rozha, 'Rozha Fallback'", "'Rozha One'").replace('ready = false', 'ready = true')}\nreturn { ${names} };\n})();\n`; // each file in its own scope
const PEOPLE = Object.fromEntries(readdirSync(new URL('../public/people/', import.meta.url)).filter((f) => f.endsWith('.json')).map((f) => [f.slice(0, -5), JSON.parse(readFileSync(new URL(`../public/people/${f}`, import.meta.url), 'utf8'))]));
const RINGLIB = `window.__people = ${JSON.stringify(PEOPLE)};\n(() => {\n${mod('lib/actor.ts', 'cut', 'dark')}${mod('lib/person.ts', 'folk', 'stand')}${strip('lib/sprites.ts')}\n${strip('lib/tram.ts')}\nwindow.RINGLIB = { tramCar };\n})();\n(() => {\n${mod('lib/actor.ts', 'cut', 'dark', 'ease', 'land', 'letter', 'part')}${mod('lib/person.ts', 'folk', 'stand', 'step8')}${mod('lib/sprites.ts', 'birds', 'hash', 'person', 'SKIN', 'slip')}${mod('lib/pace.ts', 'gone', 'RUN', 'timeFor', 'WALK')}${mod('lib/fleetright-sim.ts', 'FLOORS', 'floorOf', 'PER_WING', 'ROOMS', 'WINGS', 'BEDS', 'needed', 'plan', 'verify')}${mod('lib/fleetright-lodge.ts', 'beds', 'opening')}${mod('lib/lodge.ts', 'LODGE', 'roomBox', 'drawLodge')}${mod('lib/telegraph.ts', 'OFFICE', 'drawOffice')}${mod('lib/inferscale-queue.ts', 'CAME', 'served', 'firstChat')}${mod('lib/pressroom.ts', 'PRESS', 'drawPress')}${mod('lib/neurofin-plan.ts', 'BILLS', 'KINDS', 'MONTHLY', 'NEED', 'short', 'total')}${mod('lib/accounts.ts', 'BOOK', 'drawBook')}${mod('lib/chalk.ts', 'chalkSprite', 'drawChalking', 'drawSprite', 'smudgeSprite')}${mod('lib/bharatterminal-sim.ts', 'createSim', 'createBoard', 'dusted', 'SCRIPS')}${mod('lib/exchange.ts', 'HALL', 'feetOf', 'drawHall', 'runTape')}\nwindow.PEOPLE = { folk, stand }; window.LODGEKIT = { LODGE, roomBox, drawLodge, opening }; window.POST = { OFFICE, drawOffice }; window.NEWS = { PRESS, drawPress, served, firstChat }; window.ACCOUNTS = { BOOK, drawBook }; window.EXCHANGE = { HALL, feetOf, drawHall, runTape, createSim, createBoard, SCRIPS };\n})();`;

const scenes = process.argv.slice(2).length ? process.argv.slice(2) : ['intro', 'artc', 'inferscale'];
const VARIANTS = { desktop: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } };
// phone crops: keep the case's key object in the band above the copy (A2 for ARTC; its pile is the star)
// (ARTC's phone camera now frames A2 and A3 itself; no crop)
// the first screen's phone painting is the top 42% of the screen (the words stand on their own panel below it)
// rooms that fill the screen are one tall painting on a phone, scrolled through (globals.css .whole)
const SIZE = { kavachpay: { phone: { height: 900 } }, bharatterminal: { phone: { height: 900 } }, fleetright: { phone: { height: 900 } }, artc: { phone: { height: 900 } }, inferscale: { phone: { height: 900 } }, neurofin: { phone: { height: 900 } } };
const CROP = { intro: { phone: () => [0, 224, 390, 330] } };
// encode quality per scene and layer (default .78 at 1x, .82 at 2x): BharatTerminal's cast carries the board's chalked prices and its
// scene the painted headings, which compress poorly; both are encoded a little harder to keep the scene in its Still budget (KavachPay's too, since its hanging sign was lettered; `fore` likewise for the foreground layer)
const QUALITY = { bharatterminal: { cast: [.45, .6], sky: [.5, .6], scene: [.74, .8] }, kavachpay: { cast: [.5, .6], sky: [.55, .65], scene: [.64, .68] }, artc: { sky: [.6, .68], scene: [.72, .74] } };
const browser = await launch(['--allow-file-access-from-files']);

for (const scene of scenes) {
  const manifest = { scene, placeholder: true, variants: {} };
  for (const [variant, viewport] of Object.entries(VARIANTS)) {
    const ctx = await browser.newContext({ viewport: { ...viewport, ...SIZE[scene]?.[variant] }, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    await page.addInitScript(RINGLIB);
    page.on('pageerror', (e) => { console.error(scene, variant, String(e)); process.exit(1); });
    await page.goto(`${fileUrl('mockups/dalal.html')}?scene=${scene}&still=1&export=1`);
    await page.waitForFunction(() => window.EXPORT_DATA, null, { timeout: 120000 });
    // encode in the page: 2x straight from the canvas, 1x downscaled
    const out = await page.evaluate((Q) => {
      const d = window.EXPORT_DATA;
      const enc = (c, scale, type, q) => { const t = document.createElement('canvas'); t.width = Math.round(d.W * scale); t.height = Math.round(d.H * scale); const x = t.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, t.width, t.height); return t.toDataURL(type, q).split(',')[1]; };
      const both = (c, q = [.78, .82]) => ({ 1: enc(c, 1, 'image/webp', q[0]), 2: enc(c, 2, 'image/webp', q[1]) });
      return { W: d.W, H: d.H, anchors: d.anchors, layers: d.layers.map((l, i) => both(l, i === 0 ? Q.sky : i === 1 ? Q.scene : Q.fore)), cast: both(d.cast, Q.cast), objects: d.objects.map((o) => ({ id: o.id, box: o.box })) };
    }, QUALITY[scene] ?? {});
    const dir = `${root}public/scenes/${scene}/${variant}`; mkdirSync(dir, { recursive: true });
    const save = (name, b64) => { writeFileSync(`${dir}/${name}`, Buffer.from(b64, 'base64')); return `${variant}/${name}`; };
    // sky (far), scene (front) and, when a scene has one, the props nearest the camera (fore: their own parallax layer)
    const names = ['sky', 'scene', 'fore'], DEPTH = [0.3, 1, scene === 'inferscale' ? 1 : 1.3] /* (InferScale's paper roll is laid on its counter by the painter, over it) */, src = (name, l) => ({ 1: save(`${name}@1x.webp`, l[1]), 2: save(`${name}@2x.webp`, l[2]) });
    manifest.variants[variant] = {
      size: [out.W, out.H],
      crop: CROP[scene]?.[variant]?.(out) ?? [0, 0, out.W, out.H],
      // cast: the people (and the intro's tram) the site animates, baked on a transparent layer for the still views only; WebGL skips it
      surface: (() => { const ls = out.layers.map((l, i) => ({ id: names[i], depth: DEPTH[i], src: src(names[i], l) })); if (out.anchors.people || out.anchors.tram || out.anchors.ring) ls.splice(2, 0, { id: 'cast', depth: 1, still: true, src: src('cast', out.cast) }); return ls; })(),
      objects: out.objects.map((o) => ({ id: o.id, box: [o.box.x, o.box.y, o.box.w, o.box.h].map(Math.round) })),
      anchors: out.anchors,
    };
    await ctx.close();
    console.log(scene, variant, 'ok');
  }
  writeFileSync(`${root}public/scenes/${scene}/manifest.json`, JSON.stringify(manifest) + '\n');
}
await browser.close();
execFileSync('node', [`${root}scripts/optimize-scenes.mjs`, ...scenes], { stdio: 'inherit' });
