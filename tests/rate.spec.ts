// The frame-rate rules (lib/tier Governor; CLAUDE.md), on a made-up display clock: what each level draws at 144, 60, 30 and 20 fps,
// when it steps down, when it doesn't, and its one step back up. Then the page itself on the same clock: things move at one speed.
import { test, expect } from '@playwright/test';
import { Governor, GOOD, type Rung } from '../lib/tier';
import { spring, step } from '../lib/spring';

/** A device: a display of `hz`, and `cost` ms to draw one frame on each rung. Runs `s` seconds; drawn frames per second and the steps. */
class Device {
  t = 0; steps: string[] = []; g: Governor;
  constructor(public hz: number, public cost: (r: Rung) => number, start: Rung = 'high', manual = false) { this.g = new Governor((a, b) => this.steps.push(`${a} -> ${b}`)); this.g.set(start, manual); }
  run(s: number, busy: (t: number) => boolean = () => false, stall: (t: number) => number = () => 0) {
    const end = this.t + s * 1000, v = 1000 / this.hz, at: number[] = [];
    while (this.t < end) { const drawn = this.g.tick(this.t, busy(this.t)); if (drawn) at.push(this.t);
      // the next display frame after the work is done
      const work = drawn ? this.cost(this.g.rung) + stall(this.t) : 0; this.t += Math.max(1, Math.ceil(work / v - 1e-6)) * v; }
    const gaps = at.slice(1).map((x, i) => x - at[i]); return { fps: at.length / s, gaps };
  }
}
/** A device that manages `fps` whatever it draws. */
const steady = (fps: number, start: Rung = 'high', manual = false) => new Device(fps, () => 0, start, manual);

test('144 fps: Full motion draws every frame the display shows; Calmer is capped at 60', () => {
  const d = steady(144); expect(d.run(20).fps).toBeCloseTo(144, 0); expect(d.steps).toEqual([]);
  const m = steady(144, 'mid60'); expect(m.run(20).fps).toBeGreaterThan(59); expect(m.run(20).fps).toBeLessThan(61); expect(m.steps).toEqual([]);
});
test('60 fps: Full motion and Calmer both hold 60 and stay', () => {
  for (const r of ['high', 'mid60'] as Rung[]) { const d = steady(60, r); expect(d.run(30).fps).toBeCloseTo(60, 0); expect(d.steps).toEqual([]); }
});
test('30 fps: Full motion steps to Calmer, Calmer locks to 30 and stays there: never Still', () => {
  const d = steady(30); d.run(20); expect(d.steps).toEqual(['high -> mid60', 'mid60 -> mid30']);
  const r = d.run(40); expect(r.fps).toBeCloseTo(30, 0); expect(d.steps).toHaveLength(2);
  const m = steady(30, 'mid60'); m.run(50); expect(m.steps).toEqual(['mid60 -> mid30']);
});
test('20 fps: down to Still pictures, the last resort', () => {
  const d = steady(20); d.run(40); expect(d.steps).toEqual(['high -> mid60', 'mid60 -> mid30', 'mid30 -> lite']);
});
test('the lock is even: every drawn frame the same whole number of display frames apart (60, 90, 120, 144 Hz)', () => {
  for (const hz of [60, 90, 120, 144]) { const d = new Device(hz, (r) => (r === 'mid60' ? 19 : 8), 'mid60'); d.run(12); expect(d.steps, `${hz} Hz`).toEqual(['mid60 -> mid30']);
    const { gaps, fps } = d.run(10); expect(Math.max(...gaps) - Math.min(...gaps), `${hz} Hz: even`).toBeLessThan(0.01); expect(fps).toBeGreaterThan(27.5); expect(fps).toBeLessThan(31); }
});
test('55 is the line: 58 fps keeps Full motion, 50 does not; 28 keeps the lock, 25 does not', () => {
  const a = steady(58); a.run(20); expect(a.steps).toEqual([]);
  const b = steady(50); b.run(8); expect(b.steps).toEqual(['high -> mid60']);
  const c = steady(28, 'mid30'); c.run(20); expect(c.steps).toEqual([]);
  const e = steady(25, 'mid30'); e.run(8); expect(e.steps).toEqual(['mid30 -> lite']);
});
test('loading, entering a room, a hidden page and single hitches never step down', () => {
  // slow for ten seconds, all of it loading
  const d = new Device(60, () => 0); d.run(10, () => true, () => 60); d.run(5); expect(d.steps).toEqual([]);
  // stalls of 0.3-2 s every few seconds (a decode, a tab switched away), not marked as loading
  const g = new Device(60, () => 0); g.run(60, undefined, (t) => (Math.floor(t / 1000) % 4 === 0 && t % 1000 < 17 ? 300 + (t % 7) * 200 : 0)); expect(g.steps).toEqual([]);
  // a 60 ms hitch every second
  const h = new Device(60, () => 0); h.run(60, undefined, (t) => (t % 1000 < 17 ? 60 : 0)); expect(h.steps).toEqual([]);
  // two bad seconds, then good ones
  const s = new Device(60, () => 0); s.run(3); s.run(2, undefined, () => 30); s.run(20); expect(s.steps).toEqual([]);
});
test('a page so slow that every frame is a stall still steps down', () => { const d = steady(4); d.run(120); expect(d.steps.at(-1)).toBe('mid30 -> lite'); });
test('one step back up after a long steady spell, once: no flip-flop', () => {
  // a device that can't hold Full motion but holds Calmer
  const d = new Device(60, (r) => (r === 'high' ? 25 : 5)); d.run(GOOD + 10); expect(d.steps).toEqual(['high -> mid60', 'mid60 -> high']);
  d.run(600); expect(d.steps).toEqual(['high -> mid60', 'mid60 -> high', 'high -> mid60']);
  // slowed by something else for a while, then free again: it climbs back and stays
  let slow = true; const e = new Device(60, () => (slow ? 25 : 5)); e.run(6); slow = false; e.run(600); expect(e.steps).toEqual(['high -> mid60', 'mid60 -> high']);
});
test("the visitor's own choice always wins: never stepped down or up; Calmer only locks its rate", () => {
  const d = steady(20, 'high', true); d.run(120); expect(d.steps).toEqual([]);
  const m = steady(20, 'mid60', true); m.run(40); expect(m.steps).toEqual(['mid60 -> mid30']); expect(m.g.rung).toBe('mid30');
});
test('springs move at one speed at 30, 60 and 144 fps', () => {
  const at = (fps: number) => { const s = spring(0, 40, 1); s.target = 1; for (let i = 0; i < fps * 0.3; i++) step(s, 1 / fps); return s.x; };
  for (const f of [30, 144]) expect(Math.abs(at(f) - at(60))).toBeLessThan(0.02);
});

// ---- the page on a made-up clock: requestAnimationFrame hands out frames 1000/fps ms apart, however fast the machine really is ----
type E = Window & { __engine: { tier: string; gov: { rung: string }; steps: { from: string; to: string }[]; scrollV: { x: number }; stages: { scene: string; loaded: boolean; cam: { dolly: { x: number; target: number } } }[]; calmAt: number }; __fps: number; __n: number };
async function clock(page: import('@playwright/test').Page, fps: number) {
  await page.addInitScript((fps) => {
    const w = window as unknown as E; w.__fps = fps; w.__n = 0; let now = 0, q: [number, FrameRequestCallback][] = [], id = 0;
    const real = performance.now.bind(performance), chan = new MessageChannel(); performance.now = () => Math.max(now, 1); void real;
    const run = () => { now += 1000 / w.__fps; w.__n++; const f = q; q = []; for (const [, cb] of f) cb(now); };
    chan.port1.onmessage = run; const kick = () => setTimeout(() => chan.port2.postMessage(0), 0);
    window.requestAnimationFrame = (cb) => { q.push([++id, cb]); if (q.length === 1) kick(); return id; }; window.cancelAnimationFrame = (n) => { q = q.filter(([i]) => i !== n); };
    // (its WebGL says it is a real GPU, so Auto keeps the level its means give it)
    Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 16 }); Object.defineProperty(navigator, 'deviceMemory', { get: () => 8 });
    const par = WebGL2RenderingContext.prototype.getParameter; WebGL2RenderingContext.prototype.getParameter = function (this: WebGL2RenderingContext, n: number) { return n === 0x9246 ? 'ANGLE (Test GPU)' : par.call(this, n); };
  }, fps);
}
for (const [fps, desktop, phone] of [[144, 'high', 'mid60'], [60, 'high', 'mid60'], [30, 'mid30', 'mid30'], [20, 'lite', 'lite']] as const) test(`the page at ${fps} fps settles on ${desktop} (a phone on ${phone})`, async ({ page }, info) => {
  test.setTimeout(150000);
  if (info.project.name !== 'mobile-390') await page.setViewportSize({ width: 640, height: 400 }); // (small: thousands of frames on software GL)
  await clock(page, fps); await page.goto('/?film=0'); await page.waitForFunction(() => document.documentElement.dataset.tier); await page.evaluate(() => scrollTo(0, 40));
  await page.waitForFunction(() => (window as unknown as E).__engine.stages[0].loaded && document.querySelector('[data-stage=intro][data-gl=on]'), null, { timeout: 30000 });
  // (the drawing itself left out: only the clock and the rules are looked at here, and software GL would take minutes over them)
  await page.evaluate(() => { const e = (window as unknown as { __engine: { draw: () => void; painters: Map<string, unknown> } }).__engine; e.draw = () => {}; e.painters.clear(); });
  const want = info.project.name === 'mobile-390' ? phone : desktop, rung = () => page.evaluate(() => (window as unknown as E).__engine.gov.rung);
  await expect.poll(rung, { timeout: 60000 }).toBe(want);
  if (want === 'lite') return; // (still pictures cost nothing: this clock is soon past the minute that earns the one step back up)
  // and stays there: ten seconds more of the page's own time
  await page.waitForFunction(([n0, n]) => (window as unknown as E).__n > n0 + n, [await page.evaluate(() => (window as unknown as E).__n), fps * 10] as const, { timeout: 60000, polling: 200 });
  expect(await rung()).toBe(want);
});
