// Downloads each README pinned to a commit into research/readmes/.
// Default: the shas already pinned in content/evidence.json. `--head` re-pins to each repo's current HEAD
// (then run `npm run sources` and fix any quote whose line moved).
import { readFileSync, writeFileSync } from 'node:fs';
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
if (head) writeFileSync(evPath, JSON.stringify(ev, null, 2) + '\n');
