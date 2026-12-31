// NeuroFin's event: a month of expenses gets its kinds, and the next festival is planned for in advance. Every amount is invented.
export type Kind = 'spending' | 'savings' | 'goals';
export type Bill = { name: string; amount: number; kind: Kind };
export const BILLS: Bill[] = [{ name: 'Rent', amount: 700, kind: 'spending' }, { name: 'Groceries', amount: 340, kind: 'spending' }, { name: 'Post Office savings', amount: 200, kind: 'savings' }, { name: 'Train fare', amount: 60, kind: 'spending' }, { name: 'Gifts and sweets', amount: 100, kind: 'goals' }];
export const KINDS: Kind[] = ['savings', 'spending', 'goals'];
/** What the festival will cost, and what one press of "Plan for the festival" puts by each month. */
export const NEED = 300, MONTHLY = 100;
export const total = (k: Kind) => BILLS.filter((b) => b.kind === k).reduce((a, b) => a + b.amount, 0);
export const short = (put: number) => Math.max(0, NEED - put);
