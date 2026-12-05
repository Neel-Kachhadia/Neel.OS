import { test, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const run = (evidence?: string) => {
  try {
    execFileSync('node', ['scripts/check-sources.mjs'], { env: { ...process.env, ...(evidence && { EVIDENCE: evidence }) }, stdio: 'pipe' });
    return 0;
  } catch (e) { return (e as { status: number }).status; }
};

test('source check passes on the real evidence and fails on a changed quote or class basis', () => {
  expect(run()).toBe(0);
  const ev = JSON.parse(readFileSync('content/evidence.json', 'utf8'));
  const dir = mkdtempSync(join(tmpdir(), 'ev-'));
  const tamper = (mut: (e: typeof ev) => void) => {
    const copy = structuredClone(ev); mut(copy);
    const p = join(dir, 'ev.json'); writeFileSync(p, JSON.stringify(copy)); return run(p);
  };
  expect(tamper((e) => { e.figures.find((f: { id: string }) => f.id === 'artc.soak.p99').quote = 'p99 1.73 ms'; })).toBe(1);
  expect(tamper((e) => { e.figures.find((f: { id: string }) => f.id === 'artc.soak.p99').line += 1; })).toBe(1);
  expect(tamper((e) => { e.figures[0].basis.line += 1; })).toBe(1);
  expect(tamper((e) => { e.figures[0].class = 'impressive'; })).toBe(1);
});
