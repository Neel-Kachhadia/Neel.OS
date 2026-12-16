import { test, expect } from '@playwright/test';
import { createSim, SALARY, SPLIT, MONTH, FESTIVAL_DAY } from '../lib/neurofin-sim';
import { FESTIVALS, nextFestival, istDate } from '../lib/festivals';


// every rupee is somewhere: in a tin, in the drawer, or paid out
const balance = (v: ReturnType<ReturnType<typeof createSim>['view']>) => v.tins.savings + v.tins.spending + v.tins.goals + v.drawer + v.paid;

test('sorted: every entry gets its kind, the salary is split into the three tins, and every rupee is accounted for', () => {
  const s = createSim(); s.advance(3);
  const v0 = s.view(); for (const k of ['savings', 'spending', 'goals'] as const) expect(v0.tins[k]).toBeGreaterThan(SALARY * SPLIT[k] * 0.5);
  s.advance(MONTH * 2.5); const v = s.view();
  expect(s.entries().every((e) => e.sorted)).toBe(true);
  expect(Math.round(balance(v))).toBe(v.income);
  expect(s.entries().filter((e) => e.kind !== 'salary' && e.from).every((e) => (e.kind === 'festival' ? ['goals', 'savings'] : ['spending', 'savings']).includes(e.from!))).toBe(true);
  expect(s.adviceAll().some((a) => a.kind === 'biggest')).toBe(true);
  expect(s.adviceAll().some((a) => a.kind === 'unsorted')).toBe(false);
});

test('sorted: the festival is set aside for: its bill comes from the goals tin, and a warning comes before it', () => {
  const s = createSim(); s.advance(MONTH * 0.99);
  const fest = s.entries().find((e) => e.kind === 'festival')!; expect(fest).toBeTruthy(); expect(fest.from).toBe('goals'); expect(fest.short).toBeUndefined();
  const warn = s.adviceAll().find((a) => a.kind === 'festival')!; expect(warn.at).toBeLessThan(fest.at);
});

test('one drawer: the same bills, no kinds, no tins; the advice can only say the money is unsorted', () => {
  const s = createSim(); s.set({ mode: 'drawer' }); s.advance(MONTH * 2);
  const v = s.view(); expect(v.tins).toEqual({ savings: 0, spending: 0, goals: 0 });
  expect(s.entries().filter((e) => e.at > 1).every((e) => !e.sorted)).toBe(true);
  expect(Math.round(balance(v))).toBe(v.income);
  const later = s.adviceAll().filter((a) => a.at > 2); expect(later.length).toBeGreaterThan(0); expect(later.every((a) => a.kind === 'unsorted' || a.kind === 'short')).toBe(true);
});

test('switching modes pours the tins into the drawer and back, and loses nothing', () => {
  const s = createSim(); s.advance(10); const before = Math.round(balance(s.view()));
  s.set({ mode: 'drawer' }); expect(s.view().drawer).toBeGreaterThan(0); expect(Math.round(balance(s.view()))).toBe(before);
  s.set({ mode: 'sorted' }); expect(s.view().drawer).toBe(0); expect(Math.round(balance(s.view()))).toBe(before);
});

test('a handed-in bill is the next one brought, and payday starts the month again', () => {
  const s = createSim(); s.advance(12); const id = s.hand('rent'); s.advance(s.t + 5);
  expect(s.entries().some((e) => e.id === id && e.kind === 'rent' && e.sorted)).toBe(true);
  const inc = s.view().income; s.payday(); s.advance(s.t + 1.2); expect(s.view().income).toBe(inc + SALARY); expect(s.view().day).toBe(1);
  expect(s.view().festivalIn).toBe(FESTIVAL_DAY - 1);
});

test('festival: the next on the fixed list by the IST date, never random; the table runs at least 60 days ahead', () => {
  expect(istDate(Date.parse('2026-12-06T20:00:00Z'))).toBe('2026-12-07'); // 01:30 IST the next day
  expect(nextFestival(Date.parse('2026-12-06T06:00:00Z'))).toMatchObject({ name: 'Christmas', days: 19 });
  expect(nextFestival(Date.parse('2026-12-25T10:00:00Z'))).toMatchObject({ name: 'Christmas', days: 0 });
  expect(nextFestival(Date.parse('2026-12-25T20:00:00Z')).name).toBe('Makar Sankranti');
  expect(nextFestival(Date.parse('2027-03-12T00:00:00Z')).name).toBe('Holi');
  const dates = FESTIVALS.map(([d]) => d); expect([...dates].sort()).toEqual(dates);
  expect(Date.parse(dates[dates.length - 1]) - Date.now()).toBeGreaterThan(60 * 864e5);
});

// J23 (jury 2026-12-16): the 1950s room's calendar showed the visitor's next festival (Christmas, on 16 Dec 2026). The room keeps a
// fixed story date: its festival is the story's, whatever the visitor's clock says
test('J23: the 1950s shop shows its own festival, never one from the visitor\'s date', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-16T12:00:00+05:30'));
  await page.goto('/neurofin');
  const src = (await import('node:fs')).readFileSync('components/NeuroFinRoom.tsx', 'utf8');
  expect(src).not.toMatch(/festivals'|nextFestival|Date\.now|new Date/);
  expect((await import('node:fs')).readFileSync('content/neurofin.ts', 'utf8')).toContain("storyFestival: 'Diwali'");
  await expect(page.locator('#neurofin')).toContainText('Diwali');
  await expect(page.locator('#neurofin')).not.toContainText('Christmas');
});
