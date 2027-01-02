// What the Still version needs of the people: every standing drawing, and of each walk (24 drawings a stride) every sixth, for somebody caught in
// mid-step. Also puts the drawings of the big files in the order that packs best. Run after pin.py, from the project's folder: node scripts/people/still.mjs
// (tests/feet.spec.ts checks that public/people/still/ matches.)
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
const DIR = 'public/people/', SKIP = 6, WALK = /^([a-z]+)(\d+)(~?)$/;
/** One room's people without their movement; null when nobody in it has a 24-drawing walk. */
export function still(crowd) {
  if (!Object.values(crowd).some((w) => w.g)) return null;
  return Object.fromEntries(Object.entries(crowd).map(([id, w]) => {
    if (!w.g) return [id, w]; const p = {};
    for (const [k, q] of Object.entries(w.p)) { const m = WALK.exec(k); if (!m || !w.g[m[1]]) p[k] = q; else if (+m[2] % SKIP === 0) p[`${m[1]}${m[2] / SKIP}${m[3]}`] = q; }
    const thin = (a) => a.map((f) => f.filter((_, i) => i % SKIP === 0)), g = Object.fromEntries(Object.entries(w.g).map(([as, o]) => [as, { ...o, n: o.n / SKIP, t: thin(o.t), e: thin(o.e), y: thin(o.y), down: thin(o.down), v: o.v.map((f) => f.filter((_, i) => i % SKIP === 0).map((_, i) => +f.slice(i * SKIP, i * SKIP + SKIP).reduce((a, b) => a + b, 0).toFixed(1))) }]));
    return [id, { ...w, p, g }]; }));
}
/** Drawing 0 of every walk, then drawing 1 of every walk: the legs under an umbrella are those without, and then they pack as one. */
const order = (crowd) => Object.fromEntries(Object.entries(crowd).map(([id, w]) => { const at = (k) => { const m = WALK.exec(k); return m ? [+m[2], m[3] ? 1 : 0, m[1]] : [999, 0, k]; }, ks = Object.keys(w.p).sort((a, b) => { const [p, q] = [at(a), at(b)]; return p[0] - q[0] || p[1] - q[1] || (p[2] < q[2] ? -1 : 1); }); return [id, w.g ? { ...w, p: Object.fromEntries(ks.map((k) => [k, w.p[k]])) } : w]; }));
if (/still\.mjs$/.test(process.argv[1] ?? '')) {
  mkdirSync(DIR + 'still/', { recursive: true });
  for (const f of readdirSync(DIR).filter((f) => f.endsWith('.json'))) { const all = order(JSON.parse(readFileSync(DIR + f, 'utf8'))), few = still(all); if (!few) continue; writeFileSync(DIR + f, JSON.stringify(all)); writeFileSync(`${DIR}still/${f}`, JSON.stringify(few)); console.log(f, Object.keys(few).length, 'people'); }
}
