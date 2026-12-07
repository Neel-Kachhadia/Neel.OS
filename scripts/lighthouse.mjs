// Local Lighthouse (simulated throttling, the same settings PageSpeed Insights uses), mobile and desktop, N runs each, medians.
// Reports go to review/perf/lh-<label>-<form>-<n>.json. Not PageSpeed: label results "local Lighthouse" wherever they are quoted.
// usage: [CHROME_PATH=…] node scripts/lighthouse.mjs <label> [url=http://localhost:3100/] [runs=3]
import { execSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';

const [label = 'local', url = 'http://localhost:3100/', runs = '3'] = process.argv.slice(2);
const dir = 'review/perf'; mkdirSync(dir, { recursive: true });
const chrome = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
for (const form of ['mobile', 'desktop']) {
  const rows = [];
  for (let i = 1; i <= +runs; i++) {
    const out = `${dir}/lh-${label}-${form}-${i}.json`;
    execSync(`npx -y lighthouse@12 "${url}" --only-categories=performance --output=json --output-path=${out} --chrome-flags=--headless=new --quiet${form === 'desktop' ? ' --preset=desktop' : ''}`,
      { env: { ...process.env, CHROME_PATH: chrome }, stdio: 'ignore' });
    const j = JSON.parse(readFileSync(out, 'utf8')), a = j.audits;
    rows.push({ score: Math.round(j.categories.performance.score * 100), tbt: Math.round(a['total-blocking-time'].numericValue), si: Math.round(a['speed-index'].numericValue), fcp: Math.round(a['first-contentful-paint'].numericValue), lcp: Math.round(a['largest-contentful-paint'].numericValue), cls: +a['cumulative-layout-shift'].numericValue.toFixed(3) });
  }
  const m = Object.fromEntries(Object.keys(rows[0]).map((k) => [k, med(rows.map((r) => r[k]))]));
  console.log(`${label} ${form}: median score ${m.score}, TBT ${m.tbt} ms, SI ${m.si} ms, FCP ${m.fcp} ms, LCP ${m.lcp} ms, CLS ${m.cls}   runs TBT ${rows.map((r) => r.tbt).join(', ')}`);
}
