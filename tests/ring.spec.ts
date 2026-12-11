import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createRing, project, type RingGeo } from '../lib/ring';
import { STRIDE } from '../lib/sprites';

// BharatTerminal's trading ring: the crowd under the board, drawn live by the site's sprites over the painting.
const manifest = JSON.parse(readFileSync('public/scenes/bharatterminal/manifest.json', 'utf8'));
const variants = ['desktop', 'phone'] as const;
const geoOf = (v: (typeof variants)[number]) => manifest.variants[v].anchors.ring as RingGeo;
const brokersOf = (v: (typeof variants)[number]) => manifest.variants[v].anchors.brokers as number;

for (const v of variants) {
  test(`${v}: the ring is crowded, everyone in it badged, dressed for the floor`, () => {
    const r = createRing(geoOf(v), { brokers: brokersOf(v) }), count = (role: string) => r.people.filter((p) => p.role === role).length;
    expect(count('jobber')).toBe(3); expect(count('broker')).toBe(brokersOf(v)); expect(count('cloth')).toBe(2); expect(count('clerk')).toBe(2);
    expect(count('kerb')).toBeGreaterThanOrEqual(2); expect(count('kerb')).toBeLessThanOrEqual(3);
    for (const p of r.people) if (p.role !== 'kerb') expect(p.dress.badge, `${p.role} ${p.id} has no exchange badge`).toBeTruthy();
    const hats = r.people.map((p) => p.dress.hat); expect(hats.filter((h) => h === 'gandhi').length).toBeGreaterThan(r.people.length / 3); expect(hats).toContain('parsi');
    expect(r.people.some((p) => p.dress.dhoti)).toBe(true);
    // the clerks at the edge write in red books; the hidden pair's hands are under a cloth
    for (const p of r.people.filter((p) => p.role === 'clerk')) expect(p.dress.pad).toBeTruthy();
    expect(r.people.filter((p) => p.role === 'cloth' && p.dress.veil).length).toBe(1); expect(r.people.filter((p) => p.dress.veil).length, 'only the hidden pair').toBe(1);
  });

  test(`${v}: brokers signal with palm and fingers, shout while their arm is up, lean in, and deals are scribbled`, () => {
    const r = createRing(geoOf(v), { brokers: brokersOf(v) }); let raised = 0, shouting = 0, inP = 0, outP = 0, scribbled = 0; const bad: string[] = [];
    for (let f = 0; f < 60 * 60; f++) { r.step(1 / 60); if (f % 30) continue;
      for (const p of r.people.filter((p) => p.role === 'broker')) { const w = r.who(p, r.t);
        if ((w.raise ?? 0) > 0.6) { raised++; if ((w.mouth ?? 0) > 0) shouting++; if (w.palm === 'in') inP++; else outP++; if (!(w.fingers! >= 1 && w.fingers! <= 4)) bad.push(`fingers ${w.fingers}`); }
        if (w.scribble) scribbled++; if (!p.walking && !(p.lean > 0)) bad.push(`broker ${p.id} stands without leaning in`); } }
    expect(bad.slice(0, 5)).toEqual([]); expect(raised).toBeGreaterThan(50); expect(shouting / raised).toBeGreaterThan(0.8); expect(inP).toBeGreaterThan(10); expect(outP).toBeGreaterThan(10); expect(scribbled).toBeGreaterThan(5);
  });

  test(`${v}: no two neighbours alike: poses, heights and timing vary per broker from the seed, and neighbours never move in sync`, () => {
    const r = createRing(geoOf(v), { brokers: brokersOf(v) }), B = r.people.filter((p) => p.role === 'broker');
    // every way of working the dealer is in the crowd: arm high, half up, pointing, a hand on a shoulder, writing, talking
    expect(new Set(B.map((p) => p.st)).size).toBe(6);
    const hs = B.map((p) => p.hs); expect(Math.max(...hs) - Math.min(...hs)).toBeGreaterThan(0.05); expect(Math.max(...hs)).toBeLessThanOrEqual(1.02);
    expect(new Set(B.map((p) => p.tempo.toFixed(3))).size).toBe(B.length);
    // seeded: the same crowd every time
    const r2 = createRing(geoOf(v), { brokers: brokersOf(v) }); expect(r2.people.map((p) => [p.st, p.hs, p.tempo])).toEqual(r.people.map((p) => [p.st, p.hs, p.tempo]));
    // traces of each arm over a minute; standing neighbours (within 0.8 m) never move together
    const tr = new Map<number, number[]>(), near = new Map<string, number>(), N = 60 * 60;
    for (let f = 0; f < N; f++) { r.step(1 / 60); if (f % 6) continue;
      for (const p of B) tr.set(p.id, [...(tr.get(p.id) ?? []), p.goal]);
      for (const a of B) for (const b of B) if (a.id < b.id && !a.walking && !b.walking && Math.hypot(a.x - b.x, a.z - b.z) < 0.8) { const k = `${a.id}-${b.id}`; near.set(k, (near.get(k) ?? 0) + 1); } }
    const corr = (x: number[], y: number[]) => { const n = x.length, mx = x.reduce((s, v) => s + v, 0) / n, my = y.reduce((s, v) => s + v, 0) / n; let sxy = 0, sxx = 0, syy = 0;
      for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; } return sxx && syy ? sxy / Math.sqrt(sxx * syy) : 0; };
    let pairs = 0; const sync: string[] = [];
    for (const [k, n] of near) { if (n < 100) continue; pairs++; const [a, b] = k.split('-').map(Number), c = corr(tr.get(a)!, tr.get(b)!); if (c > 0.6) sync.push(`${k}: ${c.toFixed(2)}`); }
    expect(pairs).toBeGreaterThan(5); expect(sync).toEqual([]);
  });

  test(`${v}: gestures ease, clusters form and break, and walkers' feet never slide`, () => {
    const r = createRing(geoOf(v), { brokers: brokersOf(v) }), at = (p: { jobber: number; walking: boolean }) => (p.walking ? -1 : p.jobber);
    const before = r.people.filter((p) => p.role === 'broker').map(at); let maxDr = 0, walkers = 0; const bad: string[] = [];
    for (let f = 0; f < 60 * 45; f++) { const prev = r.people.map((p) => ({ x: p.x, z: p.z, w: p.walked, r: p.raise, walking: p.walking })); r.step(1 / 60);
      r.people.forEach((p, i) => { const a = prev[i], d = Math.hypot(p.x - a.x, p.z - a.z); maxDr = Math.max(maxDr, Math.abs(p.raise - a.r));
        if (a.walking && p.walking) { walkers++; if (Math.abs((p.walked - a.w) - d) > 1e-6) bad.push(`${p.role} ${p.id} slides`); }
        else if (!a.walking && !p.walking && d > 1e-9) bad.push(`${p.role} ${p.id} drifts while standing`); }); }
    expect(bad.slice(0, 5)).toEqual([]); expect(maxDr, 'an arm jumps').toBeLessThan(0.12); expect(walkers).toBeGreaterThan(100);
    const after = r.people.filter((p) => p.role === 'broker').map(at), moved = after.filter((a, i) => a !== before[i]).length;
    expect(moved, 'brokers moved between dealers').toBeGreaterThan(brokersOf(v) / 4);
    // the legs are driven by the distance walked: the phase advances one cycle per stride
    const p = r.people.find((p) => p.walking); if (p) expect(r.who(p, r.t).phase).toBeCloseTo(p.walked / (STRIDE * geoOf(v).hm), 9);
  });

  test(`${v}: no raised hand ever reaches the PRICES INVENTED plate`, () => {
    const g = geoOf(v), plate = manifest.variants[v].anchors.invented as number[][], r = createRing(g, { brokers: brokersOf(v) });
    const bottom = Math.max(...plate.map((q) => q[1])), x0 = Math.min(...plate.map((q) => q[0])) - 20, x1 = Math.max(...plate.map((q) => q[0])) + 20;
    // (a raised hand reaches at most 1.2 figure heights; anyone standing within 20 px of the plate's sides counts)
    let top = Infinity; for (let f = 0; f < 60 * 60; f++) { r.step(1 / 60); if (f % 15) continue;
      for (const p of r.people) { const [hx, hy] = project(g.cam, p.x, g.hm * 1.2, p.z); if (hx > x0 && hx < x1) top = Math.min(top, hy); } }
    expect(top, 'the highest a raised hand reaches, against the plate\'s bottom edge').toBeGreaterThan(bottom);
  });
}

test('in the room: the crowd moves, and under reduced motion stands still as one tableau', async ({ page }, info) => {
  const go = async () => { await page.goto('/bharatterminal?tier=mid'); await expect.poll(() => page.evaluate(() => !!(window as any).__ring), { timeout: 20000 }).toBe(true); };
  const snap = () => page.evaluate(() => (window as any).__ring.people.map((p: any) => [p.x, p.z, p.raise]).flat() as number[]);
  await go(); const a = await snap(); await page.waitForTimeout(1500); const b = await snap();
  expect(a.some((x, i) => Math.abs(x - b[i]) > 1e-3), 'the crowd is alive').toBe(true);
  await page.emulateMedia({ reducedMotion: 'reduce' }); await go(); const c = await snap(); await page.waitForTimeout(1500); const d = await snap();
  expect(d, 'reduced motion: a still tableau').toEqual(c);
  // the PRICES INVENTED plate is in the painting, on screen, and the alt text says so
  const plate = await page.evaluate(() => { const s = (window as any).__engine.stages.find((x: any) => x.scene === 'bharatterminal');
    const q = (s.vr.anchors.invented as number[][]).map((p) => s.map.p(p)), r = s.el.getBoundingClientRect(); return { y0: Math.min(...q.map((p: number[]) => p[1])) + r.top, y1: Math.max(...q.map((p: number[]) => p[1])) + r.top, x0: Math.min(...q.map((p: number[]) => p[0])) + r.left, x1: Math.max(...q.map((p: number[]) => p[0])) + r.left, vw: innerWidth, vh: innerHeight }; });
  expect(plate.y0).toBeGreaterThan(0); expect(plate.x0).toBeGreaterThanOrEqual(0); expect(plate.x1).toBeLessThanOrEqual(plate.vw);
  if (info.project.name !== 'mobile-390') expect(plate.y1).toBeLessThan(plate.vh);
  expect(await page.locator('#bharatterminal img[alt]').evaluateAll((els) => els.some((e) => /invented and not market data/i.test(e.getAttribute('alt') ?? '')))).toBe(true);
});
