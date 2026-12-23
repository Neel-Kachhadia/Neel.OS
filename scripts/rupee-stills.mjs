// The seven still pictures of "The Runaway Rupee" (reduced motion, Still, no WebGL2), taken from the film itself.
//   node scripts/rupee-stills.mjs     writes public/film/rupee/still-1..7.avif (1440 x 900) and still-1..7-p.avif (780 x 1688)
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdir, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
const AT = { 1440: [1.35, 4.42, 9.3, 14.05, 17.0, 24.9, 28.4], 390: [1.45, 4.42, 9.3, 14.05, 17.0, 24.9, 28.4] }, out = 'public/film/rupee', dir = join(tmpdir(), 'rupee-stills-' + process.pid); await mkdir(out, { recursive: true }); let sum = {};
await Promise.all([1440, 390].map(async (w) => { await promisify(execFile)('node', ['scripts/rupee-lab.mjs', 'at', dir, String(w), ...AT[w].map(String)], { env: { ...process.env, SCALE: '1.5' } });
  await Promise.all(AT[w].map(async (_, i) => { const f = `${out}/still-${i + 1}${w === 390 ? '-p' : ''}.avif`; await sharp(join(dir, `${w}-${AT[w][i].toFixed(2)}.jpg`)).avif({ quality: 52, effort: 4 }).toFile(f); const size = (await stat(f)).size; sum[w] = (sum[w] || 0) + size; })); }));
await rm(dir, { recursive: true }); console.log('stills, KB:', Object.fromEntries(Object.entries(sum).map(([k, v]) => [k, Math.round(v / 1024)])));
