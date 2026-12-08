import { test, expect, type Page } from '@playwright/test';

// How the people on Dalal Street move (lib/street.ts gaitOf, lib/sprites.ts feetAt) and how the ride follows the scroll (lib/engine.ts
// follow): a planted foot stays put on the ground, everyone faces the way they move, a wheel tick is a glide and never a jump. The
// tram carries passengers; only the Investigator gets off; nobody on the pavement shows partly in the platform's opening.

type Entry = { k: string; b: number[] };
const at = (p: Page, id: string, k: number) => p.evaluate(([id, k]) => scrollTo(0, document.getElementById(id as string)!.offsetTop + innerHeight * (k as number)), [id, k] as const);
const ready = (p: Page, id: string) => p.waitForFunction((id) => [...(window as any).__engine.painted.entries()].some(([k, P]: [string, any]) => k.startsWith(id + '|') && P.ready && performance.now() - P.readyAt > 500), id, { timeout: 30000 });
const arrival = (p: Page, id: string) => p.evaluate((id) => parseFloat(getComputedStyle(document.getElementById(id)!).getPropertyValue('--arrive')) || 0, id);
/** Record the stop's draw log every frame it is drawn (each drawn frame once), until stopped. */
const record = (p: Page, id: string) => p.evaluate((id) => {
  const w = window as any; w.__rec = []; w.__recOn = true; let last: unknown = null;
  const tick = () => { if (!w.__recOn) return; const P = [...w.__engine.painted.entries()].find(([k]: [string]) => k.startsWith(id + '|'))?.[1];
    if (P?.log && P.log !== last) { last = P.log; w.__rec.push({ vw: innerWidth, a: parseFloat(getComputedStyle(document.getElementById(id)!).getPropertyValue('--arrive')), log: P.log.map((e: Entry) => ({ k: e.k, b: [...e.b] })) }); } requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}, id);
const stopRec = (p: Page) => p.evaluate(() => { (window as any).__recOn = false; return (window as any).__rec as { vw: number; log: Entry[] }[]; });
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
  test.setTimeout(90000);
  await open(page, 'artc'); // a busy stop: walkers by the clock, the passer-by, the Investigator
  const vp = page.viewportSize()!; await page.mouse.move(vp.width / 2, vp.height / 2);
  await at(page, 'artc', 0.2 + 0.7 * 0.46); await expect.poll(() => arrival(page, 'artc')).toBeCloseTo(0.46, 2);
  await record(page, 'artc');
  // down through his walk to the door in wheel ticks, a pause, then back up: he turns round and walks back facing the way he goes
  for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, 60); await page.waitForTimeout(90); }
  await page.waitForTimeout(400);
  for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, -60); await page.waitForTimeout(90); }
  await page.waitForTimeout(900);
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
  test.setTimeout(90000);
  await open(page, 'artc');
  const vp = page.viewportSize()!; await page.mouse.move(vp.width / 2, vp.height / 2);
  for (const [from, label] of [[0.5, 'walking to the door'], [0.02, 'on the way in']] as const) {
    await at(page, 'artc', 0.2 + 0.7 * from); await expect.poll(() => arrival(page, 'artc')).toBeCloseTo(from, 2); await page.waitForTimeout(300);
    await record(page, 'artc');
    for (let i = 0; i < 3; i++) await page.mouse.wheel(0, 100); // three ticks at once: the scroll jumps; what is drawn must not
    await page.waitForTimeout(900);
    const frames = await stopRec(page);
    // (frame to frame as the same figure: in the saloon's window, or out; between 0.2 and 0.24 he is behind the bulkhead, unseen)
    const pos = frames.map((f) => f.log.find((e) => e.k === 'investigator' || e.k === 'investigator-saloon')).map((e) => e && { k: e.k, x: (e.b[0] + e.b[2]) / 2 });
    const xs = pos.filter(Boolean).map((p) => p!.x), steps = pos.slice(1).flatMap((p, i) => (p && pos[i] && p.k === pos[i]!.k ? [Math.abs(p.x - pos[i]!.x)] : []));
    expect(xs.length, `${label}: frames drawn`).toBeGreaterThan(5);
    expect(Math.max(...xs) - Math.min(...xs), `${label}: he moved`).toBeGreaterThan(vp.width * 0.01);
    expect(Math.max(...steps), `${label}: largest frame-to-frame move`).toBeLessThanOrEqual(vp.width * 0.03);
    // the street slides with the ride: the building door's position, frame to frame
    const doors = frames.map((f) => f.log.find((e) => e.k === 'door')?.b[0]).filter((v): v is number => v !== undefined);
    const dsteps = doors.slice(1).map((x, i) => Math.abs(x - doors[i]));
    if (dsteps.length) expect(Math.max(...dsteps), `${label}: the street's largest frame-to-frame slide`).toBeLessThanOrEqual(vp.width * 0.03);
  }
});

const STOPS = ['artc', 'inferscale', 'fleetright', 'kavachpay', 'bharatterminal', 'neurofin'];
test('passengers ride every stop\'s tram; only the Investigator gets off', async ({ page }) => {
  test.setTimeout(180000);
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

test('nobody on the pavement shows partly in, or within 10 px of, the platform\'s opening', async ({ page }) => {
  test.setTimeout(120000);
  await page.addInitScript(() => { (window as any).__streetLog = true; (window as any).__streetSnap = true; });
  await page.goto('/?tier=mid');
  let hidden = 0;
  for (const id of ['artc', 'kavachpay', 'neurofin']) {
    await at(page, id, -0.3); await at(page, id, 0.1); await ready(page, id);
    for (const k of [0.05, 0.2, 0.5]) {
      await at(page, id, k);
      const r = await page.evaluate((id) => new Promise<{ hid: number; bad: string[] }>((ok) => {
        const w = window as any, P = [...w.__engine.painted.entries()].find(([k]: [string]) => k.startsWith(id + '|'))[1]; let hid = 0; const bad: string[] = [];
        // the walkers' clock stepped through a whole lap, a frame each
        const steps = Array.from({ length: 48 }, (_, i) => i * 0.8); let i = 0;
        const next = () => { if (i >= steps.length) { delete w.__streetT; return ok({ hid, bad }); }
          w.__streetT = 1000 + steps[i++]; w.__engine.stages.forEach((s: any) => (s.streetKey = ''));
          requestAnimationFrame(() => requestAnimationFrame(() => { const log: Entry[] = P.log ?? []; const o = log.find((e) => e.k === 'opening'); if (o) {
            const xs = o.b.filter((_, j) => j % 2 === 0), ys = o.b.filter((_, j) => j % 2 === 1), L = Math.min(...xs) - 10, R = Math.max(...xs) + 10, T = Math.min(...ys) - 10, B = Math.max(...ys) + 10;
            for (const e of log) { if (e.k === 'walker' && e.b[4]) hid++; if (e.k !== 'person') continue; const [l, t, r, b] = e.b; if (r > L && l < R && b > T && t < B) bad.push(`${l.toFixed(0)},${t.toFixed(0)}`); } }
            next(); })); };
        next();
      }), id);
      hidden += r.hid; expect(r.bad, `${id} at ${k}: people drawn at the opening`).toEqual([]);
    }
  }
  expect(hidden, 'walkers did pass the opening (and were left out)').toBeGreaterThan(0);
});
