'use client';
/**
 * Case 3's cast (lib/cast): three travellers on the pavement by the Fleet Lodge, bags in hand, waiting to ask for a room. Pressed,
 * one walks to the reception window; the manager looks at his key board, where hang the keys the plan has to spare (beds kept free
 * even with any one floor closed, after the guests expected: sim `keys`):
 *  - A key on the board: he hands it over, the plan stands, nothing new opens (sim `book`: one more guest expected, a key fewer).
 *  - The board empty: he pencils a new plan and sends it to the inspector's booth by the door; the inspector checks it and stamps it,
 *    and only then is it applied: exactly the rooms one more guest needs light up as they open (the camera eases back to show the
 *    lodge), a key goes up on the board and is handed over.
 *  - Every room already planned: no key, nothing to open; he waits.
 * The traveller then goes in at the lodge door with his key, and a new one takes his place on the pavement a little later.
 * Every guest the street sends up (walking up to the lodge, or waiting by its door) can be called on too: pressed, he is the cast's
 * (sim `take`) and acts the same scene from where he stands; with no room for him he goes back to wait at the door (sim `give`).
 * The people are small in this street, so the camera pushes in on the desk, the door and the pavement while a scene plays.
 * Loaded with lib/cast as the room approaches, never on first load.
 */
import { person, figure, C, STRIDE, type Who, type Anchor, type Figs } from './sprites';
import { CastUI, player, beckon, idle, type Actor, type Cast, type CastCopy, type Scene } from './cast';
import type { createSim } from './fleetright-sim';
import { engine } from './engine';

type Sim = ReturnType<typeof createSim>; type P = (p: number[]) => [number, number];
type Over = Partial<Who> & { dx?: number; alpha?: number; hide?: boolean };
export type Outcome = 'key' | 'opened' | 'full';
export type CopyFR = CastCopy & { who: [string, string, string]; street: { walking: string; waiting: string; kinds: Record<string, string> }; lines: Record<Outcome, [string, string, string]>; stamps: { key: string; opened: string; full: string; passed: string } };
const ID = 'fleetright', BRASS = '#A9853F', GREEN = '#175C39';
const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const quad = (a: number[]) => [0, 1, 2, 3].map((i) => [a[i * 2], a[i * 2 + 1]] as [number, number]);
const bil = (q: [number, number][], u: number, v: number): [number, number] => { const t = [q[0][0] + (q[1][0] - q[0][0]) * u, q[0][1] + (q[1][1] - q[0][1]) * u], b = [q[3][0] + (q[2][0] - q[3][0]) * u, q[3][1] + (q[2][1] - q[3][1]) * u]; return [t[0] + (b[0] - t[0]) * v, t[1] + (b[1] - t[1]) * v]; };
const HOOKS = 12;
/** The street's guests as the cast's people: id SID + the guest's own id. */
const SID = 10000;
type Seen = { x: number; y: number; h: number; walking: boolean; dress: Who };

/** A room key on its brass ring, a paper tag hanging from it (s: its size in px). */
function key(x: CanvasRenderingContext2D, X: number, Y: number, s: number) {
  x.strokeStyle = BRASS; x.lineWidth = Math.max(1, s * 0.22); x.beginPath(); x.arc(X, Y + s * 0.35, s * 0.32, 0, 7); x.stroke();
  x.fillStyle = BRASS; x.fillRect(X - s * 0.09, Y + s * 0.6, s * 0.18, s * 0.9); x.fillRect(X, Y + s * 1.25, s * 0.3, s * 0.14);
  x.fillStyle = C.paper; x.fillRect(X + s * 0.25, Y + s * 0.55, s * 0.55, s * 0.75);
}

export function createCast({ sim, copy }: { sim: Sim; copy: CopyFR }) {
  const run = player();
  let painted = 0, lampId = -1, P: P = () => [0, 0], k = 1, A: Record<string, unknown> = {}, now = 0, still = false;
  const drawn = new Map<number, Actor>(), acts = new Map<number, Over>();
  // the street's guests as the painter last drew them (image px), and the ones taken into a scene (as anchors, drawn by the cast)
  let seen = new Map<number, Seen>(), seen1 = new Map<number, Seen>();
  const taken = new Map<number, Anchor>(), names = new Map<number, string>();
  const nameOf = (gid: number, o: Seen) => copy.street[o.walking ? 'walking' : 'waiting'].replace('{kind}', copy.street.kinds[o.dress.kind ?? ''] ?? '');
  /** the scene last started: who, whether the board had a key, the plan's verdict once stamped, the outcome once known, and what is in
   *  the air (a key from the board to the counter: 0..1; the plan slip from the desk to the booth: 0..1; the stamp at the booth: 0..1) */
  let last: { q: number; who: number; had: boolean; key: boolean | null; opened: number; out: Outcome | null; fly: number; slip: number; stamp: number; hide: boolean; back: number } | null = null;
  const reduced = () => document.documentElement.classList.contains('rm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = () => engine.stages.find((x) => x.scene === ID);
  const drawing = () => document.documentElement.dataset.tier !== 'lite' && performance.now() - painted < 1500;
  const people = (a: Record<string, unknown> = A) => (a.people as Anchor[] | undefined) ?? [];
  const whoOf = (a: Anchor) => +(a.role ?? 'queue.0').slice(6);
  const words = (who: number) => ({ who: copy.who[who] });
  const wordsOf = (a: Anchor, i: number) => (a.role === 'street' ? { who: names.get(i) ?? '' } : words(whoOf(a)));
  /** the anchor a scene is about: a painted traveller, or a street guest the cast has taken */
  const anchorOf = (qi: number) => (qi >= SID ? taken.get(qi) : people()[qi]);
  const anchors = () => { const s = stage(); if (!A.people && s?.vr?.anchors) { A = s.vr.anchors; const mp = s.map; P = (p) => mp.p(p); k = mp.k; } };

  /** The travellers as drawn (or, before they are drawn and on the Still tier, as painted). */
  function actors(): Actor[] {
    const s = stage(); if (!s?.map || s.map.w <= 1) return [];
    const W = s.rect.width, on = (a: Actor) => a.x > 4 && a.x < W - 4;
    if (drawing()) { const out = [...drawn.values()];
      for (const [gid, o] of seen) { if (taken.has(SID + gid)) continue; const [X, Y] = s.map.p([o.x, o.y]), n = nameOf(gid, o); names.set(SID + gid, n);
        out.push({ id: SID + gid, x: X, y: Y, h: o.h * s.map.k, vars: { who: n }, role: 'street', walking: o.walking }); }
      return out.filter(on); }
    return people(s.vr?.anchors).map((a, i) => ({ a, i })).filter(({ a }) => a.role?.startsWith('queue.')).map(({ a, i }) => { const [X, Y] = s.map.p([a.x, a.y]);
      return { id: i, x: X, y: Y, h: a.h * s.map.k, vars: words(whoOf(a)) }; }).filter(on);
  }

  function scene(qi: number): Scene {
    anchors();
    if (qi >= SID && !taken.has(qi)) { const o = seen.get(qi - SID); if (o && sim.take(qi - SID)) taken.set(qi, { x: o.x, y: o.y, h: o.h, face: -1, pose: o.walking ? 'walk' : 'stand', ...o.dress, role: 'street', fig: `guest.${o.dress.kind}` } as Anchor); }
    const q = anchorOf(qi)!, street = q.role === 'street', who = street ? (q.kind === 'jacket' ? 0 : q.kind === 'sari' ? 1 : 2) : whoOf(q), win = (A.window as number[] | undefined) ?? [q.x - 300, q.y], door = (A.door as number[] | undefined) ?? [win[0] + 120, q.y];
    const me: NonNullable<typeof last> = (last = { q: qi, who, had: true, key: null, opened: 0, out: null, fly: -1, slip: -1, stamp: -1, hide: false, back: -1 });
    const o: Over = {}; acts.set(qi, o);
    // he walks left to the reception window, faces it; then to the lodge door and in
    const tx = win[0] - q.x, td = door[0] - q.x, walkT = 0.4 + Math.abs(tx) / (q.h * 1.6), w1 = 0.2 + walkT;
    const walk = (from: number, to: number, e: number) => { const d = to - from; Object.assign(o, { dx: from + d * e, pose: e > 0 && e < 1 ? 'walk' : 'stand', gait: e > 0 && e < 1 ? 1 : 0, phase: Math.abs(d * e) / (STRIDE * q.h), face: Math.sign(d) || o.face }); };
    const v0 = sim.view(), hasKey = v0.keys > 0; me.had = hasKey;
    // with no room, a painted traveller goes back to his place; a street guest to wait at the door with the others
    const qa = A.queue as number[][] | undefined, back = street && qa ? qa[0][0] - q.x : 0;
    // no key on the board: the plan slip to the booth (0.8 s), the inspector's stamp (0.8 s), then the rooms open and a key goes up
    const plan = hasKey ? 0 : 2.4, give = w1 + 0.6 + plan, door1 = give + 0.9, doorT = 0.3 + Math.abs(td - tx) / (q.h * 1.6), len = door1 + doorT + 0.5;
    const beats: Scene['beats'] = [
      [0.2, w1, (e) => walk(0, tx, e)],
      [w1, w1 + 0.4, () => Object.assign(o, { face: -1, pose: 'stand', gait: 0 })],
      ...(hasKey ? [] : [
        [w1 + 0.5, w1 + 1.3, (e: number) => { me.slip = e < 1 ? e : -1; }],
        [w1 + 1.3, w1 + 2.3, (e: number) => { me.stamp = e < 1 ? e : -1; }],
      ] as Scene['beats']),
      // the key from the board across the desk to his hand
      [give - 0.5, give, (e) => { if (me.out !== 'full') me.fly = e < 1 ? e : -1; if (e >= 1 && me.out !== 'full') o.chit = BRASS; }],
      [give, give + 0.4, () => Object.assign(o, { face: me.out === 'full' ? 1 : -1 })],
      // in at the door with his key (or back to his place with none)
      [door1, door1 + doorT, (e) => { if (me.out === 'full') walk(tx, back, e); else { walk(tx, td, e); o.alpha = 1 - clamp((e - 0.75) * 4); } }],
    ];
    const cues: Scene['cues'] = [
      // at the window: the manager looks at the board (a key: handed over at once; none: a new plan for the inspector first)
      [w1 + 0.3, () => { engine.push(ID, 'reception', 0.08); if (hasKey) { const r = sim.book(); me.key = r.key; me.out = r.key ? 'key' : r.opened ? 'opened' : 'full'; me.opened = r.opened; } }],
      // the plan is applied once the inspector has stamped it
      ...(hasKey ? [] : [[w1 + 2.1, () => { const r = sim.book(); me.key = r.key; me.opened = r.opened; me.out = r.key ? 'key' : r.opened > 0 ? 'opened' : 'full';
        // the camera eases back to show the lodge, where the new rooms light up as they open
        if (r.opened > 0 && !reduced()) { const s = stage(); if (s?.loaded) engine.shoot(ID, [(win[0] + q.x) / 2, (A.rooms as number[][] | undefined)?.[8]?.[1] ?? q.y - 300], 1.15); } }]] as Scene['cues']),
    ];
    // his place is taken again a little after he has gone in
    const fin = () => { if (!street) me.back = now; };
    const cur = (): Outcome => me.out ?? (hasKey ? 'key' : 'opened'), vars: Record<string, string> = { ...wordsOf(q, qi) };
    Object.defineProperty(vars, 'n', { get: () => String(me.opened || 1), enumerable: true });
    Object.defineProperty(vars, 'rooms', { get: () => (me.opened > 1 ? `${me.opened} rooms` : 'one room'), enumerable: true });
    for (const n of [0, 1, 2]) Object.defineProperty(vars, `f${n}`, { get: () => copy.lines[cur()][n], enumerable: true });
    return {
      vars, beats, cues: [...cues, [len - 0.1, fin]], len, max: len + 2,
      caption: () => me.out,
      fallback: () => cur(),
      reset: () => { acts.delete(qi); me.fly = me.slip = me.stamp = -1;
        if (street) { taken.delete(qi); if (me.out === 'full' || !me.out) sim.give(qi - SID); else sim.drop(qi - SID); } },
    };
  }

  /** The shot: the desk, the door and the pavement up to the traveller (the room's action is small in this street). */
  // (a guest far up the street: framed as for the farthest painted traveller, and he walks into the shot)
  const shot = () => { anchors(); const kb = A.keys as number[] | undefined, q = last ? anchorOf(last.q) : undefined; if (!kb || !q) return null;
    const far = Math.max(...people().filter((a) => a.role?.startsWith('queue.')).map((a) => a.x + a.h * 0.6));
    return { box: [Math.min(kb[0], kb[6]) - 20, kb[1] - 40, Math.min(q.x + q.h * 0.6, far), q.y + 20], min: 1.5, max: 2 }; };

  /** The key board's hooks and their keys (the plan's spare beds), the key in the air, the plan slip and the inspector's stamp. */
  function props(sx: CanvasRenderingContext2D) {
    const kb = A.keys as number[] | undefined; if (!kb) return;
    const Q = quad(kb).map((p) => P(p)) as [number, number][], hw = Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), s = Math.max(2.5, hw / 13);
    const hook = (j: number) => bil(Q, (j % 6 + 0.5) / 6, j < 6 ? 0.14 : 0.6);
    // (an empty board stays empty until the inspector has passed the new plan)
    const v = sim.view(), busy = !!last && run.busy, waiting = busy && !last!.had && !last!.out;
    const fly = busy ? last!.fly : -1, shown = Math.min(HOOKS, waiting ? 0 : v.keys);
    for (let j = 0; j < shown; j++) { const [X, Y] = hook(j); key(sx, X, Y, s); }
    const cn = A.counter as number[] | undefined;
    if (fly >= 0 && cn) { const [X0, Y0] = hook(Math.min(HOOKS - 1, v.keys)), [X1, Y1] = P(cn), e = fly * fly * (3 - 2 * fly); key(sx, X0 + (X1 - X0) * e, Y0 + (Y1 - Y0) * e - Math.sin(fly * Math.PI) * s * 4, s * 1.2); }
    // the plan slip, pencilled at the desk and carried along the counter to the booth
    const dk = A.desk as number[] | undefined, bo = A.booth as number[] | undefined;
    if (busy && last!.slip >= 0 && dk && bo) { const [X0, Y0] = P([dk[0], dk[1] - dk[2] * 0.6]), [X1, Y1] = P(bo), e = last!.slip, X = X0 + (X1 - X0) * e, Y = Y0 + (Y1 - Y0) * e - Math.sin(e * Math.PI) * s * 10;
      sx.save(); sx.translate(X, Y); sx.rotate(-0.15 + e * 0.3); sx.fillStyle = C.paper; sx.fillRect(-s * 2, -s * 1.4, s * 4, s * 2.8); sx.fillStyle = C.ink; for (let r = 0; r < 3; r++) sx.fillRect(-s * 1.5, -s * 0.9 + r * s * 0.8, s * (2.4 - r * 0.5), s * 0.25); sx.restore(); }
    // the stamp: a round green PASSED mark pressed on the plan at the booth window
    if (busy && last!.stamp >= 0 && bo) { const [X, Y] = P(bo), e = last!.stamp, r = s * (3.2 + 1.2 * (1 - Math.min(1, e * 3)));
      sx.save(); sx.globalAlpha = Math.min(1, e * 4); sx.fillStyle = C.paper; sx.fillRect(X - s * 2.6, Y - s * 2.2, s * 5.2, s * 4.4); sx.strokeStyle = GREEN; sx.lineWidth = Math.max(1.2, s * 0.35); sx.beginPath(); sx.arc(X, Y, r * 0.6, 0, 7); sx.stroke();
      sx.beginPath(); sx.moveTo(X - r * 0.32, Y); sx.lineTo(X - r * 0.08, Y + r * 0.26); sx.lineTo(X + r * 0.36, Y - r * 0.28); sx.stroke(); sx.restore(); }
  }

  // the still frames: at the reception window, the key board behind the manager (keys, or none); the key handed over (or, with none,
  // the inspector's stamp on the new plan and a window lit); at the lodge door with his key
  function frame(x: CanvasRenderingContext2D, i: number, w: number, hgt: number) {
    const out = last?.out ?? (sim.view().keys > 0 ? 'key' : 'opened'), u = hgt / 160, font = getComputedStyle(document.documentElement).getPropertyValue('--f-body').trim() || 'sans-serif';
    x.fillStyle = '#7FA69A'; x.fillRect(0, 0, w, hgt); x.fillStyle = '#5E7F78'; x.fillRect(0, hgt * 0.8, w, hgt * 0.2);
    // the reception window: the board with its hooks, the manager at the desk
    const rx = w * 0.06, rw = w * 0.5, top = hgt * 0.16, sill = hgt * 0.6;
    x.fillStyle = '#D9C493'; x.fillRect(rx, top, rw, sill - top); x.fillStyle = '#4A3E28'; x.fillRect(rx + rw * 0.06, top + hgt * 0.06, rw * 0.36, hgt * 0.2);
    const keys = i === 0 ? (out === 'key' ? 3 : 0) : i === 1 ? (out === 'key' ? 2 : out === 'opened' ? 1 : 0) : out === 'key' ? 2 : out === 'opened' ? 0 : 0;
    for (let j = 0; j < 6; j++) { const kx = rx + rw * 0.06 + (j + 0.5) * (rw * 0.36) / 6, ky = top + hgt * 0.09; x.fillStyle = BRASS; x.beginPath(); x.arc(kx, ky, 1.6 * u, 0, 7); x.fill(); if (j < keys) key(x, kx, ky, 5 * u); }
    person(x, rx + rw * 0.62, sill + hgt * 0.04, hgt * 0.42, { kind: 'jacket', pose: 'stand', face: 1, cloth: C.paper, cloth2: '#5E2A2A', skin: '#7A5236', t: 0 });
    x.fillStyle = '#6E5A33'; x.fillRect(rx, sill, rw, hgt * 0.8 - sill);
    // the booth and its stamp (no key on the board: a new plan, passed)
    if (i === 1 && out === 'opened') { x.fillStyle = '#7B1F24'; x.fillRect(w * 0.64, hgt * 0.3, w * 0.14, hgt * 0.5); x.fillStyle = C.paper; x.fillRect(w * 0.655, hgt * 0.36, w * 0.11, hgt * 0.14);
      x.strokeStyle = GREEN; x.lineWidth = 2 * u; x.beginPath(); x.arc(w * 0.71, hgt * 0.43, 7 * u, 0, 7); x.stroke(); x.fillStyle = '#CDAE62'; x.fillRect(w * 0.84, hgt * 0.06, w * 0.1, hgt * 0.12); }
    const who = last?.who ?? 0, H = hgt * 0.55, px = i === 2 ? w * 0.86 : rx + rw + H * 0.15;
    const dress: Who = who === 0 ? { kind: 'jacket', cloth: '#E1E3D4', cloth2: '#2B3A44', skin: '#86603F' } : who === 1 ? { kind: 'sari', cloth: '#7B1F24', cloth2: BRASS, skin: '#5C3D2A' } : { kind: 'shirt', cloth: '#D9CDA8', cloth2: '#26343A', skin: '#7A5236' };
    if (i === 2 && out !== 'full') { x.fillStyle = '#D9C493'; x.fillRect(w * 0.8, hgt * 0.3, w * 0.12, hgt * 0.5); }
    person(x, px, hgt * 0.94, H, { ...dress, pose: 'stand', face: i === 2 && out !== 'full' ? 1 : -1, chit: i >= 1 && out !== 'full' ? BRASS : undefined, t: 0 });
    if (i === 2) { const t = out === 'key' ? copy.stamps.key : out === 'opened' ? copy.stamps.opened : copy.stamps.full; x.font = `700 ${(13 * u).toFixed(1)}px ${font}`; const m = x.measureText(t).width + 10 * u;
      x.fillStyle = '#E9ECE0'; x.fillRect(w * 0.3 - m / 2, hgt * 0.08, m, 18 * u); x.fillStyle = out === 'full' ? '#7B1F24' : GREEN; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, w * 0.3, hgt * 0.08 + 9 * u); x.textAlign = 'left'; }
  }

  /** The desk and the booth, for the caption to keep clear of (the manager, his key board, the inspector). */
  const avoid = () => { const s = stage(), an = (drawing() ? A : s?.vr?.anchors ?? {}) as Record<string, unknown>, p: P = drawing() ? P : (pt) => s!.map.p(pt) as [number, number];
    const kb = an.keys as number[] | undefined, cn = an.counter as number[] | undefined, bo = an.booth as number[] | undefined; if (!kb || !cn || !s?.map) return [];
    const [x0, y0] = p([kb[0], kb[1]]), [x1, y1] = p([cn[0], cn[1] + 30]), out = [[x0, y0, x1, y1]];
    if (bo) { const [bx, by] = p(bo), r = (x1 - x0) * 0.25; out.push([bx - r, by - r * 1.4, bx + r, by + r * 2.2]); }
    return out; };
  // (a street guest given a room since his button was last moved has gone in: he can no longer be called on)
  const can = (id: number) => id < SID || taken.has(id) || (seen.has(id - SID) && sim.inStreet(id - SID));
  // a walker up the street the visitor's pointer or focus rests on: the street holds him (lib/fleetright-sim pause)
  let stopped = -1, stoppedAt = 0;
  const pause = (id: number | null) => { const g = id !== null && id >= SID && !taken.has(id) ? id - SID : -1; stopped = g; stoppedAt = now; sim.pause(g >= 0 ? g : null); };
  const cast: Cast = { actors, lamp: (id) => { lampId = id ?? -1; }, hold: () => {}, pause, fields: [], scene: (id) => scene(id), frames: 3, frame, shot, avoid, can };

  return {
    run, cast, get last() { return last; },
    /** Before the people: a scene moves on; the lamp's pool at the feet of the one under it. */
    begin(sx: CanvasRenderingContext2D, anchors0: Record<string, unknown>, p: P, kk: number, dt: number, t: number) {
      A = anchors0; P = p; k = kk; now = t; still = reduced(); painted = performance.now(); run.tick(dt);
      const a = drawn.get(lampId); if (a) { sx.globalAlpha = 0.45; sx.fillStyle = '#F0DC98'; sx.beginPath(); sx.ellipse(a.x, a.y, a.h * 0.32, a.h * 0.07, 0, 0, 7); sx.fill(); sx.globalAlpha = 1; }
      drawn.clear(); seen = seen1; seen1 = new Map();
      // the street's guests taken into a scene, drawn by the cast
      for (const [i, a] of taken) { const r = this.each(a, i, {}); if (r.hide || r.alpha === 0) continue; const [X, Y] = P([a.x + (r.dx ?? 0), a.y]);
        sx.save(); if (r.alpha !== undefined) sx.globalAlpha = r.alpha; figure(sx, anchors0.figures as Figs, a.fig, X, Y, a.h * k, { kind: a.kind, pose: a.pose, face: a.face, cloth: a.cloth, cloth2: a.cloth2, skin: a.skin, t, seed: i, ...r }); sx.restore(); }
    },
    /** A guest in the street, as the painter draws him (image px): hidden once taken into a scene; else the cue's rim and gesture. */
    street(gid: number, x: number, y: number, h: number, walking: boolean, dress: Who): Over {
      seen1.set(gid, { x, y, h, walking, dress }); if (taken.has(SID + gid)) return { hide: true };
      // (stopped for the visitor: he waits where he is, glancing up the street and hitching his bag)
      return stopped === gid ? { ...beckon(cast.beck, SID + gid, -1), ...idle(now - stoppedAt) } : beckon(cast.beck, SID + gid, -1);
    },
    /** Each traveller as the room has him, waiting with his bag (a glance up the street now and then), with the scene's part on top. */
    each(a: Anchor, i: number, o: Over | void): Over {
      const base: Over = { ...(o ?? {}) }; if (!a.role?.startsWith('queue.') && a.role !== 'street') return base;
      const act = acts.get(i);
      if (!act && !still && a.role !== 'street') { base.dx = 1.5 * Math.sin(now * 0.45 + i * 2.3); if ((now + i * 5.1) % 12 < 1.4) base.face = 1; }
      // back in his place a while after going in: fading in
      if (!act && last?.q === i && last.back > 0) { const e = clamp((now - last.back - 2) / 0.8); base.alpha = e; if (e >= 1) last.back = -1; }
      const r: Over = act ? { ...base, ...act, dx: (base.dx ?? 0) + (act.dx ?? 0), alpha: Math.min(base.alpha ?? 1, act.alpha ?? 1) } : base;
      if (!r.hide && (r.alpha ?? 1) > 0.6) { const [X, Y] = P([a.x + (r.dx ?? 0), a.y]); drawn.set(i, { id: i, x: X, y: Y, h: a.h * k, vars: wordsOf(a, i), role: a.role === 'street' ? 'street' : undefined }); }
      if (!act) Object.assign(r, beckon(cast.beck, i, r.face ?? a.face ?? 1)); // (the cue where nothing hovers)
      (window as unknown as { __frCast?: unknown }).__frCast = { acts, drawn, last };
      return r;
    },
    /** After them: the key board, the key in the air, the slip and the stamp. */
    front(sx: CanvasRenderingContext2D) { props(sx); },
    UI: () => <CastUI id={ID} copy={copy} cast={cast} run={run} live={() => !reduced() && drawing()} />,
  };
}
export type CastFR = ReturnType<typeof createCast>;
