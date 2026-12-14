import { test, expect } from '@playwright/test';
import evidence from '../content/evidence.json';
import { plain } from '../content/index';

test('every figure on the page is verbatim from its evidence quote', async ({ page }) => {
  await page.goto('/');
  const figs = await page.locator('[data-fig]').evaluateAll((ns) => ns.map((n) => [(n as HTMLElement).dataset.fig!, n.textContent!.trim()]));
  expect(figs.length).toBeGreaterThan(10);
  for (const [id, text] of figs) {
    const f = evidence.figures.find((x) => x.id === id);
    expect(f, id).toBeTruthy(); expect(plain(f!.quote), id).toContain(text);
  }
});

test('no markdown reaches the page: README lines are shown as read', async ({ page }) => {
  await page.goto('/');
  const text = await page.locator('body').evaluate((b) => [...b.querySelectorAll('.srcline, .case-closed, main')].map((n) => n.textContent).join('\n'));
  expect(text).toContain('196.9 ms');
  expect(text).not.toMatch(/\*\*|`|\]\(|__\w/);
});

test('ARTC room: toggles drive the live region; objects reveal on their own; Reveal all stays in sync; sources open the pinned line', async ({ page }) => {
  await page.goto('/#artc');
  const live = page.locator('#artc [role=status]');
  await expect(live).toContainText('copied down the tube to another counter');
  await page.getByRole('button', { name: 'Turn copies off' }).click();
  await expect(live).toContainText('Every slip sent to A2 waits in the pile');
  await page.getByRole('button', { name: 'Recover A2' }).click();
  await expect(live).toContainText('All three counters healthy');
  await page.getByRole('button', { name: 'Stall A2' }).click();
  // each object is its own target; focusing A2 reveals A2's tag, not A3's
  await page.locator('[data-object=a2]').focus();
  await expect(page.locator('#artc .tag[data-for=a2]')).toHaveClass(/\bon\b/, { timeout: 5000 });
  await expect(page.locator('#artc .tag[data-for=a3]').first()).not.toHaveClass(/\bon\b/);
  // Reveal all presses every object; unpinning one releases Reveal all
  // the state is read separately from the buttons, which name their action
  await expect(page.locator('#artc .states')).toHaveText('A2: stalledBackup copies: off');
  const all = page.locator('#artc .controls .plate').last();
  await expect(all).toHaveText('Reveal all');
  await all.click();
  for (const id of ['a1', 'a2', 'a3', 'desk']) await expect(page.locator(`[data-object=${id}]`)).toHaveAttribute('aria-pressed', 'true');
  await expect(all).toHaveText('Cover all');
  await page.locator('[data-object=a1]').dispatchEvent('click');
  await expect(all).toHaveText('Reveal all');
  await expect(page.locator('[data-object=a2]')).toHaveAttribute('aria-pressed', 'true');
  for (const id of ['a1']) await page.locator(`[data-object=${id}]`).dispatchEvent('click');
  await expect(all).toHaveText('Cover all');
  await expect(page.locator('#artc .verdict')).toContainText('Case closed');
  await expect(page.locator('#artc .caseno')).toHaveText('Case No. 1');
  const src = page.locator('#artc .card a').first();
  await expect(src).toHaveAttribute('target', '_blank');
  await expect(src).toHaveAttribute('href', /ARTC\/blob\/[0-9a-f]{40}\/README\.md\?plain=1#L7$/);
});

test('InferScale room: the policy toggle drives the live region and the tags; Reveal all; the README line under the lamp', async ({ page }) => {
  await page.goto('/#inferscale');
  const room = page.locator('#inferscale'), live = room.locator('[role=status]');
  await expect(room.locator('.caseno')).toHaveText('Case No. 2');
  await expect(live).toContainText('In order.');
  await expect(room.locator('.tag[data-active=true] [data-fig="is.ttft"]')).toHaveText('471 ms');
  await room.getByRole('button', { name: /^Chat first/ }).click();
  await expect(live).toContainText('Chat first.');
  await expect(room.locator('.tag[data-active=true] [data-fig="is.ttft"]')).toHaveText('442 ms');
  await room.getByRole('button', { name: 'Reveal all' }).click();
  for (const id of ['press', 'rack', 'tray', 'board']) await expect(page.locator(`[data-object=${id}]`)).toHaveAttribute('aria-pressed', 'true');
  await expect(room.locator('.tag[data-for=board]')).toHaveClass(/\bon\b/, { timeout: 5000 });
  await expect(room.locator('.card')).toHaveCount(4);
  await expect(room.locator('.verdict')).toContainText('Serving in order stays the default');
});

test('FleetRight room: the crowd, a closed floor and a wrong plan drive the live region and the inspector\'s stamp', async ({ page }) => {
  await page.goto('/#fleetright');
  const room = page.locator('#fleetright'), live = room.locator('[role=status]');
  await expect(room.locator('.caseno')).toHaveText('Case No. 3');
  await expect(room.locator('.tag[data-active=true]', { hasText: 'Plan passed' })).toHaveCount(1);
  // (the case file's own plates: the scene's control card has the same stamp, and a slider named 'Crowd in the street')
  const bad = room.locator('.plate.once', { hasText: 'Hand the inspector a wrong plan' });
  await bad.click();
  await expect(live).toContainText('The inspector was handed a wrong plan');
  await expect(bad).toHaveAttribute('aria-disabled', 'true'); // fires once, stamped until the verdict clears
  await expect(room.locator('.tag[data-active=true]', { hasText: 'Plan refused' })).toHaveCount(1);
  await expect(live).toContainText('The plan holds', { timeout: 8000 });
  await expect(bad).toHaveAttribute('aria-disabled', 'false');
  // the live line describes the change that was made
  await room.getByRole('button', { name: 'Close floor 3' }).click();
  await expect(live).toContainText('Floor 3 is closed');
  await expect(room.locator('.states')).toHaveText('Floor 3: closed');
  await room.getByRole('button', { name: 'Reopen floor 3' }).click();
  await expect(live).toContainText('Floor 3 is open again');
  await room.getByRole('slider', { name: 'Crowd', exact: true }).fill('90');
  await expect(live).toContainText('The crowd grew');
  await room.getByRole('slider', { name: 'Crowd', exact: true }).fill('20');
  await expect(live).toContainText('The crowd thinned');
  await expect(room.getByRole('slider', { name: 'Crowd', exact: true })).toHaveAttribute('aria-valuetext', '20% of the street');
  await room.getByRole('button', { name: 'Reveal all' }).click();
  for (const id of ['lodge', 'reception', 'booth', 'tariff']) await expect(page.locator(`[data-object=${id}]`)).toHaveAttribute('aria-pressed', 'true');
  // one measured figure; every other card says simulated
  await expect(room.locator('.card .cls', { hasText: /^Measured/ })).toHaveCount(1);
  await expect(room.locator('.card .cls', { hasText: /^Simulated/ })).toHaveCount(3);
});

test('KavachPay room: a burst against the wall, the same burst checked-then-paid, a revocation; team credits; no measured card', async ({ page }) => {
  await page.goto('/#kavachpay');
  const room = page.locator('#kavachpay'), live = room.locator('[role=status]');
  await expect(room.locator('.caseno')).toHaveText('Case No. 4');
  await expect(live).toContainText('Reserve first');
  const burst = room.getByRole('button', { name: 'Send a burst' });
  await burst.click();
  await expect(burst).toHaveAttribute('aria-disabled', 'true');
  await expect(live).toContainText('refused at the limit');
  await expect(live).toContainText('Nothing past the limit was paid');
  await room.getByRole('button', { name: 'Check, then pay' }).click();
  await expect(burst).toHaveAttribute('aria-disabled', 'false', { timeout: 12000 }); // the limit rolls over first
  await burst.click();
  await expect(live).toContainText('the dial passed the limit');
  await room.getByRole('button', { name: 'Reserve first (KavachPay)' }).click();
  await room.getByRole('button', { name: 'Revoke the mandate' }).click();
  await expect(live).toContainText('The mandate is revoked');
  await expect(room.locator('.states')).toHaveText('Mandate: revoked');
  await room.getByRole('button', { name: 'Restore the mandate' }).click();
  await expect(live).toContainText('signed again');
  await room.getByRole('button', { name: 'Reveal all' }).click();
  for (const id of ['vault', 'cage', 'seal', 'mandate']) await expect(page.locator(`[data-object=${id}]`)).toHaveAttribute('aria-pressed', 'true');
  // a team project names everyone; no figure is presented as measured
  for (const name of ['Neel Kachhadia', 'Arnav Bhandari', 'NASHG80', 'Kalp Rambhia']) await expect(room.locator('.credits dt', { hasText: name })).toBeVisible();
  await expect(room.locator('.card .cls', { hasText: /measured/i })).toHaveCount(0);
  await expect(room.locator('.sim')).not.toContainText('Real results');
});

test('BharatTerminal room: a cut feed leaves the board blank, a guess is always stamped, a refused fetch blanks the option rows; no measured card', async ({ page }) => {
  await page.goto('/#bharatterminal');
  const room = page.locator('#bharatterminal'), live = room.locator('[role=status]');
  await expect(room.locator('.caseno')).toHaveText('Case No. 5');
  await expect(live).toContainText('The feed is live');
  await expect(room.locator('.sim')).toContainText('Every price is invented');
  await room.getByRole('button', { name: 'Cut the feed' }).click();
  await expect(room.locator('.states')).toContainText('Feed: cut');
  // the last tick runs out (its time on screen, sped up), then the row is left blank
  await expect(live).toContainText('the top row is blank', { timeout: 12000 });
  await expect(live).toContainText('Nothing is guessed');
  await room.getByRole('button', { name: 'Guess a price' }).click();
  await expect(live).toContainText('stamped GUESSED');
  await room.getByRole('button', { name: /Leave it blank/ }).click();
  await room.getByRole('button', { name: 'Restore the feed' }).click();
  await expect(live).toContainText('The feed is back');
  const limit = room.getByRole('button', { name: 'Exchange rate-limits' });
  await limit.click();
  await expect(limit).toHaveAttribute('aria-disabled', 'true');
  await expect(live).toContainText('refusing option-chain requests');
  await expect(room.locator('.states')).toContainText('Option chain: refused');
  await expect(limit).toHaveAttribute('aria-disabled', 'false', { timeout: 12000 });
  await room.getByRole('button', { name: 'Reveal all' }).click();
  for (const id of ['quotes', 'ticker', 'wallclock', 'almirah']) await expect(page.locator(`[data-object=${id}]`)).toHaveAttribute('aria-pressed', 'true');
  await expect(room).toContainText('Solo project');
  // design statements only: no card is classed as a measurement
  await expect(room.locator('.card .cls', { hasText: /^\s*measured/i })).toHaveCount(0);
  await expect(room.locator('.sim')).not.toContainText('Real results');
});

test('NeuroFin room: sorted by kind fills the tins and pays each bill from its tin; one drawer leaves them empty; a handed-in bill and payday; no measured card', async ({ page }) => {
  await page.goto('/#neurofin');
  const room = page.locator('#neurofin'), live = room.locator('[role=status]');
  await expect(room.locator('.caseno')).toHaveText('Case No. 6');
  await expect(room.locator('.sim')).toContainText('Every rupee and bill is invented');
  await expect(live).toContainText(/kind|split|tin|festival|savings/);
  await room.getByRole('button', { name: 'Payday' }).click();
  await expect(live).toContainText('Payday. The salary is written in, then split three ways');
  await expect(room.locator('.states')).toContainText(/Day: [12] of 30/);
  await room.getByRole('button', { name: 'Festival gifts' }).click();
  await room.getByRole('button', { name: 'One drawer' }).click();
  await expect(room.getByRole('button', { name: 'One drawer' })).toHaveAttribute('aria-pressed', 'true');
  await expect(live).toContainText(/One drawer|drawer/);
  await room.getByRole('button', { name: 'Payday' }).click();
  await expect(live).toContainText('The salary goes into the one drawer');
  await room.getByRole('button', { name: 'Reveal all' }).click();
  for (const id of ['ledger', 'register', 'tins', 'edition']) await expect(page.locator(`[data-object=${id}]`)).toHaveAttribute('aria-pressed', 'true');
  await expect(room).toContainText('Solo project');
  await expect(room.locator('.how a', { hasText: 'Watch it run' })).toHaveAttribute('href', 'https://youtu.be/e44duKUrC7k');
  // features as the README lists them: no card is classed as a measurement
  await expect(room.locator('.card .cls', { hasText: /^\s*measured/i })).toHaveCount(0);
  await expect(room.locator('.sim')).not.toContainText('Real results');
});

test('BharatTerminal board: figures change by hand (wiped, then chalked), never swapped at once; the back office\'s slips stand on their floors', async ({ page }) => {
  test.setTimeout(90000);
  await page.goto('/?tier=mid#bharatterminal');
  await page.waitForFunction(() => !!(window as any).__btBoard, null, { timeout: 30000 });
  // watch the board for a few seconds, every frame
  const r = await page.evaluate(() => new Promise<{ swaps: string[]; chalked: number; maxHands: number }>((ok) => {
    const B = (window as any).__btBoard; let prev = B.tiles.map((t: any) => t.shown), chalked = 0, maxHands = 0; const swaps: string[] = []; const t0 = performance.now();
    const f = () => { const now = B.tiles.map((t: any) => t.shown);
      now.forEach((s: string | null, i: number) => { if (prev[i] !== null && s !== null && s !== prev[i]) swaps.push(`${i}: ${prev[i]} -> ${s}`); if (prev[i] === null && s !== null) chalked++; });
      maxHands = Math.max(maxHands, B.tiles.filter((t: any) => t.job && t.job.kind !== 'fade').length); prev = now;
      if (performance.now() - t0 < 14000) requestAnimationFrame(f); else ok({ swaps, chalked, maxHands }); };
    requestAnimationFrame(f); }));
  expect(r.swaps, 'no figure swapped in an instant').toEqual([]);
  expect(r.chalked, 'figures were chalked up by hand').toBeGreaterThan(0);
  expect(r.maxHands).toBeLessThanOrEqual(2);
  const room = page.locator('#bharatterminal'); await room.locator('.controls .plate').last().click(); // Reveal all
  await page.waitForFunction(() => ((window as any).__btSlips ?? []).length > 6, null, { timeout: 10000 });
  const slips: number[][] = await page.evaluate(() => (window as any).__btSlips);
  for (const [foot, floor] of slips) expect(Math.abs(foot - floor), 'a slip standing on its pigeonhole\'s floor').toBeLessThanOrEqual(2);
});
