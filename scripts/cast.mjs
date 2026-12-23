// "10:31": sculpts the people of scripts/figures.mjs, a garment to a thread, half the cores at most. Finished people are kept in mockups/tmp/cast.
//   node scripts/cast.mjs              all of them, into public/film/second/cast.bin
//   node scripts/cast.mjs him gripR    only these, into mockups/tmp/cast-some.bin (to look at: scripts/second-lab.mjs figure)
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { make, join, pack, print } from './sculpt.mjs';
import { figures } from './figures.mjs';
const at_ = (p) => fileURLToPath(new URL('../' + p, import.meta.url)), { min } = Math;
const all = figures(), made = {}, fig = (n) => made[n] || (made[n] = all[n]());
if (!isMainThread) parentPort.on('message', ([n, i]) => { let m; try { m = make(fig(n), i); } catch (e) { console.error(`${n}, piece ${i} (${fig(n).parts[i].ink}): ${e.message}`); m = make({ ...fig(n), parts: [] }); } parentPort.postMessage([n, i, m]); });
else { const names0 = Object.keys(all), want = process.argv.slice(2).filter((n) => names0.includes(n)), names = want.length ? want : names0, out = {}, t0 = Date.now(), KEEP = at_('mockups/tmp/cast'), keep = {}, q = names.flatMap((n) => { out[n] = []; keep[n] = `${KEEP}/${n}-${print(fig(n))}.json`; if (existsSync(keep[n])) { out[n] = [JSON.parse(readFileSync(keep[n], 'utf8'))]; return []; } return fig(n).parts.map((p, i) => [n, i, p.o.tris / p.o.h]); }).sort((a, b) => a[2] - b[2]);
  mkdirSync(KEEP, { recursive: true }); if (q.length) await Promise.all(Array.from({ length: min(+(process.env.JOBS || 14), q.length) }, () => new Promise((ok, no) => { const w = new Worker(fileURLToPath(import.meta.url)), next = () => { if (q.length) w.postMessage(q.pop()); else { w.terminate(); ok(); } }; w.on('message', ([n, i, m]) => { out[n][i] = m; next(); }); w.on('error', no); next(); })));
  const done = names.map((n) => { const m = join(out[n]); if (!existsSync(keep[n])) { for (const f of readdirSync(KEEP)) if (f.startsWith(n + '-')) rmSync(`${KEEP}/${f}`); writeFileSync(keep[n], JSON.stringify(m)); } console.log(n.padEnd(14), String(m.I.length / 3).padStart(6), 'tris', String(m.V.length / 3).padStart(6), 'points'); return m; }), b = pack(done), f = want.length ? 'mockups/tmp/cast-some.bin' : 'public/film/second/cast.bin'; const z = gzipSync(b, { level: 9 }); writeFileSync(at_(f), z); console.log(f, (z.length / 1024).toFixed(0), 'KB packed,', (b.length / 1024).toFixed(0), 'KB open', ((Date.now() - t0) / 1000).toFixed(1), 's'); }
