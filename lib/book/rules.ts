// The rules of the story, apart from any drawing. The clock asks; the rules answer yes or no; the picture shows only what was allowed.
//  1. One copy at most.  2. The first to arrive counts; never two counted.  3. A page can only fall when nothing solid stands under it,
//  and the pole can only go once its wedge is out.
export type Ask = 'jam' | 'copy' | 'flick' | 'land' | 'count' | 'wedge' | 'void' | 'tip' | 'poleDown' | 'fall' | 'shut';
export type Story = {
  first: 'running' | 'stuck' | 'arrived' | 'counted' | 'void'; copy: 'none' | 'made' | 'running' | 'arrived' | 'counted' | 'void';
  copies: number; counted: number; wedge: 'in' | 'out'; pole: 'stands' | 'tips' | 'down'; page: 'up' | 'falls' | 'down';
};
export const begin = (): Story => ({ first: 'running', copy: 'none', copies: 0, counted: 0, wedge: 'in', pole: 'stands', page: 'up' });

const CAN: Record<Ask, (s: Story) => boolean> = {
  jam: (s) => s.first === 'running',
  copy: (s) => s.first === 'stuck' && s.copies === 0,
  flick: (s) => s.copy === 'made',
  land: (s) => s.copy === 'running',
  count: (s) => s.counted === 0 && s.copy === 'arrived',
  wedge: (s) => s.counted === 1 && s.wedge === 'in',
  void: (s) => s.counted === 1 && s.first === 'stuck',
  tip: (s) => s.pole === 'stands' && s.wedge === 'out' && s.first === 'void',
  poleDown: (s) => s.pole === 'tips',
  fall: (s) => s.page === 'up' && s.pole === 'down',
  shut: (s) => s.page === 'falls',
};
const DO: Record<Ask, (s: Story) => void> = {
  jam: (s) => { s.first = 'stuck'; }, copy: (s) => { s.copies++; s.copy = 'made'; }, flick: (s) => { s.copy = 'running'; }, land: (s) => { s.copy = 'arrived'; },
  count: (s) => { s.counted++; s.copy = 'counted'; }, wedge: (s) => { s.wedge = 'out'; }, void: (s) => { s.first = 'void'; }, tip: (s) => { s.pole = 'tips'; }, poleDown: (s) => { s.pole = 'down'; }, fall: (s) => { s.page = 'falls'; }, shut: (s) => { s.page = 'down'; },
};
/** Asks for one thing to happen. False, and nothing changes, if the rules forbid it. */
export function ask(s: Story, a: Ask): boolean { if (!CAN[a](s)) return false; DO[a](s); return true; }
/** What must be true at every moment, whatever the visitor does; the name of a broken rule, or null. */
export function broken(s: Story): string | null {
  if (s.copies > 1) return 'two copies'; if (s.counted > 1 || (s.first === 'counted' && s.copy === 'counted')) return 'two counted'; if (s.pole !== 'stands' && s.wedge !== 'out') return 'the pole went with its wedge in'; if (s.page !== 'up' && s.pole !== 'down') return 'the page fell on a standing pole'; return null;
}
