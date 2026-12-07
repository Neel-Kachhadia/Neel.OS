// Local Lighthouse (simulated throttling, as PageSpeed Insights runs it), mobile and desktop, N runs each, medians.
// This laptop's CPU speed swings ~4x with its power state (Lighthouse's benchmark index ~925 to ~4,300), so each run's CPU
// multiplier is scaled to a reference benchmark (Lighthouse's documented method: multiplier x machine benchmark / reference):
// mobile 4x and desktop 1x at REF_BENCH (default 1000). PageSpeed's own runs of this site matched this laptop near 1,000
// (PROGRESS.md, startup Step 1). A run whose measured benchmark moved over 20% from the one its multiplier assumed is repeated.
// Reports go to review/perf/lh-<label>-<form>-<n>.json. Not PageSpeed: quote results as "local Lighthouse, CPU normalised".
// usage: [CHROME_PATH=…] [REF_BENCH=1000] node scripts/lighthouse.mjs <label> [url=http://localhost:3100/] [runs=3]
import { execSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';

const [label = 'local', url = 'http://localhost:3100/', runs = '3'] = process.argv.slice(2);
const REF = +(process.env.REF_BENCH ?? 1000), dir = 'review/perf'; mkdirSync(dir, { recursive: true });
const chrome = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
const lh = (out, form, mult) => {
  execSync(`npx -y lighthouse@12 "${url}" --only-categories=performance --output=json --output-path=${out} --chrome-flags=--headless=new --quiet${form === 'desktop' ? ' --preset=desktop' : ''}${mult ? ` --throttling.cpuSlowdownMultiplier=${mult.toFixed(2)}` : ''}`,
    { env: { ...process.env, CHROME_PATH: chrome }, stdio: 'ignore' });
  return JSON.parse(readFileSync(out, 'utf8'));
};
let bench = lh(`${dir}/lh-${label}-calibrate.json`, 'desktop').environment.benchmarkIndex; // a first run only to read the CPU's speed
for (const form of ['mobile', 'desktop']) {
  const rows = [];
  for (let i = 1; i <= +runs; i++) {
    let j, mult, tries = 0;
    do { mult = (form === 'mobile' ? 4 : 1) * Math.max(1, bench / REF); j = lh(`${dir}/lh-${label}-${form}-${i}.json`, form, mult); const b = j.environment.benchmarkIndex, ok = Math.abs(b - bench) / bench <= 0.2; bench = b; if (ok) break; } while (++tries < 4);
    const a = j.audits;
    rows.push({ score: Math.round(j.categories.performance.score * 100), tbt: Math.round(a['total-blocking-time'].numericValue), si: Math.round(a['speed-index'].numericValue), fcp: Math.round(a['first-contentful-paint'].numericValue), lcp: Math.round(a['largest-contentful-paint'].numericValue), cls: +a['cumulative-layout-shift'].numericValue.toFixed(3), bench: Math.round(j.environment.benchmarkIndex), mult: +mult.toFixed(1) });
  }
  const m = Object.fromEntries(['score', 'tbt', 'si', 'fcp', 'lcp', 'cls'].map((k) => [k, med(rows.map((r) => r[k]))]));
  console.log(`${label} ${form}: median score ${m.score}, TBT ${m.tbt} ms, SI ${m.si} ms, FCP ${m.fcp} ms, LCP ${m.lcp} ms, CLS ${m.cls}   runs TBT ${rows.map((r) => r.tbt).join(', ')}   benchmark/multiplier ${rows.map((r) => `${r.bench}/${r.mult}x`).join(', ')}`);
}
