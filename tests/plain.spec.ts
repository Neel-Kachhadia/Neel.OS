import { test, expect } from '@playwright/test';
import { plain } from '../content/index';

test('plain() strips README markdown', () => {
  expect(plain('**196.9 ms** (target 250 ms)')).toBe('196.9 ms (target 250 ms)');
  expect(plain('Request fails atomically (`LIMIT_EXCEEDED`), 0 exposure')).toBe('Request fails atomically (LIMIT_EXCEEDED), 0 exposure');
  expect(plain('see the [LICENSE](LICENSE) file')).toBe('see the LICENSE file');
  expect(plain('| `tick:NIFTY` | Latest NIFTY tick | 15–60 s |')).toBe('tick:NIFTY · Latest NIFTY tick · 15–60 s');
  expect(plain('snake_case_name stays')).toBe('snake_case_name stays');
});
