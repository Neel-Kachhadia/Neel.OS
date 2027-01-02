import { test, expect, type Page } from '@playwright/test';
import { slideOf } from '../lib/street';
// CI runs without a GPU (software GL, 2 workers per shard): the long scroll-through tests get three times as long there
const SLOW = process.env.CI ? 3 : 1;

// How the people on Dalal Street move (lib/street.ts gaitOf, lib/sprites.ts feetAt) and how the ride follows the scroll (lib/engine.ts
// follow): a planted foot stays put on the ground, everyone faces the way they move, a wheel tick is a glide and never a jump. The
// tram carries passengers; only the Investigator gets off; walkers behind the tram are drawn every frame, the platform's opening included.

type Entry = { k: string; b: number[] };
const at = (p: Page, id: string, k: number) => p.evaluate(([id, k]) => scrollTo(0, document.getElementById(id as string)!.offsetTop + innerHeight * (k as number)), [id, k] as const);
const ready = (p: Page, id: string) => p.waitForFunction((id) => [...(window as any).__engine.painted.entries()].some(([k, P]: [string, any]) => k.startsWith(id + '|') && P.ready && performance.now() - P.readyAt > 500), id, { timeout: 30000 });
const arrival = (p: Page, id: string) => p.evaluate((id) => parseFloat(getComputedStyle(document.getElementById(id)!).getPropertyValue('--arrive')) || 0, id);
/** Record the stop's draw log every frame it is drawn (each drawn frame once), until stopped. */
const record = (p: Page, id: string) => p.evaluate((id) => {
  const w = window as any; w.__rec = []; w.__recOn = true; let last: unknown = null;
  const tick = () => { if (!w.__recOn) return; const P = [...w.__engine.painted.entries()].find(([k]: [string]) => k.startsWith(id + '|'))?.[1];
    if (P?.log && P.log !== last) { last = P.log; w.__rec.push({ t: performance.now(), vw: innerWidth, a: parseFloat(getComputedStyle(document.getElementById(id)!).getPropertyValue('--arrive')), log: P.log.map((e: Entry) => ({ k: e.k, b: [...e.b] })) }); } requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}, id);
const stopRec = (p: Page) => p.evaluate(() => { (window as any).__recOn = false; return (window as any).__rec as { t: number; vw: number; log: Entry[] }[]; });
async function open(page: Page, id: string) {
  await page.addInitScript(() => { (window as any).__streetLog = true; });
  await page.goto('/?tier=mid');
  await at(page, id, -0.3); await at(page, id, 0.1); await ready(page, id);
}

/** Every frame pair: while a foot stays planted (same figure, same facing, same step), it moves at most 1 px on the ground; and a
 *  figure that moved along the ground faces the way it moved. */
function checkFeet(frames: { log: Entry[] }[]) {
  let planted = 0, moves = 0, turns = 0;
  for (let i = 1; i < frames.length; i++) {
    const prev = new Map(frames[i - 1].log.filter((e) => e.k.startsWith('feet:')).map((e) => [e.k, e.b]));
    for (const e of frames[i].log.filter((e) => e.k.startsWith('feet:'))) {
      const q = prev.get(e.k); if (!q) continue;
      const [nx, nd, fx, fd, face, ph, , , dx] = e.b, [qnx, qnd, qfx, qfd, qface, qph] = q;
      if (face === qface) {
        if (nd && qnd && Math.floor(ph) === Math.floor(qph)) { planted++; expect(Math.abs(nx - qnx), `${e.k}: near foot planted, frame ${i}`).toBeLessThanOrEqual(1); }
        if (fd && qfd && Math.floor(ph + 0.5) === Math.floor(qph + 0.5)) { planted++; expect(Math.abs(fx - qfx), `${e.k}: far foot planted, frame ${i}`).toBeLessThanOrEqual(1); }
      } else turns++;
      if (Math.abs(dx) > 0.5) { moves++; expect(face, `${e.k}: faces the way it moves, frame ${i} (moved ${dx.toFixed(2)} px)`).toBe(Math.sign(dx)); }
    }
  }
  return { planted, moves, turns };
}

test('walking: planted feet stay put, everyone faces the way they move; the scroll going back never walks the Investigator backwards', async ({ page }) => {
  test.setTimeout(90000 * SLOW);
  await open(page, 'artc'); await page.mouse.move(700, 400); await record(page, 'artc');
  await at(page, 'artc', 0.5); await expect.poll(() => arrival(page, 'artc'), { timeout: 20000 * SLOW }).toBeGreaterThan(0.5); // (off the tram, on his way to the door)
  await page.mouse.wheel(0, -200); await page.waitForTimeout(500); await page.mouse.wheel(0, 200);
  await expect.poll(() => arrival(page, 'artc'), { timeout: 30000 * SLOW }).toBe(1); await page.waitForTimeout(300);
  const frames = await stopRec(page), r = checkFeet(frames);
  expect(r.planted, 'planted feet were seen').toBeGreaterThan(20); expect(r.moves, 'movement was seen').toBeGreaterThan(20);
  const a = frames.map((f) => (f as unknown as { a: number }).a); for (let i = 1; i < a.length; i++) expect(a[i], 'his arrival only goes on, as the scroll goes back too').toBeGreaterThanOrEqual(a[i - 1] - 1e-6);
  const inv = frames.map((f) => f.log.find((e) => e.k === 'feet:inv')?.b).filter((b): b is number[] => !!b && Math.abs(b[8]) > 0.5), ways = new Set(inv.map((b) => b[4])); expect(inv.length, 'he walked').toBeGreaterThan(5); expect(ways.size, 'one way: to the door').toBe(1);
});

test('the tram runs like a tram: three wheel ticks at once, and the street still slides slowly and without a jump', async ({ page }) => {
  test.setTimeout(90000 * SLOW);
  await open(page, 'artc'); await at(page, 'artc', -1.2); await page.waitForTimeout(300); await at(page, 'artc', -0.9); await page.mouse.move(700, 400); await record(page, 'artc');
  for (let i = 0; i < 3; i++) await page.mouse.wheel(0, 250);
  await page.waitForTimeout(2500); const frames = (await stopRec(page)).filter((f) => f.log.some((e) => e.k === 'bld-doorway')), x = frames.map((f) => f.log.find((e) => e.k === 'bld-doorway')!.b[0]), w = page.viewportSize()!.width; expect(x.length, 'frames drawn').toBeGreaterThan(5);
  expect(Math.abs(x[x.length - 1] - x[0]), 'the street moved').toBeGreaterThan(w * 0.05);
  // (a picture stands for a tenth of a second at most, however late it comes; the street is never faster than a screen width a second)
  for (let i = 1; i < x.length; i++) expect(Math.abs(x[i] - x[i - 1]), `picture ${i}`).toBeLessThanOrEqual(Math.min(0.1, Math.max(0.034, (frames[i].t - frames[i - 1].t) / 1000 + 0.017)) * w);
});

const STOPS = ['artc', 'inferscale', 'fleetright', 'kavachpay', 'bharatterminal', 'neurofin'];
test('passengers ride every stop\'s tram; only the Investigator gets off', async ({ page }) => {
  test.setTimeout(180000 * SLOW);
  await page.addInitScript(() => { (window as any).__streetLog = true; (window as any).__streetSnap = true; });
  await page.goto('/?tier=mid');
  const seen: Record<string, string> = {};
  for (const id of STOPS) {
    await at(page, id, -0.3); await at(page, id, 0.1); await ready(page, id);
    for (const a of [0.02, 0.3, 0.6]) {
      await at(page, id, 0.2 + 0.7 * a); await expect.poll(() => arrival(page, id)).toBeCloseTo(a, 2);
      const log: Entry[] = await page.evaluate((id) => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok([...(window as any).__engine.painted.entries()].find(([k]: [string]) => k.startsWith(id + '|'))[1].log)))), id);
      const wins = log.filter((e) => e.k === 'window').map((e) => e.b), pax = log.filter((e) => e.k === 'passenger').map((e) => e.b);
      const inWin = pax.filter((b) => { const cx = (b[0] + b[2]) / 2; return wins.some((w) => cx > w[0] && cx < w[2] && b[1] < w[3]); });
      expect(inWin.length, `${id} a=${a}: passengers in the saloon's windows`).toBeGreaterThanOrEqual(5);
      expect(pax.length, `${id} a=${a}: passengers on board`).toBeLessThanOrEqual(8);
      // nobody but the Investigator is out of the tram: the only figures leaving it are his (on the platform, the step, the road)
      const out = log.filter((e) => e.k === 'investigator' || e.k === 'investigator-in');
      expect(out.length, `${id} a=${a}: figures that left the tram`).toBe(a >= 0.24 ? 1 : 0);
      const key = JSON.stringify(pax.map((b) => b.map((v) => Math.round(v))));
      if (a === 0.02) { if (seen[id]) expect(key).toBe(seen[id]); seen[id] = key; }
    }
  }
  // each stop its own passengers, the same at every visit
  expect(new Set(Object.values(seen)).size, 'the passengers vary from stop to stop').toBeGreaterThanOrEqual(4);
  await page.reload(); await at(page, 'artc', -0.3); await at(page, 'artc', 0.1); await ready(page, 'artc'); await at(page, 'artc', 0.2 + 0.7 * 0.02);
  await expect.poll(() => arrival(page, 'artc')).toBeCloseTo(0.02, 2);
  const again = await page.evaluate(() => new Promise<number[][]>((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok([...(window as any).__engine.painted.entries()].find(([k]: [string]) => k.startsWith('artc|'))[1].log.filter((e: Entry) => e.k === 'passenger').map((e: Entry) => e.b))))));
  expect(JSON.stringify(again.map((b) => b.map((v) => Math.round(v)))), 'the same passengers on a new visit').toBe(seen.artc);
});

/** From one picture to the next (at most `most` px of walking between them): every walker who was on the screen is there again, and nobody comes
 *  from nowhere. He may go or come only over an edge of the screen. */
const lost = (was: Map<number, number[]>, now: Map<number, number[]>, W: number, most: number) => {
  const bad: string[] = [], edge = (b: number[]) => b[0] < most + 1 || b[2] > W - most - 1;
  for (const [id, b] of was) { const q = now.get(id); if (!q) { if (b[2] > 0 && b[0] < W && !edge(b)) bad.push(`walker ${id} vanished at ${b[0].toFixed(0)}`); } else if (b[2] > 0 && b[0] < W && Math.abs(q[0] - b[0]) > most) bad.push(`walker ${id} jumped from ${b[0].toFixed(0)} to ${q[0].toFixed(0)}`); }
  for (const [id, b] of now) if (!was.has(id) && b[2] > 0 && b[0] < W && !edge(b)) bad.push(`walker ${id} came from nowhere at ${b[0].toFixed(0)}`);
  return bad;
};

test('walkers behind the tram are never left out: one who is on the screen is there in the next picture, also where he crosses the platform\'s opening', async ({ page }) => {
  test.setTimeout(120000 * SLOW);
  await page.addInitScript(() => { (window as any).__streetLog = true; (window as any).__streetSnap = true; });
  await page.goto('/?tier=mid');
  let crossing = 0;
  for (const id of ['artc', 'kavachpay', 'neurofin']) {
    await at(page, id, -0.3); await at(page, id, 0.1); await ready(page, id);
    for (const k of [0.05, 0.2, 0.5]) {
      await at(page, id, k);
      const r = await page.evaluate((id) => new Promise<{ bad: string[]; cross: number; seen: [number, number[]][][]; W: number; U: number }>((ok) => {
        const w = window as any, P = [...w.__engine.painted.entries()].find(([k]: [string]) => k.startsWith(id + '|'))[1]; const bad: string[] = [], seen: [number, number[]][][] = []; let cross = 0;
        const steps = Array.from({ length: 48 }, (_, i) => i * 0.5); let i = 0;
        const next = () => { if (i >= steps.length) { delete w.__streetT; return ok({ bad, cross, seen, W: P.W, U: P.U }); }
          w.__streetT = 1000 + steps[i++]; w.__engine.stages.forEach((s: any) => (s.streetKey = ''));
          requestAnimationFrame(() => requestAnimationFrame(() => { const log: Entry[] = P.log ?? []; const o = log.find((e) => e.k === 'opening');
            const ws = log.map((e, n) => [e, n] as const).filter(([e]) => e.k === 'walker' && e.b[4] >= 0);
            seen.push(ws.map(([e]) => [e.b[5], e.b.slice(0, 4)]));
            for (const [e, n] of ws) { if (log[n + 1]?.k !== 'person') bad.push(`walker ${e.b[4]} not drawn`);
              if (o) { const xs = o.b.filter((_, j) => j % 2 === 0), ys = o.b.filter((_, j) => j % 2 === 1); if (e.b[2] > Math.min(...xs) && e.b[0] < Math.max(...xs) && e.b[3] > Math.min(...ys) && e.b[1] < Math.max(...ys)) cross++; } }
            next(); })); };
        next();
      }), id);
      for (let i = 1; i < r.seen.length; i++) r.bad.push(...lost(new Map(r.seen[i - 1]), new Map(r.seen[i]), r.W, r.U * 0.065)); // (they walk under 0.13 U a second)
      expect(r.bad, `${id} at ${k}`).toEqual([]); expect(r.seen.some((q) => q.length > 1), `${id} at ${k}: people are on the pavement`).toBe(true); crossing += r.cross;
    }
  }
  expect(crossing, 'walkers did cross the opening (and were drawn there)').toBeGreaterThan(0);
});


const STOP_IDS = ['artc', 'inferscale', 'fleetright', 'kavachpay', 'bharatterminal', 'neurofin'];
/** The stop's draw log after the arrival has settled at `a` (snapped: no glide). */
async function logAt(page: Page, id: string, a: number) {
  await at(page, id, 0.2 + 0.7 * a);
  await expect.poll(() => arrival(page, id)).toBeCloseTo(a, 2);
  await page.waitForTimeout(400); // a figure settles to standing in ~0.12 s after the jump
  return page.evaluate((id) => new Promise<Entry[]>((ok) => { const w = window as any; w.__engine.stages.forEach((s: any) => (s.streetKey = '')); requestAnimationFrame(() => requestAnimationFrame(() => {
    const P = [...w.__engine.painted.entries()].find(([k]: [string]) => k.startsWith(id + '|'))[1]; ok(P.log.map((e: Entry) => ({ k: e.k, b: [...e.b] }))); })); }), id);
}
async function openSnap(page: Page) { await page.addInitScript(() => { (window as any).__streetLog = true; (window as any).__streetSnap = true; }); await page.goto('/?tier=mid'); await page.waitForFunction(() => (window as any).__engine?.stages?.length > 0); }
async function enter(page: Page, id: string) { await at(page, id, -0.3); await at(page, id, 0.1); await ready(page, id); }
/** How far a hand is from a paper's outline (0 inside it); a 2-point outline is an edge. */
function gap(hx: number, hy: number, pts: number[]) {
  const P: number[][] = []; for (let i = 0; i < pts.length; i += 2) P.push([pts[i], pts[i + 1]]);
  if (P.length > 2) { let o = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if (yi > hy !== yj > hy && hx < ((xj - xi) * (hy - yi)) / (yj - yi) + xi) o = !o; } if (o) return 0; }
  let d = Infinity; for (let i = 0; i < P.length; i++) { const [ax, ay] = P[i], [bx, by] = P[(i + 1) % P.length], vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy || 1, u = Math.max(0, Math.min(1, ((hx - ax) * vx + (hy - ay) * vy) / L));
    d = Math.min(d, Math.hypot(hx - ax - u * vx, hy - ay - u * vy)); if (P.length === 2) break; }
  return d;
}

test('the conductor faces right, his near hand on the open side\'s grab pole, leaning out 10-15 deg; never over the Investigator', async ({ page }) => {
  test.setTimeout(240000 * SLOW);
  await openSnap(page);
  for (const id of STOP_IDS) {
    await enter(page, id);
    const checks: [string, number][] = [['riding', -0.6], ['riding', -0.25], ['stopped', 0], ['out of the door', 0.21], ['on the platform', 0.33], ['on the step', 0.39], ['on the road', 0.44], ['at the door', 0.9]];
    for (const [what, a] of checks) {
      const log = a < 0 ? await (async () => { await at(page, id, 0.2 * (1 + a) - 0.0); return page.evaluate((id) => new Promise<Entry[]>((ok) => { const w = window as any; w.__engine.stages.forEach((s: any) => (s.streetKey = '')); requestAnimationFrame(() => requestAnimationFrame(() => { const P = [...w.__engine.painted.entries()].find(([k]: [string]) => k.startsWith(id + '|'))[1]; ok(P.log.map((e: Entry) => ({ k: e.k, b: [...e.b] }))); })); }), id); })() : await logAt(page, id, a);
      const pose = log.find((e) => e.k === 'conductor-pose'); expect(pose, `${id} ${what}: the conductor is there`).toBeTruthy();
      const [face, lean, hx, , poleX] = pose!.b;
      expect(face, `${id} ${what}: faces right`).toBe(1);
      expect(lean, `${id} ${what}: leans 10-15 deg`).toBeGreaterThanOrEqual(10); expect(lean).toBeLessThanOrEqual(15);
      expect(Math.abs(hx - poleX), `${id} ${what}: his hand on the pole`).toBeLessThanOrEqual(2);
      const body = log.find((e) => e.k === 'conductor-body')!.b, inv = log.find((e) => e.k === 'inv-body')?.b, stage = log.find((e) => e.k === 'inv-stage')?.b[0];
      if (inv && stage !== undefined && stage < 3) expect(body[0] >= inv[2] || body[2] <= inv[0], `${id} ${what}: clear of the Investigator`).toBe(true);
    }
  }
});

test('the Investigator faces the way he goes: out of the bulkhead door toward the step, and right at the building\'s door, leaning a little', async ({ page }) => {
  test.setTimeout(200000 * SLOW);
  await openSnap(page);
  for (const id of STOP_IDS) {
    await enter(page, id);
    for (const a of [0.22, 0.27, 0.33, 0.38, 0.43]) { const log = await logAt(page, id, a), p = log.find((e) => e.k === 'inv-pose'); if (p) expect(p.b[0], `${id} at ${a}: faces out (right)`).toBe(1); }
    const log = await logAt(page, id, id === 'artc' ? 0.8 : 0.86), p = log.find((e) => e.k === 'inv-pose')!;
    expect(p.b[0], `${id}: faces the door`).toBe(1); expect(p.b[1], `${id}: leans toward it`).toBeGreaterThan(0.05); expect(p.b[1]).toBeLessThan(0.25);
  }
});

test('every paper held is in a hand (within 2 px) at every stop: the newsboy\'s, the readers\', the slips', async ({ page }) => {
  test.setTimeout(240000 * SLOW);
  await openSnap(page);
  let n = 0;
  for (const id of STOP_IDS) {
    await enter(page, id);
    for (const a of [0, 0.3, 0.6, 0.75, 0.8, 0.84, 0.88, 0.95]) {
      const log = await logAt(page, id, a);
      for (const e of log.filter((e) => e.k === 'paper')) { n++; const d = gap(e.b[0], e.b[1], e.b.slice(2)); expect(d, `${id} at ${a}: a paper ${d.toFixed(1)} px from its hand`).toBeLessThanOrEqual(2); }
    }
  }
  expect(n, 'papers were checked').toBeGreaterThan(10);
});

test('the slip is handed over at the telegraph office\'s door: hand to hand in about a second, however fast the scroll, never floating', async ({ page }) => {
  test.setTimeout(120000 * SLOW);
  await page.addInitScript(() => { (window as any).__streetLog = true; });
  await page.goto('/?tier=mid');
  await enter(page, 'artc');
  await at(page, 'artc', 0.1); await page.waitForTimeout(300); await record(page, 'artc');
  await at(page, 'artc', 0.2 + 0.7 * 0.95); // one jump past the whole arrival
  await expect.poll(() => page.evaluate(() => (window as any).__rec.at(-1)?.log.find((e: Entry) => e.k === 'handover')?.b[0] ?? 0), { timeout: 40000 * SLOW }).toBeGreaterThanOrEqual(0.999);
  const frames = await stopRec(page), T = (f: { log: Entry[] }) => f.log.find((e) => e.k === 'glide')!.b[4];
  const h = frames.map((f) => ({ t: T(f), ho: f.log.find((e) => e.k === 'handover')?.b[0] ?? 0, papers: f.log.filter((e) => e.k === 'paper') }));
  const t0 = h.find((x) => x.ho > 0.001)?.t, t1 = h.find((x) => x.ho >= 0.999)?.t;
  expect(t0 !== undefined && t1 !== undefined, 'the handover played').toBe(true);
  expect(t1! - t0!, 'paced: about a second').toBeGreaterThanOrEqual(0.75); expect(t1! - t0!).toBeLessThanOrEqual(1.4);
  // the slip in a hand every frame until it is tucked away
  for (const x of h) { if (x.ho <= 0 || x.ho >= 0.95) continue; expect(x.papers.length, `at ${x.ho.toFixed(2)}: the slip is drawn`).toBeGreaterThan(0);
    for (const e of x.papers) expect(gap(e.b[0], e.b[1], e.b.slice(2)), `at ${x.ho.toFixed(2)}: the slip in a hand`).toBeLessThanOrEqual(2); }
});

test('no awning crosses a case building\'s doorway', async ({ page }) => {
  test.setTimeout(120000 * SLOW);
  await openSnap(page);
  for (const id of STOP_IDS) {
    await enter(page, id); const log = await logAt(page, id, 0.6), d = log.find((e) => e.k === 'bld-doorway')!.b;
    for (const w of log.filter((e) => e.k === 'awning')) { const over = w.b[2] > d[0] && w.b[0] < d[2] && w.b[3] > d[1] && w.b[1] < d[3]; expect(over, `${id}: an awning over the door`).toBe(false); }
  }
});

test('the scroll says when, never how fast: nobody gets off before the scroll has come to the stop and the tram stands; then all of it plays, left alone', async ({ page }) => {
  test.setTimeout(120000 * SLOW);
  await page.addInitScript(() => { (window as any).__streetLog = true; });
  await page.goto('/?tier=mid');
  await at(page, 'artc', -1.3); await at(page, 'artc', -0.99); await ready(page, 'artc'); await page.waitForTimeout(500);
  await record(page, 'artc');
  await at(page, 'artc', 0.6); // one jump, into the arrival
  await expect.poll(() => arrival(page, 'artc'), { timeout: 40000 * SLOW }).toBe(1);
  const g = (await stopRec(page)).map((f) => f.log.find((e) => e.k === 'glide')?.b).filter(Boolean) as number[][];
  expect(g.length).toBeGreaterThan(10); const off = g.findIndex((b) => b[3] > 0), secs = g.at(-1)![4] - g[off][4];
  expect(slideOf(g[off][1], 1), 'the tram stands when he sets off (screen widths still to go)').toBeLessThan(0.01); expect(g[off][4] - g[0][4], 'it took its time to come in').toBeGreaterThan(0.8); expect(secs, 'he takes his time too').toBeGreaterThan(3);
});
