// The first 5 s of a visit as Lighthouse's mobile profile sees it: 412x823 at 1.75x, 4x CPU slowdown, slow 4G (150 ms, 1.6 Mbps),
// a Chrome performance trace with the JS sampler. Every main-thread task over 50 ms is split by event type, and its JS by source
// (mapped through the browser source maps when the build has them: productionBrowserSourceMaps). Prints a table and writes
// review/perf/trace-<label>.json (+ the raw trace). Headless by default, as PageSpeed runs (software GL); `headed` for the real GPU.
// usage: node scripts/trace-startup.mjs [url=http://localhost:3100/] [label=local] [seconds=5] [headed]
//    or: TRACE_FILE=<a Lighthouse --save-assets trace> node scripts/trace-startup.mjs <url> <label> [seconds]  (analyse only; Lighthouse's
//        simulated throttling runs unthrottled and multiplies by 4, so its tasks are shown as measured and x4)
// Experiments: INJECT_CSS='<css>' is added to the page's <head>. User-timing measures named ps:* are listed (put temporary marks in the code).
// The ps:* measures and trace events are exact; the CPU-sample split by source is approximate (sample times can sit a little off the task
// boundaries), so read it as proportions.
import { chromium } from '@playwright/test';
import { SourceMapConsumer } from 'source-map-js'; // via postcss (Next); used only by this script
import { mkdirSync, writeFileSync } from 'node:fs';

const [url = 'http://localhost:3100/', label = 'local', secs = '5', headed] = process.argv.slice(2), WIN = +secs * 1e6;
let raw;
if (process.env.TRACE_FILE) raw = JSON.parse((await import('node:fs')).readFileSync(process.env.TRACE_FILE, 'utf8'));
else {
const browser = await chromium.launch({ headless: !headed, executablePath: headed ? process.env.CHROME_PATH : undefined, args: headed ? ['--ignore-gpu-blocklist'] : [] });
const ctx = await browser.newContext({ viewport: { width: 412, height: 823 }, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true,
  userAgent: 'Mozilla/5.0 (Linux; Android 11; moto g power (2022)) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36' });
const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page);
await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await browser.startTracing(page, { categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'v8.execute', 'disabled-by-default-v8.cpu_profiler', 'disabled-by-default-v8.cpu_profiler.hires', 'blink.user_timing', 'loading', 'toplevel', 'v8', 'disabled-by-default-v8.gc'] });
// experiments: INJECT_CSS is added to the page's <head> before the first layout
if (process.env.INJECT_CSS) await page.route((u) => u.href === url, async (r) => { const res = await r.fetch(); await r.fulfill({ response: res, body: (await res.text()).replace('</head>', `<style>${process.env.INJECT_CSS}</style></head>`) }); });
await page.goto(url, { waitUntil: 'commit' }); await page.waitForTimeout(+secs * 1000);
raw = JSON.parse((await browser.stopTracing()).toString()); await browser.close();
}
const ev = raw.traceEvents ?? raw;

// the renderer's main thread
const main = ev.find((e) => e.name === 'thread_name' && e.args?.name === 'CrRendererMain' && ev.some((x) => x.pid === e.pid && x.name === 'ResourceSendRequest'));
const T = ev.filter((e) => e.pid === main.pid && e.tid === main.tid);
const nav = ev.find((e) => e.name === 'navigationStart' && e.pid === main.pid)?.ts ?? Math.min(...T.filter((e) => e.ts).map((e) => e.ts));
const ms = (us) => Math.round(us / 100) / 10;
// MULT: Lighthouse's simulated CPU slowdown (4 on mobile, 1 on desktop) applied to an unthrottled trace; tasks are shown as measured
// and a task blocks when measured x MULT passes 50 ms (Total Blocking Time counts from first contentful paint)
const MULT = +(process.env.MULT ?? 1), LONG = 50000 / MULT;
const tasks = T.filter((e) => e.name === 'RunTask' && e.ph === 'X' && e.dur > LONG && e.ts - nav < WIN).sort((a, b) => a.ts - b.ts);

// CPU samples on the main thread (trace clock), with their stacks
const prof = ev.find((e) => e.name === 'Profile' && e.pid === main.pid && e.tid === main.tid) ?? ev.find((e) => e.name === 'Profile' && e.pid === main.pid);
const nodes = new Map(), samples = []; let t = prof?.args.data.startTime ?? 0;
for (const c of ev.filter((e) => prof && e.name === 'ProfileChunk' && e.id === prof.id).sort((a, b) => a.ts - b.ts)) {
  const d = c.args.data.cpuProfile ?? {}; (d.nodes ?? []).forEach((n) => nodes.set(n.id, n));
  (d.samples ?? []).forEach((s, i) => { t += c.args.data.timeDeltas[i]; samples.push([t, s]); });
}
// source maps: each script's .map, fetched once
const maps = new Map();
const mapOf = async (u) => { if (!/\/_next\/static\/.*\.js/.test(u)) return null; if (!maps.has(u)) { try { const js = await (await fetch(u)).text(), ref = js.match(/\/\/# sourceMappingURL=(\S+)\s*$/)?.[1]; const r = ref ? await fetch(new URL(ref, u)) : null; maps.set(u, r?.ok ? new SourceMapConsumer(await r.json()) : null); } catch { maps.set(u, null); } } return maps.get(u); };
const where = new Map();
const frame = async (n) => { if (where.has(n.id)) return where.get(n.id); const f = n.callFrame; let src = f.url || '', name = f.functionName;
  const m = await mapOf(f.url); if (m) { const p = m.originalPositionFor({ line: f.lineNumber + 1, column: f.columnNumber }); if (p.source) { src = p.source; name = p.name || name; } }
  const w = { src: src.replace(/^.*?(node_modules\/|\/(app|components|lib|content)\/)/, (_, a, b) => (b ? b + '/' : a)), name }; where.set(n.id, w); return w; };
// a sample's category: the innermost frame from the site's own code decides; else the library; else the engine's native work
const RULES = [[/lib\/street/, 'street (sketch, painting)'], [/lib\/sprites/, 'sprites'], [/components\/IntroLife/, 'intro painter'], [/ogl\//, 'WebGL set-up and draw (ogl)'],
  [/lib\/engine/, 'engine'], [/lib\/tier/, 'engine (tier)'], [/lib\/(visit|spring)/, 'engine (visit, springs)'], [/lib\/rooms/, 'rooms loader'], [/(components|app|content)\//, 'React components (site)'],
  [/react-dom|scheduler/, 'React (hydration, commit)'], [/next\/dist|turbopack|webpack/, 'Next runtime (router, RSC payload)']];
const parent = new Map(); for (const n of nodes.values()) (n.children ?? []).forEach((c) => parent.set(c, n.id));
const catOf = async (id) => { const n = nodes.get(id); if (!n) return '?'; const fn = n.callFrame.functionName;
  if (fn === '(idle)') return 'idle'; if (fn === '(garbage collector)') return 'GC'; if (fn === '(program)') return 'native (style, layout, paint, parse)';
  let k = id, lib = null; while (k !== undefined) { const w = await frame(nodes.get(k)); for (const [re, c] of RULES) if (re.test(w.src)) { if (!/^(React|Next)/.test(c)) return c; lib ??= c; } k = parent.get(k); }
  if (!lib) { const w = await frame(n); const key = `${w.src.split('/').slice(-2).join('/')} ${w.name}`; other.set(key, (other.get(key) ?? 0) + 1); }
  return lib ?? 'other JS'; };
const other = new Map();

const TYPES = { 'v8.compile': 'compile', 'v8.compileModule': 'compile', EvaluateScript: 'script', FunctionCall: 'script', TimerFire: 'script', FireAnimationFrame: 'script', EventDispatch: 'script', 'V8.Execute': null, ParseHTML: 'parse HTML', ParseAuthorStyleSheet: 'parse CSS', UpdateLayoutTree: 'style', Layout: 'layout', Paint: 'paint', PrePaint: 'paint', Layerize: 'paint', 'Decode Image': 'image decode', MinorGC: 'GC', MajorGC: 'GC' };
const out = { url, label, headed: !!headed, tasks: [] };
for (const task of tasks) {
  const kids = T.filter((e) => e.ph === 'X' && e.ts >= task.ts && e.ts + (e.dur ?? 0) <= task.ts + task.dur && e !== task);
  const byType = {}; for (const e of kids) { const k = TYPES[e.name]; if (!k) continue; const nested = kids.some((p) => p !== e && TYPES[p.name] && p.ts <= e.ts && p.ts + p.dur >= e.ts + e.dur && TYPES[p.name] === k); if (!nested) byType[k] = (byType[k] ?? 0) + e.dur; }
  const inTask = samples.map((s, i) => [s, (samples[i + 1]?.[0] ?? s[0]) - s[0]]).filter(([[ts]]) => ts >= task.ts && ts < task.ts + task.dur), byCat = {};
  for (const [[, id], d] of inTask) { const c = await catOf(id); byCat[c] = (byCat[c] ?? 0) + d; }
  const top = {}; for (const [[, id], d] of inTask) { const n = nodes.get(id); if (!n || /^\((idle|program|garbage)/.test(n.callFrame.functionName)) continue; let k = id, w; do { w = await frame(nodes.get(k)); k = parent.get(k); } while (k !== undefined && !/^(lib|components|app)\//.test(w.src)); if (/^(lib|components|app)\//.test(w.src)) { const key = `${w.src} ${w.name}`; top[key] = (top[key] ?? 0) + d; } }
  const oth = [...other].sort((x, y) => y[1] - x[1]).slice(0, 6).map(([k, v]) => `${v} samples ${k}`); other.clear();
  out.tasks.push({ otherJs: oth, startMs: ms(task.ts - nav), durMs: ms(task.dur), byType: Object.fromEntries(Object.entries(byType).map(([k, v]) => [k, ms(v)]).sort((a, b) => b[1] - a[1])), js: Object.fromEntries(Object.entries(byCat).map(([k, v]) => [k, ms(v)]).sort((a, b) => b[1] - a[1])), siteFns: Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => `${ms(v)} ms ${k}`) });
}
const fcpTs = ev.filter((e) => e.pid === main.pid && e.name === 'firstContentfulPaint').map((e) => e.ts)[0] ?? nav;
out.mult = MULT; out.tbtMs = ms(tasks.filter((e) => e.ts >= fcpTs).reduce((a, e) => a + Math.max(0, e.dur * MULT - 50000), 0));
out.tasks.forEach((k, i) => { k.blockingMs = tasks[i].ts >= fcpTs ? ms(Math.max(0, tasks[i].dur * MULT - 50000)) : 0; });
const marks = Object.fromEntries(['firstContentfulPaint', 'largestContentfulPaint::Candidate', 'domContentLoadedEventEnd', 'loadEventEnd'].map((n) => { const hit = ev.filter((e) => e.pid === main.pid && e.name === n).map((e) => e.ts - nav); return [n, hit.length ? ms(hit.at(-1)) : null]; }));
out.marks = marks;
// user-timing measures named ps:* (temporary instrumentation), on the trace clock: start and duration
const us = ev.filter((e) => e.cat?.includes('blink.user_timing') && e.name.startsWith('ps:') && (e.ph === 'b' || e.ph === 'e' || e.ph === 'R' || e.ph === 'X' || e.ph === 'I'));
const open_ = new Map(); out.measures = [];
for (const e of us.sort((a, b) => a.ts - b.ts)) { const k = e.name + '|' + (e.id2?.local ?? e.id ?? ''); if (e.ph === 'b') open_.set(k, e.ts); else if (e.ph === 'e' && open_.has(k)) { out.measures.push([e.name.slice(3), ms(open_.get(k) - nav), ms(e.ts - open_.get(k))]); open_.delete(k); } else if (e.ph === 'R' || e.ph === 'I') out.measures.push([e.name.slice(3), ms(e.ts - nav), 0]); }
mkdirSync(new URL('../review/perf/', import.meta.url), { recursive: true });
writeFileSync(new URL(`../review/perf/trace-${label}.json`, import.meta.url), JSON.stringify(out, null, 1));
writeFileSync(new URL(`../review/perf/trace-${label}.raw.json`, import.meta.url), JSON.stringify(raw));
console.log(`${label}${headed ? ' (headed)' : ''}: ${tasks.length} tasks > 50 ms, TBT (from FCP, x${MULT}) ${out.tbtMs} ms (first ${secs} s); marks ${JSON.stringify(marks)}`);
for (const k of out.tasks) { console.log(`\n  task at ${k.startMs} ms, ${k.durMs} ms measured${MULT !== 1 ? `, x${MULT} = ${Math.round(k.durMs * MULT)} ms` : ""}, blocking ${k.blockingMs} ms`); console.log('    by type:', JSON.stringify(k.byType)); console.log('    JS by source:', JSON.stringify(k.js)); k.siteFns.slice(0, 8).forEach((f) => console.log('     ', f)); if (k.otherJs.length) console.log('    other JS, leaf frames:', k.otherJs.join(' | ')); }
if (out.measures.length) { console.log('\nps measures [name, start ms, duration ms (measured)]:'); out.measures.filter((m) => m[2] >= 2 || !m[0].startsWith('frame')).forEach((m) => console.log('  ', JSON.stringify(m))); }
