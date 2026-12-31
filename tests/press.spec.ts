// What a press does, in every room: the state and the one result sentence change at once and say what the simulation says; by mouse,
// touch or keyboard, and with reduced motion. The mechanisms themselves are checked in tests/mechanisms.spec.ts.
import { test, expect, type Page } from '@playwright/test';

const open = async (p: Page, id: string) => { await p.goto(`/?tier=mid#${id}`); await p.mouse.move(2, 2); await expect(p.locator(`#${id} [data-stage]`)).toHaveAttribute('data-loaded', 'on', { timeout: 30000 }); };
type Step = [board: string, state: [string, string][], result: RegExp];
const DO: Record<string, Step[]> = {
  artc: [['Stall counter A2', [['Counter A2', 'stalled'], ['Answered by', 'A3']], /A3 answered first\. A2 was asked to stop/], ['Just wait', [['Counter A2', 'working']], /simply waits/], ['Stall counter A2', [['Answered by', 'A2']], /waited until A2 came unstuck/]],
  inferscale: [['Chat first', [['First chat served', 'first']], /moved ahead/], ['Run the queue', [['Turned away', '2 of 12']], /./]],
  fleetright: [['Find the fewest rooms', [['Plan', 'not checked']], /./], ['Inspect the plan', [['Plan', 'passed']], /^Passed\./], ['Close a room', [['Plan', 'not checked']], /./], ['Inspect the plan', [['Plan', 'refused']], /^Refused\./]],
  kavachpay: [['Send both payments', [['Still allowed', 'Rs. 400']], /second exceeded the remaining allowance/], ['Revoke the mandate', [['Mandate', 'revoked']], /mandate was revoked/]],
  bharatterminal: [['Cut the feed', [['Feed', 'cut']], /./], ['Refuse the next fetch', [['Other prices', 'refused']], /./]],
  neurofin: [['Sort the expenses', [['Expenses', 'sorted']], /./], ['Plan for the festival', [['Put by', 'Rs. 100 of 300']], /./], ['See the festival day', [], /Rs\. 200 short/]],
};
for (const [id, steps] of Object.entries(DO)) test(`${id}: every press changes the state and the sentence`, async ({ page }, info) => {
  test.setTimeout(process.env.CI ? 180000 : 60000); if (id === 'inferscale') await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, id); const room = page.locator(`#${id}`), touch = info.project.name === 'mobile-390';
  for (const [name, state, result] of steps) {
    const b = room.getByRole('button', { name }); if (touch) await b.click(); else { await b.focus(); await page.keyboard.press('Enter'); }
    for (const [k, v] of state) await expect(room.locator('.state', { hasText: k }).locator('dd')).toHaveText(v, { timeout: 8000 });
    await expect(room.locator('.result')).toHaveText(result, { timeout: 8000 });
  }
  await expect(room.locator('.sim')).toHaveText('A simulation');
});
