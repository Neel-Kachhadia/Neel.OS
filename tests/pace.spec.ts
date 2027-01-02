// One speed limit for everybody (lib/pace.ts). The street is played at three scroll speeds and at 30, 60 and 144 pictures a second, the
// rooms after their presses; nobody is ever faster than his limit, no planted foot slides, a stutter is never made up for, and the page's
// own scrolling takes its time and gives way to the visitor. (tests/pace.ts steps the page's clock, so this is the same on every machine.)
import { test, expect, type Page } from '@playwright/test';
import { HURRY_MAX, RIDE, RUN_MAX, STRIDES, WALK_MAX } from '../lib/pace';
import { playStop, SPEEDS, STOPS, takeClock } from './pace';

const CI = process.env.CI ? 3 : 1;
const go = async (page: Page, path = '/?tier=mid') => { await takeClock(page); await page.goto(path); await page.waitForFunction(() => (window as any).__engine?.stages?.length > 0); await page.mouse.move(5, 5); };

for (const id of STOPS) test(`${id}'s street: everybody within his limit, no foot slides, at any scroll speed and any frame rate`, async ({ page }) => {
  test.setTimeout(90000 * CI); await go(page); const top: Record<string, number> = {};
  for (const [name, speed] of Object.entries(SPEEDS)) for (const hz of [30, 60, 144]) {
    const r = await playStop(page, id, speed, hz, hz === 60), at = `${name}, ${hz} Hz`, inv = r.people.find((p) => p.id === 'inv');
    expect(r.people.length, `${at}: people were seen (${r.people.map((p) => p.id)})`).toBeGreaterThanOrEqual(id === 'fleetright' ? 2 : 3); /* (the lodge's quiet street: its porter and the Investigator, who counts once) */ expect(inv?.walked ?? 0, `${at}: the Investigator walked to the door`).toBeGreaterThan(0.5);
    for (const p of r.people) { const hurries = p.id === 'inv'; // (to the door in under three seconds; everybody else walks)
      expect.soft(p.top, `${at}: ${p.id}, heights a second`).toBeLessThanOrEqual((hurries ? HURRY_MAX : WALK_MAX) + 0.01); expect.soft(p.strides, `${at}: ${p.id}, strides a second`).toBeLessThanOrEqual(hurries ? STRIDES.run : 1.45);
      expect.soft(p.slide, `${at}: ${p.id}, a planted foot slid (px)`).toBeLessThanOrEqual(0.5); top[p.id] = Math.max(top[p.id] ?? 0, p.top);
    }
    expect.soft(r.arrival, `${at}: from the platform to the door, seconds`).toBeLessThanOrEqual(3); expect.soft(r.arrival).toBeGreaterThan(1.8);
    expect.soft(r.street, `${at}: the street, screen widths a second`).toBeLessThanOrEqual(0.9);
  }
});

/** Everybody a room draws on its floor, each followed by who he is (the log carries the drawn person himself, so two who pass each other are
 *  never taken for one another), for `secs` after `act`: the fastest tenth of a second of each, and how far he got from where he was. */
const follow = (page: Page, id: string, act: string[], hz: number, secs: number) => page.evaluate(async ({ id, act, hz, secs }) => {
  const w = window as any, C = w.__clock, wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms)); C.take(); await wait(30);
  const buttons = act.map((t) => [...document.querySelectorAll<HTMLButtonElement>(`#${id} button`)].find((b) => b.textContent!.includes(t))!);
  type Who = { x: number; h: number; kind: string; one: unknown; t: number[]; xs: number[] }; const all: Who[] = []; let live = [] as Who[];
  for (let i = 0; i < hz * secs; i++) {
    const b = i % Math.floor(hz * secs / act.length) === 0 ? buttons[Math.floor(i / Math.floor(hz * secs / act.length))] : undefined; if (b) { b.click(); await wait(20); }
    w.__feet = []; C.step(1000 / hz); const now: Who[] = [];
    for (const [room, x, , h, , sit, kind, , one] of w.__feet) { if (room !== id || sit) continue;
      const old = live.filter((q) => !now.includes(q) && q.kind === kind && q.one === one && Math.abs(q.h / h - 1) < 0.15).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
      const me: Who = old && Math.abs(old.x - x) < h * 0.3 ? old : { x, h, kind, one, t: [], xs: [] }; if (me !== old) all.push(me); me.x = x; me.h = h; me.t.push(i / hz); me.xs.push(x); now.push(me); }
    live = now; if (i % 30 === 0) await wait(0);
  }
  C.give(); const win = Math.max(1, Math.round(hz / 10));
  return all.map((q) => ({ kind: q.kind, h: q.h, seen: q.t.length / hz, walked: Math.max(...q.xs.map((x) => Math.abs(x - q.xs[0]))) / q.h, top: Math.max(0, ...q.xs.map((x, i) => (i >= win ? Math.abs(x - q.xs[i - win]) / q.h / (win / hz) : 0))) }));
}, { id, act, hz, secs });

const ROOMS: [id: string, act: string[], limit: number, secs: number][] = [
  ['artc', ['Stall counter A2'], RUN_MAX, 12], ['inferscale', ['Chat first', 'Run the queue'], WALK_MAX, 16], ['fleetright', ['Find the fewest rooms', 'Close a room', 'Inspect the plan'], WALK_MAX, 21], ['kavachpay', ['Send both payments'], 0, 6], // (KavachPay's people stand)
];
for (const [id, act, limit, secs] of ROOMS) test(`${id}'s room: everybody on the floor keeps the limit after a press, at 30, 60 and 144 Hz`, async ({ page }) => {
  test.setTimeout(90000 * CI); await go(page, `/?tier=mid#${id}`); await expect(page.locator(`#${id} [data-stage]`)).toHaveAttribute('data-loaded', 'on', { timeout: 30000 }); await page.waitForTimeout(800);
  let walked = 0;
  for (const hz of [30, 60, 144]) for (const p of await follow(page, id, act, hz, secs)) { walked = Math.max(walked, p.walked); expect.soft(p.top, `${hz} Hz: ${p.kind || 'somebody'} ${p.h.toFixed(0)} px tall, heights a second`).toBeLessThanOrEqual(limit + 0.02); }
  if (limit) expect(walked, 'somebody walked').toBeGreaterThan(0.3);
});

test('the strides belong to the speeds', () => { expect(WALK_MAX).toBeLessThan(HURRY_MAX); expect(HURRY_MAX).toBeLessThan(RUN_MAX); expect(STRIDES.run).toBeLessThanOrEqual(1.6); });

test('the page scrolls itself softly, takes longer for a longer way, the same at every frame rate, and stops for the visitor at once', async ({ page }) => {
  test.setTimeout(60000 * CI); await go(page); await page.locator('.ticket-ride[data-glide]').waitFor({ state: 'attached' });
  const trip = (hz: number, stutter = false) => page.evaluate(async ({ hz, stutter }) => {
    const w = window as any, C = w.__clock; scrollTo({ top: 0, behavior: 'instant' }); await new Promise((ok) => setTimeout(ok, 120)); C.take(); document.querySelector<HTMLElement>('.ticket-ride')!.click();
    const y: number[] = [scrollY]; let n = 0, still = 0; for (; n < hz * 30; n++) { C.step(stutter && n === hz ? 900 : 1000 / hz); y.push(scrollY); still = y[y.length - 1] === y[y.length - 2] ? still + 1 : 0; if (still > hz / 2 && scrollY > 9) break; } C.give(); n -= still; y.length -= still;
    const v = y.slice(1).map((q, i) => (q - y[i]) * hz / innerHeight); return { secs: n / hz, far: y[y.length - 1] / innerHeight, top: Math.max(...v), first: v[1], last: v[v.length - 3], left: document.getElementById('artc')!.getBoundingClientRect().top / innerHeight };
  }, { hz, stutter });
  const a = await trip(30), b = await trip(60), c = await trip(144); for (const t of [a, b, c]) { expect(t.top, 'screens a second').toBeLessThanOrEqual(1.25); expect(t.first, 'a soft start').toBeLessThan(0.2); expect(t.last, 'a soft end').toBeLessThan(0.25); expect(t.secs).toBeGreaterThan(t.far / 1.05); expect(Math.abs(t.left + RIDE)).toBeLessThan(0.02); }
  expect(Math.abs(a.secs - c.secs)).toBeLessThan(0.35); expect(Math.abs(b.secs - c.secs)).toBeLessThan(0.25);
  expect((await trip(60, true)).top, 'after a stutter of 0.9 s: no more than a tenth of a second at once').toBeLessThanOrEqual(1.25 * 60 * 0.1);
  for (const how of ['wheel', 'key', 'touch'] as const) {
    await page.evaluate(async () => { scrollTo({ top: 0, behavior: 'instant' }); await new Promise((ok) => setTimeout(ok, 120)); document.querySelector<HTMLElement>('.ticket-ride')!.click(); });
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(60);
    const moved = await page.evaluate(async (how) => { dispatchEvent(how === 'wheel' ? new WheelEvent('wheel') : how === 'key' ? new KeyboardEvent('keydown', { key: 'a' }) : new Event('touchstart')); const y = scrollY; await new Promise((ok) => setTimeout(ok, 400)); return Math.abs(scrollY - y); }, how); expect(moved, `${how}: the page stands at once`).toBeLessThanOrEqual(1);
  }
});

for (const id of STOPS) test(`${id}: at a normal scroll (a screen a second) the tram stands and its sign has been read before the room begins to open`, async ({ page }) => {
  test.setTimeout(60000 * CI); await go(page);
  const r = await page.evaluate(async ({ id }) => {
    const w = window as any, C = w.__clock, sec = document.getElementById(id)!, H = innerHeight, W = innerWidth, top = () => sec.getBoundingClientRect().top + scrollY, to = (k: number) => scrollTo({ top: top() + k * H, behavior: 'instant' }), wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms)), of = () => [...w.__engine.painted.entries()].find(([k]: [string]) => k.startsWith(id + '|'))?.[1];
    to(-1.3); await wait(60); to(0.1); for (let i = 0; i < 600 && !of()?.ready; i++) await wait(40); to(-1.3); await wait(400); C.take(); await wait(30);
    const words = sec.querySelector('.tc-q')!, st = w.__engine.stages.find((s: any) => s.scene === id), hz = 60; let was: number | null = null, read = 0, stood = false, open = false;
    for (let k = -1.02; k < 1.6 && !open; k += 1 / hz) { to(k); C.step(1000 / hz); const q = words.getBoundingClientRect(), v = was === null ? 9 : Math.abs(q.left - was) * hz / W; was = q.left; open = (st.iris ?? 0) > 0.02; if (open) break; stood = Math.abs(st.tram.x) < 0.01; if (v < 0.25 && q.left >= 0 && q.right <= W && q.top >= 0 && q.bottom <= H) read += 1 / hz; }
    C.give(); return { read, stood, open, came: st.came, words: words.textContent };
  }, { id });
  expect(r.open, 'the room does open').toBe(true); expect(r.stood, 'the tram stands by then').toBe(true); expect(r.read, `"${r.words}": seconds it could be read`).toBeGreaterThan(0.7);
});
