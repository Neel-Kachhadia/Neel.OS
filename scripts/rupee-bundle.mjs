// The Runaway Rupee's first picture needs three files; asked for one after another they cost a phone on 4G over a second.
// This joins them into public/film/rupee-start.js, which the page's first lines hand to the film's own thread. Runs before every build.
import { readFileSync, writeFileSync } from 'node:fs';
const at = 'public/film/', parts = ['rupee-gl.js', 'rupee-1.js', 'rupee-worker.js'].map((f) => readFileSync(at + f, 'utf8').replace(/\r\n/g, '\n').replace(/\n+$/, ''));
writeFileSync(at + 'rupee-start.js', '// Made by scripts/rupee-bundle.mjs from rupee-gl.js, rupee-1.js and rupee-worker.js: change those, not this.\n' + parts.join('\n;\n') + '\n');
