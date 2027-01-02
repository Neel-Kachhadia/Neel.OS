// Shrinks the figures baked for the still views (the Still budget: < 2 MB for the whole page).
// usage: node scripts/optimize-scenes.mjs [scene...]   (export-placeholders runs it; run it on commissioned art too)
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const root = fileURLToPath(new URL('../public/scenes/', import.meta.url));
const scenes = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(root);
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
