import { test, expect } from '@playwright/test';
import { spawnSync } from 'node:child_process';

// content/evidence.json is generated (scripts/evidence-gen.py): regenerating it must give no diff, so every hand-added entry
// lives in the generator and a regeneration after `npm run readmes -- --head` can never silently drop one.
test('evidence-gen.py reproduces content/evidence.json exactly', async ({}, info) => {
  test.skip(info.project.name !== 'desktop-1440', 'runs once');
  const run = (py: string) => spawnSync(py, ['-I', 'scripts/evidence-gen.py', '--check'], { encoding: 'utf-8' });
  let r = run('python3'); if (r.error) r = run('python'); // Linux: python3; Windows: python
  expect(r.error, 'a Python 3 interpreter').toBeUndefined();
  expect(`${r.stdout}${r.stderr}`.trim()).toBe('evidence.json reproduced exactly');
  expect(r.status).toBe(0);
});
