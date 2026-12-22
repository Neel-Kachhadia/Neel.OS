// Shrinks scene masks for the Still budget (< 2 MB for all eight scenes): a mask is only its alpha, so it is stored as
// white + alpha in a 16-level palette PNG (~2 KB instead of ~30 KB). The lamp's hit test thresholds alpha at 50%, so 16 levels lose nothing it uses.
// usage: node scripts/optimize-scenes.mjs [scene...]   (export-placeholders runs it; run it on commissioned art too)
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const root = process.env.SCENES_DIR ? `${process.env.SCENES_DIR}/` : fileURLToPath(new URL('../public/scenes/', import.meta.url));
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
// The cast (figures baked for the still views) is mostly transparent with fine detail; the browser's encoder keeps its alpha
// lossless. Re-encode the 1x file from the 2x one with lossy alpha, kept only when smaller.
let c0 = 0, c1 = 0;
for (const s of scenes) for (const v of ['desktop', 'phone']) {
  const two = `${root}${s}/${v}/cast@2x.webp`, one = `${root}${s}/${v}/cast@1x.webp`; let src;
  try { src = readFileSync(one); } catch { continue; }
  const { width, height } = await sharp(src).metadata();
  // BharatTerminal's cast also carries the board's chalked prices; it is encoded a little harder to stay in the scene's budget
  const q = s.endsWith('bharatterminal') ? { quality: 42, alphaQuality: 35 } : { quality: 60, alphaQuality: 50 };
  const out = await sharp(two).resize(width, height).webp({ ...q, effort: 6 }).toBuffer();
  if (out.length < src.length) writeFileSync(one, out);
  c0 += src.length; c1 += Math.min(out.length, src.length);
}
if (c0) console.log(`cast@1x: ${Math.round(c0 / 1024)} KB -> ${Math.round(c1 / 1024)} KB`);
// NeuroFin's cast carries a full page of ledger rows and the three tins: its 2x file (what phones load) gets lossy alpha too
for (const s of scenes.filter((x) => x.endsWith('neurofin'))) for (const v of ['desktop', 'phone']) {
  const two = `${root}${s}/${v}/cast@2x.webp`; let src; try { src = readFileSync(two); } catch { continue; }
  const out = await sharp(src).webp({ quality: 60, alphaQuality: 50, effort: 6 }).toBuffer();
  if (out.length < src.length) { writeFileSync(two, out); console.log(`${v} cast@2x: ${Math.round(src.length / 1024)} KB -> ${Math.round(out.length / 1024)} KB`); }
}
