import { test, expect } from '@playwright/test';
import { artc } from '../content/artc';
import { bharatterminal } from '../content/bharatterminal';
import { fleetright } from '../content/fleetright';
import { kavachpay } from '../content/kavachpay';
import { inferscale } from '../content/inferscale';
import { neurofin } from '../content/neurofin';

// J01 (jury 2026-12-16): a first-time visitor finds each room's first action. In a room with people (lib/cast) one of them is
// offered first (data-lead): standing in clear space (nothing over the middle of his button), the crowd's keyboard stop, described by
// the room's one-line screen-reader instruction; he wears the warmer rim and gestures toward the viewer. Pressed, the offer is over.
// The rooms without people say where their first control is, and it is there.

const cast = { artc, bharatterminal, fleetright, kavachpay } as const;
for (const [id, c] of Object.entries(cast)) {
  test(`J01: ${id} offers its first person, in clear space, described for screen readers`, async ({ page }) => {
    test.setTimeout(90000);
    await page.goto(`/${id}`);
    await page.mouse.move(4, 300); await page.mouse.wheel(0, 1); // (the first interaction starts the scene's GL)
    const lead = page.locator(`#${id} .cast-who[data-lead]`);
    await expect(lead).toHaveCount(1, { timeout: 30000 });
    await expect(lead).toHaveAttribute('tabindex', '0');
    await expect(lead).toHaveAccessibleDescription(c.cast.hint!);
    await expect.poll(async () => (await lead.boundingBox())?.y ?? -1, { timeout: 15000 }).toBeGreaterThan(0);
    // in clear space: his own button is on top at its middle, and it is inside the window
    const clear = await lead.evaluate((e) => { const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height * 0.5;
      return { top: document.elementFromPoint(x, y) === e, inside: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight }; });
    expect(clear, 'nothing over him, and he is on screen').toEqual({ top: true, inside: true });
    // pressed (by keyboard), the room's first action starts and the offer is over
    await lead.focus(); await page.keyboard.press('Enter');
    await expect(page.locator(`#${id} .cast-who[data-lead]`)).toHaveCount(0, { timeout: 5000 });
  });
}

test('J01: the rooms without people name their first control, and it is there', async ({ page }) => {
  for (const [id, c, name] of [['inferscale', inferscale, 'Queue order'], ['neurofin', neurofin, neurofin.controls.hand]] as const) {
    await page.goto(`/${id}`);
    await expect(page.locator(`#${id} [data-hint]`)).toHaveText(c.hint!);
    await expect(page.locator(`#${id}`).getByRole('group', { name })).toHaveCount(1);
  }
});
