import { test, expect, type Page } from '@playwright/test';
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

test('walking: planted feet stay put, everyone faces the way they move, the Investigator turns when the scroll reverses', async ({ page }) => {
  test.setTimeout(90000 * SLOW);
  await open(page, 'artc'); // a busy stop: walkers by the clock, the passer-by, the Investigator
  const vp = page.viewportSize()!; await page.mouse.move(vp.width / 2, vp.height / 2);
  await at(page, 'artc', 0.2 + 0.7 * 0.46); await expect.poll(() => arrival(page, 'artc')).toBeCloseTo(0.46, 2);
  await record(page, 'artc');
  // down through his walk to the door in wheel ticks, a pause, then back up: he turns round and walks back facing the way he goes
  for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, 60); await page.waitForTimeout(90); }
  await page.waitForTimeout(400);
  for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, -60); await page.waitForTimeout(90); }
  // (the glide ends after a number of drawn frames: without a graphics card, at 10 frames a second, that takes over a second. He must come to a stand, and stay so)
  await expect.poll(() => page.evaluate(() => (window as any).__rec.at(-1)?.log.find((e: Entry) => e.k === 'feet:inv')?.b[6]), { timeout: 5000 * SLOW }).toBe(0);
  await page.waitForTimeout(300);
  const frames = await stopRec(page);
  const r = checkFeet(frames);
  expect(r.planted, 'planted feet were seen').toBeGreaterThan(20);
  expect(r.moves, 'movement was seen').toBeGreaterThan(20);
  const inv = frames.map((f) => f.log.find((e) => e.k === 'feet:inv')?.b).filter((b): b is number[] => !!b && Math.abs(b[8]) > 0.5);
  expect(inv.some((b) => b[4] === 1) && inv.some((b) => b[4] === -1), 'the Investigator walked both ways, facing each').toBe(true);
  // stopped: he stands, feet together, within a few frames
  const lastInv = frames.at(-1)!.log.find((e) => e.k === 'feet:inv')!.b;
  expect(lastInv[6], 'standing (gait 0) once the scroll has stopped').toBe(0);
});

test('a wheel tick glides: three ticks move the Investigator and the street with no jump over 3% of the width', async ({ page }) => {
  test.setTimeout(90000 * SLOW);
  await open(page, 'artc');
  const vp = page.viewportSize()!; await page.mouse.move(vp.width / 2, vp.height / 2);
  for (const [from, label] of [[0.5, 'walking to the door'], [0.02, 'on the way in']] as const) {
    // (a late tick from the part before can still push the page after the jump: jump again until it lands)
    await expect(async () => { await at(page, 'artc', 0.2 + 0.7 * from); await page.waitForTimeout(300); expect(await arrival(page, 'artc')).toBeCloseTo(from, 2); }).toPass({ timeout: 20000 });
    const y0 = await page.evaluate(() => scrollY); await record(page, 'artc');
    for (let i = 0; i < 3; i++) await page.mouse.wheel(0, 100); // three ticks at once: the scroll jumps; what is drawn must not
    await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(y0 + 300, -1); await page.waitForTimeout(900); // (a slow machine delivers its ticks late)
    const frames = await stopRec(page);
    // (frame to frame as the same figure: in the saloon's window, or out; between 0.2 and 0.24 he is behind the bulkhead, unseen)
    const pos = frames.map((f) => f.log.find((e) => e.k === 'investigator' || e.k === 'investigator-saloon')).map((e) => e && { k: e.k, x: (e.b[0] + e.b[2]) / 2 });
    // each step as it would be at 60 fps (a slow machine draws fewer frames, each further on: the glide's speed is what must not jump)
    const per = (i: number) => Math.max(1, (frames[i + 1].t - frames[i].t) / (1000 / 60));
    const xs = pos.filter(Boolean).map((p) => p!.x), steps = pos.slice(1).flatMap((p, i) => (p && pos[i] && p.k === pos[i]!.k ? [Math.abs(p.x - pos[i]!.x) / per(i)] : []));
    expect(xs.length, `${label}: frames drawn`).toBeGreaterThan(5);
    expect(Math.max(...xs) - Math.min(...xs), `${label}: he moved`).toBeGreaterThan(vp.width * 0.01);
    expect(Math.max(...steps), `${label}: largest frame-to-frame move`).toBeLessThanOrEqual(vp.width * 0.03);
    // the street slides with the ride: the building door's position, frame to frame
    const doors = frames.map((f) => f.log.find((e) => e.k === 'door')?.b[0]).filter((v): v is number => v !== undefined);
    const dframes = frames.filter((f) => f.log.some((e) => e.k === 'door')), dsteps = doors.slice(1).map((x, i) => Math.abs(x - doors[i]) / Math.max(1, (dframes[i + 1].t - dframes[i].t) / (1000 / 60)));
    if (dsteps.length) expect(Math.max(...dsteps), `${label}: the street's largest frame-to-frame slide`).toBeLessThanOrEqual(vp.width * 0.03);
  }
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

test('walkers behind the tram are never left out: each is drawn every frame, also where it crosses the platform\'s opening', async ({ page }) => {
  test.setTimeout(120000 * SLOW);
  await page.addInitScript(() => { (window as any).__streetLog = true; (window as any).__streetSnap = true; });
  await page.goto('/?tier=mid');
  let crossing = 0;
  for (const id of ['artc', 'kavachpay', 'neurofin']) {
    await at(page, id, -0.3); await at(page, id, 0.1); await ready(page, id);
    for (const k of [0.05, 0.2, 0.5]) {
      await at(page, id, k);
      const r = await page.evaluate((id) => new Promise<{ bad: string[]; cross: number }>((ok) => {
        const w = window as any, P = [...w.__engine.painted.entries()].find(([k]: [string]) => k.startsWith(id + '|'))[1]; const bad: string[] = []; let cross = 0;
        const steps = Array.from({ length: 48 }, (_, i) => i * 0.8); let i = 0;
        const next = () => { if (i >= steps.length) { delete w.__streetT; return ok({ bad, cross }); }
          w.__streetT = 1000 + steps[i++]; w.__engine.stages.forEach((s: any) => (s.streetKey = ''));
          requestAnimationFrame(() => requestAnimationFrame(() => { const log: Entry[] = P.log ?? []; const o = log.find((e) => e.k === 'opening');
            const ws = log.map((e, n) => [e, n] as const).filter(([e]) => e.k === 'walker' && e.b[4] >= 0);
            if (ws.length !== 7) bad.push(`${ws.length} walkers drawn`);
            for (const [e, n] of ws) { if (log[n + 1]?.k !== 'person') bad.push(`walker ${e.b[4]} not drawn`);
              if (o) { const xs = o.b.filter((_, j) => j % 2 === 0), ys = o.b.filter((_, j) => j % 2 === 1); if (e.b[2] > Math.min(...xs) && e.b[0] < Math.max(...xs) && e.b[3] > Math.min(...ys) && e.b[1] < Math.max(...ys)) cross++; } }
            next(); })); };
        next();
      }), id);
      expect(r.bad, `${id} at ${k}`).toEqual([]); crossing += r.cross;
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
  await at(page, 'artc', 0.2 + 0.7 * 0.76); await expect.poll(() => arrival(page, 'artc')).toBeCloseTo(0.76, 2); await page.waitForTimeout(400);
  await record(page, 'artc');
  await at(page, 'artc', 0.2 + 0.7 * 0.95); // one jump past the whole handover
  await page.waitForTimeout(2500);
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

test('the glide never speeds the ride up: the drawn ride and arrival never run ahead of the scroll', async ({ page }) => {
  test.setTimeout(120000 * SLOW);
  await page.addInitScript(() => { (window as any).__streetLog = true; });
  await page.goto('/?tier=mid');
  await at(page, 'artc', -1.3); await at(page, 'artc', -0.99); await ready(page, 'artc'); await page.waitForTimeout(500);
  await record(page, 'artc');
  await page.mouse.move(400, 400);
  for (let i = 0; i < 10; i++) { await page.mouse.wheel(0, 120); await page.waitForTimeout(70); } // into the stop's arrival, not past it
  // let the glide catch up however slow the frames are (it trails, never leads)
  await expect.poll(() => page.evaluate(() => { const P = [...(window as any).__engine.painted.entries()].find(([k]: [string]) => k.startsWith('artc|'))[1]; const g = P.log?.find((e: any) => e.k === 'glide')?.b;
    return g ? Math.abs(g[0] - g[1]) + Math.abs(g[2] - g[3]) : 1; }), { timeout: 30000 }).toBeLessThan(1e-3);
  await page.waitForTimeout(200);
  const g = (await stopRec(page)).map((f) => f.log.find((e) => e.k === 'glide')?.b).filter(Boolean) as number[][];
  expect(g.length).toBeGreaterThan(10);
  for (const [rideTo, ride, arriveTo, arrive] of g) { expect(ride, 'the ride never ahead of the scroll').toBeLessThanOrEqual(rideTo + 1e-6); expect(arrive, 'nor the arrival').toBeLessThanOrEqual(arriveTo + 1e-6); }
  // and it ends where the scroll put it
  const [rideTo, ride, arriveTo, arrive] = g.at(-1)!; expect(ride).toBeCloseTo(rideTo, 3); expect(arrive).toBeCloseTo(arriveTo, 3); expect(arriveTo, 'the scroll reached the arrival').toBeGreaterThan(0);
});
