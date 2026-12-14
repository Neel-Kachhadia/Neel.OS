import { test, expect } from '@playwright/test';
import { fill } from '../lib/fill';
import { artc } from '../content/artc';
import { fleetright } from '../content/fleetright';
import { kavachpay } from '../content/kavachpay';
import { bharatterminal } from '../content/bharatterminal';

// A person's name in a scene's words ({who}) starts a sentence with a capital; placed anywhere else in one it starts lowercase
// ("so the traveller in the jacket took it", not "so The traveller…"). Checked on every room's cast copy, with every name it uses.

test('a name keeps its capital only where it starts a sentence; other words are left as they are', () => {
  const who = 'The traveller in the jacket';
  expect(fill('{who} asks the desk for a room.', { who })).toBe('The traveller in the jacket asks the desk for a room.');
  expect(fill('A spare key was on the board, so {who} took it.', { who })).toBe('A spare key was on the board, so the traveller in the jacket took it.');
  expect(fill('Nothing more to open: {who} waits.', { who })).toBe('Nothing more to open: the traveller in the jacket waits.');
  expect(fill('It opened. {who} went in.', { who })).toBe('It opened. The traveller in the jacket went in.');
  expect(fill('{who}’s {amount} was held.', { who: 'Runner 1', amount: 'Rs. 200' })).toBe('Runner 1’s Rs. 200 was held.');
  expect(fill('a deal in {scrip}', { scrip: 'Tata Steel' })).toBe('a deal in Tata Steel');
  expect(fill('{missing} stays', {})).toBe('{missing} stays');
});

test('every room\'s cast copy: no name capitalised mid-sentence', () => {
  const rooms: [string, Record<string, any>, string[]][] = [
    ['artc', artc, []], ['bharatterminal', bharatterminal, []],
    ['kavachpay', kavachpay, kavachpay.cast.who],
    ['fleetright', fleetright, [...fleetright.cast.who, ...['walking', 'waiting'].flatMap((k) => Object.values(fleetright.cast.street.kinds).map((d) => (fleetright.cast.street as any)[k].replace('{kind}', d)))]],
  ];
  const strings = (o: unknown): string[] => (typeof o === 'string' ? [o] : Array.isArray(o) ? o.flatMap(strings) : o && typeof o === 'object' ? Object.values(o).flatMap(strings) : []);
  let checked = 0;
  for (const [id, c, names] of rooms) {
    const copy = strings((c as { cast?: unknown }).cast ?? {}).filter((s) => s.includes('{who}'));
    for (const s of copy) for (const who of names) {
      const out = fill(s, { who, amount: 'Rs. 200', rooms: '2 rooms' }), at = s.indexOf('{who}'), start = /(^|[.!?])\s*$/.test(s.slice(0, at));
      const lead = who.charAt(0), want = start ? lead.toUpperCase() : lead.toLowerCase();
      expect(out.slice(at, at + who.length), `${id}: "${s}" with "${who}"`).toBe(want + who.slice(1)); checked++;
    }
  }
  expect(checked).toBeGreaterThan(10);
});
