// Shrinks scene masks for the Still budget (< 2 MB for all eight scenes): a mask is only its alpha, so it is stored as
// white + alpha in a 16-level palette PNG (~2 KB instead of ~30 KB). The lamp's hit test thresholds alpha at 50%, so 16 levels lose nothing it uses.
// usage: node scripts/optimize-scenes.mjs [scene...]   (export-placeholders runs it; run it on commissioned art too)
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const root = fileURLToPath(new URL('../public/scenes/', import.meta.url));
const scenes = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(root);
let before = 0, after = 0;
for (const s of scenes) for (const v of ['desktop', 'phone']) {
  let files; try { files = readdirSync(`${root}${s}/${v}`).filter((f) => /^mask-.*\.png$/.test(f)); } catch { continue; }
  for (const f of files) {
    const p = `${root}${s}/${v}/${f}`, src = readFileSync(p), { width, height } = await sharp(src).metadata();
    const alpha = await sharp(src).ensureAlpha().extractChannel(3).raw().toBuffer();
    const out = await sharp({ create: { width, height, channels: 3, background: '#fff' } }).joinChannel(alpha, { raw: { width, height, channels: 1 } }).png({ palette: true, colors: 16, effort: 10 }).toBuffer();
    if (out.length < src.length) writeFileSync(p, out);
    before += src.length; after += Math.min(out.length, src.length);
  }
}
console.log(`masks: ${Math.round(before / 1024)} KB -> ${Math.round(after / 1024)} KB`);
