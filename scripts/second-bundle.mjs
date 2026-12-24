// Joins "10:31" (public/film/second/*.js) into two files made smaller: film.js, the film itself (its own thread), and start.js, the page's side.
// Runs before every build. The lab (scripts/second-lab.mjs) reads the parts.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
const { minify } = createRequire(import.meta.url)('next/dist/compiled/terser'), at = 'public/film/second/', out = at + 'made/'; if (!existsSync(out)) mkdirSync(out);
// (the minifier leaves strings alone, so the notes and spaces inside the shaders are taken out here)
const bare = (t) => (/gl_Position|gl_FragCoord|uniform |vec[234]/.test(t) ? t.replace(/\/\*[^]*?\*\//g, '').replace(/\/\/[^\n]*/g, '').replace(/\n\s*/g, '\n').replace(/ *([=+*,;(){}<>?:]) */g, '$1') : t), read = (f) => { const s = readFileSync(at + f + '.js', 'utf8').replace(/\r\n/g, '\n'); if (f !== 'gl') return s; // (the painted looks are tested in the lab only: until Neel has chosen one, the site carries none of it)
  const lab = [['const pt = live.look && R.painter;', 'const pt = null;'], [' program, snap, depth, lose()', ' lose()']]; for (const [x] of lab) if (!s.includes(x)) throw new Error('second-bundle: not found: ' + x); return lab.reduce((t, [x, y]) => t.replace(x, y), s).replace(/`[^`]*`/g, bare); };
for (const [name, parts] of [['film', ['gl', 'map', 'bones', 'skin', 'crowd', 'set', 'ride', 'cast', 'today', 'words', 'scene', 'play', 'worker']], ['start', ['page']]]) {
  const r = await minify(parts.map((p) => read(p)).join('\n;\n'), { ecma: 2020, toplevel: true, compress: { passes: 3, ecma: 2020, unsafe_math: false, booleans_as_integers: false, hoist_props: true, keep_fargs: false }, mangle: { toplevel: true }, format: { comments: false, ecma: 2020 } }), s = `// Made by scripts/second-bundle.mjs from public/film/second/{${parts.join(',')}}.js: change those, not this.\n${r.code}\n`;
  writeFileSync(out + name + '.js', s); console.log(`10:31 ${name}.js ${(gzipSync(s).length / 1024).toFixed(1)} KB gzip`); }
