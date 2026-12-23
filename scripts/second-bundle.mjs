// Joins "10:31" (public/film/second/*.js) into two files made smaller: film.js, the film itself (its own thread), and start.js, the page's side.
// Runs before every build. The lab (scripts/second-lab.mjs) reads the parts.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
const { minify } = createRequire(import.meta.url)('next/dist/compiled/terser'), at = 'public/film/second/', out = at + 'made/'; if (!existsSync(out)) mkdirSync(out);
const read = (f) => readFileSync(at + f + '.js', 'utf8').replace(/\r\n/g, '\n');
for (const [name, parts] of [['film', ['gl', 'map', 'bones', 'skin', 'crowd', 'set', 'ride', 'cast', 'today', 'words', 'scene', 'play', 'worker']], ['start', ['page']]]) {
  const r = await minify(parts.map((p) => read(p)).join('\n;\n'), { compress: { passes: 2 }, mangle: true, format: { comments: false } }), s = `// Made by scripts/second-bundle.mjs from public/film/second/{${parts.join(',')}}.js: change those, not this.\n${r.code}\n`;
  writeFileSync(out + name + '.js', s); console.log(`10:31 ${name}.js ${(gzipSync(s).length / 1024).toFixed(1)} KB gzip`); }
