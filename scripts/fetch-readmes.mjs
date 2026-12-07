// Downloads each README pinned to a commit into research/readmes/, and the manifests stack entries cite into research/manifests/.
// Default: the shas already pinned in content/evidence.json. `--head` re-pins to each repo's current HEAD
// (then run `npm run sources` and fix any quote whose line moved).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const root = new URL('../', import.meta.url);
const evPath = new URL('content/evidence.json', root);
const ev = JSON.parse(readFileSync(evPath, 'utf8'));
const head = process.argv.includes('--head');

for (const [repo, pin] of Object.entries(ev.repos)) {
  if (head) pin.sha = execFileSync('gh', ['api', `repos/${ev.owner}/${repo}/commits/HEAD`, '--jq', '.sha']).toString().trim();
  const res = await fetch(`https://raw.githubusercontent.com/${ev.owner}/${repo}/${pin.sha}/${pin.file}`);
  if (!res.ok) throw new Error(`${repo}@${pin.sha}: HTTP ${res.status}`);
  const text = await res.text();
  writeFileSync(new URL(`research/readmes/${repo}.md`, root), text);
  console.log(`${repo} ${pin.sha.slice(0, 7)} ${text.split('\n').length} lines`);
}
// the dependency manifests that "stack" entries cite (`file` in content/evidence.json), at the same pinned commits
const cited = [...new Set(ev.figures.filter((f) => f.file).map((f) => `${f.repo}/${f.file}`))];
for (const path of cited) {
  const repo = path.split('/')[0], file = path.slice(repo.length + 1);
  const res = await fetch(`https://raw.githubusercontent.com/${ev.owner}/${repo}/${ev.repos[repo].sha}/${file}`);
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
  const out = new URL(`research/manifests/${path}`, root);
  mkdirSync(new URL('./', out), { recursive: true });
  writeFileSync(out, await res.text());
  console.log(path);
}
if (head) writeFileSync(evPath, JSON.stringify(ev, null, 2) + '\n');
