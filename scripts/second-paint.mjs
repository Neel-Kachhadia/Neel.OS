// "10:31", painted: makes the plates that are repainted (our own frame, without rain, drop or lettering) and asks the Codex CLI (its built-in image tool,
// signed in with Neel's own plan) for the painting. Everything raw goes to art/film-second/raw/ (never in git); IMAGES.md says what was made from what.
//   node scripts/second-paint.mjs plate out.png 28.65 [grow]      a clean 3:2 plate of the film at 28.65 s, the picture `grow` times wider than the film's own (1)
//   node scripts/second-paint.mjs lines out.png 28.65 [grow]      the same as a line drawing
//   node scripts/second-paint.mjs gen out.png prompt.txt ref...   one picture (the first ref is the one to edit)
//   node scripts/second-paint.mjs match plate.png painted.png out.jpg   do the outlines still sit where they were? (prints how far they moved)
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, copyFile, readdir, stat } from 'node:fs/promises';
import { spawn, execFileSync } from 'node:child_process';
import { extname, join, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';
const root = fileURLToPath(new URL('../', import.meta.url)), [cmd, out, ...a] = process.argv.slice(2);
if (cmd === 'plate' || cmd === 'lines') {
  const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2' }, srv = createServer(async (q, r) => { try { const p = decodeURIComponent(q.url.split('?')[0]).replace('/film-lab/', ''); if (p.includes('..')) throw 0; const b = await readFile(join(root, p)); r.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(0);
  const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await browser.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(`http://localhost:${srv.address().port}/film-lab/mockups/film/second.html`);
  await p.evaluate(async () => { for (const C of [OffscreenCanvasRenderingContext2D, CanvasRenderingContext2D]) C.prototype.fillText = C.prototype.strokeText = () => {}; await start(1536, 1024, 1.5); });
  const b64 = await p.evaluate(async ([t, grow, lines, live]) => { const s = Second.scene, f = (R, T, env, live) => { s(R, T, env, live); env.rain = 0; env.bead = null; env.bar = env.barT = 0; const c = env.cam, k = Math.tan(c[6] * Math.PI / 360) * 1.6 / 1.5 * grow; c[6] = Math.atan(k) * 360 / Math.PI; if (lines) { env.grade = Ink.grade(Object.fromEntries(Object.keys(Ink.INKS).map((k) => [k, '#ffffff'])), Object.fromEntries(Object.keys(Ink.INKS).map((k) => [k, '#ffffff']))); env.sky = '#ffffff'; env.fogC = '#ffffff'; env.wet = 0; } }; f.join = s.join; film.frame(t, f, { calm: true, clean: true, ...live }); const b = await new Promise((r) => document.getElementById('c').toBlob(r, 'image/png')); const u = new Uint8Array(await b.arrayBuffer()); let o = ''; for (let i = 0; i < u.length; i += 32768) o += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(o); }, [+a[0], +(a[1] || 1), cmd === 'lines', JSON.parse(process.env.LIVE || '{}')]);
  await writeFile(out, Buffer.from(b64, 'base64')); await browser.close(); srv.close();
}
if (cmd === 'gen') { // (codex exec, its own sandbox on, no keys of ours in its surroundings)
  const [promptFile, ...refs] = a, dir = join(root, 'art/film-second/raw/codex', basename(out, '.png') + '-' + Date.now()); await mkdir(dir, { recursive: true });
  const env = { ...process.env }; for (const k of Object.keys(env)) if (/OPENAI|CODEX_API/i.test(k)) delete env[k];
  const names = []; for (const [i, r] of refs.entries()) { const n = `ref-${i + 1}${extname(r)}`; await copyFile(r, join(dir, n)); names.push(n); }
  const say = `Use your built-in image generation tool exactly once to make one picture, in ${process.env.SHAPE || "landscape 3:2"} at the largest size it offers. The attached pictures are its references, in this order: ${names.join(', ')}. Pass the prompt below to the tool as it is written. Afterwards save the picture as painted.png in the current folder. Don't edit it with code, don't write anything else, and don't use any other service.\n\nPROMPT\n${await readFile(promptFile, 'utf8')}`;
  const p = spawn('codex', ['exec', '--skip-git-repo-check', '-s', 'workspace-write', '-C', dir, '-c', `model="${process.env.CODEX_MODEL || 'gpt-6-sol'}"`, '-c', 'model_reasoning_effort="low"', '-c', 'notify=[]', ...names.flatMap((n) => ['-i', join(dir, n)]), '-o', join(dir, 'said.txt'), '-'], { env, stdio: ['pipe', 'pipe', 'pipe'] }); let log = ''; p.stdout.on('data', (d) => { log += d; }); p.stderr.on('data', (d) => { log += d; }); p.stdin.end(say); const code = await new Promise((q) => p.on('close', q)); await writeFile(join(dir, 'log.txt'), log);
  const made = join(dir, 'painted.png'), id = (log.match(/session id: ([0-9a-f-]{36})/) || [])[1], own = id && join(homedir(), '.codex/generated_images', id), pics = own ? (await readdir(own).catch(() => [])).filter((x) => x.endsWith('.png')).sort() : []; if (pics.length) await copyFile(join(own, pics[pics.length - 1]), made); /* (its own picture, by its session: two runs at once once took each other's) */ if (await stat(made).catch(() => null)) { await copyFile(made, out); console.log('made', out); } else console.log('no picture, exit', code, '\n', log.slice(-2500));
}
if (cmd === 'match') execFileSync('python', [join(root, 'scripts/second-match.py'), out, ...a], { stdio: 'inherit' });
