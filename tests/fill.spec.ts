import { test, expect } from '@playwright/test';
import { fill } from '../lib/fill';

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
