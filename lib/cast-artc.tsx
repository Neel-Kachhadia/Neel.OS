'use client';
/**
 * Case 1's cast (lib/cast): the street outside the telegraph exchange and the people in A2's queue a visitor can call on. Pressed,
 * one steps up and hands in a telegram form, and the scene plays out the way the room is set (its own switches):
 *  - A2 healthy: A2's clerk takes the form and sends it at once.
 *  - A2 stalled, copies on (hedging): the form waits on A2's sill; the routing boy runs up, makes a carbon copy, runs it to A3, whose
 *    clerk sends it first; the boy runs back and puts A2's copy on the spike (the losing attempt, cancelled).
 *  - A2 stalled, copies off: the form waits in A2's pile; he checks his watch.
 * No figures in the scene (they live on the cards). The atmosphere: the queue shuffles and checks pocket watches, a tea boy goes by
 * with his glasses, a newsboy calls the evening paper, now and then a cyclist rides past, pigeons on the awnings. Loaded with
 * lib/cast as the room is reached, never on first load.
 *
 * two-stories: everyone here is drawn by lib/people (illustrated, with physics), registered as this chunk loads. Story 2's people
 * (Mumbai today: the cooks at their windows, riders waiting at the slow kitchen, one leaving with the meal, the office worker
 * watching both apps) idle on the reveal while it shows. The Investigator walks in and stays by the exchange with his case file and
 * lamp; pressed, he raises the lamp onto A2's window and opens his notebook (one finding, one figure, the case file).
 */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { person, crowd, useDrawn, C, STRIDE, hash, type Who, type Anchor, type Drawn } from './sprites';
import { drawPerson, tune } from './people';
import { Segs, Source } from '@/components/Segs';
import type { Seg } from '@/content/artc';
import { CastUI, player, beckon, type Actor, type Cast, type CastCopy, type Scene } from './cast';
import type { createSim } from './artc-sim';
import { engine } from './engine';

type Sim = ReturnType<typeof createSim>; type P = (p: number[]) => [number, number];
type Over = Partial<Who> & { dx?: number; alpha?: number; hide?: boolean };
export type Outcome = 'healthy' | 'hedged' | 'waits';
const ID = 'artc', CARBON = '#B4C4CF', TEA = '#9A6432';
const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
// ---- the idle people's bitmaps ----
/**
 * The illustrated people are costly (~0.3-0.6 ms each). Someone idle (not walking, writing or fading, with an id) is drawn into his
 * own bitmap and the bitmap is put on the canvas; he is redrawn on his turn (one frame in REFRESH, staggered across people, his
 * cloth's physics given the time since) so he still breathes and his cloth still settles, and at once when his pose, place, size or
 * the camera changes. Moving people are drawn live every frame.
 */
const REFRESH = 6;
type Cache = { c: OffscreenCanvas | HTMLCanvasElement; key: string; /** his slot */ age: number; dt: number; r: Drawn; ox: number; oy: number; seen: number };
const CACHE = new Map<string, Cache>();
/** Each person's fixed turn among the REFRESH frames (a string hash of his id), so the redraws spread evenly over the frames. */
const slotOf = (id: string) => { let h = 2166136261; for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619); return (h >>> 0) % REFRESH; };
let frameNo = 0, lastNow = -1;
const canCache = typeof OffscreenCanvas !== 'undefined' || typeof document !== 'undefined';
type Draw = (x: CanvasRenderingContext2D, X: number, Y: number, h: number, w: Who) => Drawn;
function cached(draw: Draw, x: CanvasRenderingContext2D, X: number, Y: number, h: number, w: Who): Drawn {
  const t = x.getTransform(), idle = w.id && w.pose !== 'walk' && !(w.gait && w.gait > 0) && !w.scribble && !w.mouth && ((w as { alpha?: number }).alpha ?? 1) >= 1 && !(x as unknown as { __rec?: string }).__rec;
  if (!idle || !canCache || t.b || t.c) return draw(x, X, Y, h, w);
  const now = performance.now(); if (now !== lastNow) { lastNow = now; frameNo++; }
  const id = w.id + (w.mono ? '/' + w.mono : ''), q = (v: number | undefined, k: number) => Math.round((v ?? 0) * k);
  // where he lands in device px (the box round him: arms raised, a hat, a held phone, his shadow)
  const L = t.a * (X - h * 0.8) + t.e, T = t.d * (Y - h * 1.38) + t.f, Wd = Math.ceil(Math.abs(t.a) * h * 1.6) + 2, Hd = Math.ceil(Math.abs(t.d) * h * 1.5) + 2;
  const key = [q(t.a, 1e3), q(t.d, 1e3), q(L, 2), q(T, 2), q(h, 4), w.pose, w.face, w.hold, q(w.look, 10), q(w.lean, 50), w.grip ? w.grip.map((v) => Math.round(v)).join(',') : '', w.box, w.pad, w.chit, w.rim ? q(w.rim, 10) : 0, x.globalAlpha.toFixed(2)].join('|');
  let e = CACHE.get(id);
  if (e && e.key === key && (frameNo + e.age) % REFRESH !== 0) { e.dt += w.dt ?? 0; e.seen = frameNo; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(e.c, e.ox, e.oy); x.restore(); return e.r; }
  if (!e) { e = { c: typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(Wd, Hd) : Object.assign(document.createElement('canvas'), { width: Wd, height: Hd }), key: '', age: slotOf(id), dt: 0, r: { near: [0, 0], far: [0, 0], papers: [] }, ox: 0, oy: 0, seen: 0 }; CACHE.set(id, e); }
  if (e.c.width < Wd || e.c.height < Hd) { e.c.width = Math.max(e.c.width, Wd); e.c.height = Math.max(e.c.height, Hd); }
  const o = e.c.getContext('2d') as CanvasRenderingContext2D; o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, e.c.width, e.c.height);
  const ox = Math.floor(L), oy = Math.floor(T); o.setTransform(t.a, 0, 0, t.d, t.e - ox, t.f - oy); o.globalAlpha = 1;
  e.r = draw(o, X, Y, h, { ...w, dt: (w.dt ?? 0) + e.dt }); e.dt = 0; e.key = key; e.ox = ox; e.oy = oy; e.seen = frameNo;
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(e.c, ox, oy); x.restore();
  if (CACHE.size > 120) for (const [k, v] of CACHE) if (frameNo - v.seen > 600) CACHE.delete(k); // people long off screen
  return e.r;
}
/** The painter a room registers (lib/sprites useDrawn), with the cache in front of it. */
export const withCache = (draw: Draw): Draw => (x, X, Y, h, w) => cached(draw, x, X, Y, h, w);

useDrawn(withCache(drawPerson));
const ease = (u: number) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
export type InvCopy = { label: string; finding: Seg[]; cls: string; link: { href: string; text: string }; close: string };

export function createCast({ sim, copy, inv }: { sim: Sim; copy: CastCopy & { lines: Record<Outcome, [string, string, string]> }; inv?: InvCopy }) {
  const run = player();
  let warm = false, painted = 0, lampId = -1, P: P = () => [0, 0], k = 1, A: Record<string, unknown> = {}, now = 0, still = false, dt = 0;
  /** the Investigator: where he stands (stage px, set each frame), when he walked in, the lamp raised (0..1), the notebook, a nod */
  const inv0 = { x: 0, y: 0, h: 0, at: -1, raise: 0, open: false, nod: -99, tried: false, busy: false, seen: false };
  /** the queue as drawn this frame (stage px) */
  const drawn = new Map<number, Actor>();
  /** per person, while a scene plays: offsets from where the room puts him (dx, image px) and his pose */
  const acts = new Map<number, Over>();
  /** the form and its carbon copy, where they lie: in a hand (drawn with him), on A2's sill, on the spike, gone */
  const lie = { form: 'none' as 'none' | 'sill' | 'pile' | 'spike', back: -1, backAt: 0 };
  let last: { q: number; out: Outcome } | null = null;
  const reduced = () => document.documentElement.classList.contains('rm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = () => engine.stages.find((x) => x.scene === ID);
  const drawing = () => document.documentElement.dataset.tier !== 'lite' && performance.now() - painted < 1500;
  const people = (a: Record<string, unknown> = A) => (a.people as Anchor[] | undefined) ?? [];
  const sill = (c: number, a: Record<string, unknown> = A) => (a[`sill.A${c}`] as number[] | undefined) ?? [0, 0, 100];
  const role = (r: string) => people().findIndex((p) => p.role === r);

  /** The people in the queue as drawn (or, before the street is drawn and on the Still tier, as painted). */
  function actors(): Actor[] {
    const s = stage(); if (!s?.map || s.map.w <= 1) return [];
    if (drawing()) return [...drawn.values()];
    return people(s.vr?.anchors).map((a, i) => ({ a, i })).filter(({ a }) => a.role?.startsWith('queue.')).map(({ a, i }) => { const [X, Y] = s.map.p([a.x, a.y]); return { id: i, x: X, y: Y, h: a.h * s.map.k }; });
  }

  function scene(qi: number): Scene {
    // (on the Still tier nothing is painted: the painting's own anchors and map)
    const s0 = stage(); if (!A.people && s0?.vr?.anchors) { A = s0.vr.anchors; const mp = s0.map; P = (p) => mp.p(p); k = mp.k; }
    const ps = people(), q = ps[qi], st = sim.state, out: Outcome = !st.stalled ? 'healthy' : st.hedging ? 'hedged' : 'waits';
    const [w2x, w2y, w2w] = sill(2), [w3x, w3y, w3w] = sill(3), bi = role('boy'), c2 = role('clerk.A2'), c3 = role('clerk.A3'), boy = ps[bi];
    const me = (last = { q: qi, out });
    // he steps up to the window (the one at the front is there already), the boy's two runs (image px, from where each stands)
    const tx = Math.min(q.x, w2x + w2w * 0.24) - q.x, b1 = boy ? w2x + w2w * 0.42 - boy.x : 0, b2 = boy ? w3x - w3w * 0.02 - boy.x : 0;
    const qa: Over = { chit: C.paper }, ba: Over = {}, ca2: Over = {}, ca3: Over = {};
    acts.set(qi, qa); if (boy) acts.set(bi, ba); acts.set(c2, ca2); acts.set(c3, ca3); lie.form = 'none';
    const grip = (x: number, y: number): [number, number] => P([x, y]);
    const walk = (o: Over, from: number, to: number, e: number, h: number) => { const d = to - from; Object.assign(o, { dx: from + d * e, pose: e > 0 && e < 1 ? 'walk' : 'stand', gait: e > 0 && e < 1 ? 1 : 0, phase: Math.abs(d * e) / (STRIDE * h), face: Math.sign(d) || o.face }); };
    const beats: Scene['beats'] = [
      // he steps up with his form and puts it on A2's sill
      [0.2, 1.2, (e) => { if (Math.abs(tx) > 2) walk(qa, 0, tx, e, q.h); }],
      [1.2, 1.8, (e) => Object.assign(qa, { dx: tx, pose: 'stand', face: -1, gait: 0, grip: e < 1 ? grip(w2x + w2w * 0.08, w2y - 3) : undefined, lean: 0.12 * Math.sin(e * Math.PI) })],
    ];
    const cues: Scene['cues'] = [[0, () => engine.push(ID, 'sill.A2', 0.1)], [1.8, () => { qa.chit = undefined; lie.form = 'sill'; }]];
    let len = 4.2;
    if (out !== 'waits') beats.push([2.4, 3.8, (e) => { walk(qa, tx, tx + 160, e, q.h); qa.face = 1; qa.alpha = 1 - clamp((e - 0.5) * 2); }]);
    if (out === 'healthy') {
      // A2's clerk takes it and taps it out
      beats.push([1.9, 2.5, (e) => Object.assign(ca2, { grip: e < 1 ? grip(w2x + w2w * 0.08, w2y - 3) : undefined, lean: 0.2 * e })],
        [2.5, 3.6, (e) => Object.assign(ca2, { grip: undefined, pad: e < 1 ? C.paper : undefined, scribble: e < 1 ? 1 : 0, lean: 0.2 * (1 - e) })]);
      cues.push([2.5, () => { lie.form = 'none'; }]);
    } else if (out === 'hedged') {
      // the routing boy runs up, makes a carbon copy, runs it to A3; A3 sends first; the boy spikes A2's copy and goes back to his post
      const bh = boy?.h ?? 80;
      beats.push([2.0, 3.0, (e) => walk(ba, 0, b1, e, bh)],
        [3.0, 3.5, (e) => Object.assign(ba, { pose: 'stand', gait: 0, face: -1, grip: e < 1 ? grip(w2x + w2w * 0.12, w2y - 3) : undefined, chit: e > 0.6 ? CARBON : undefined })],
        [3.5, 4.5, (e) => { walk(ba, b1, b2, e, bh); ba.grip = undefined; }],
        // (a beat keeps applying once past, so the copy leaves his hand here, as A3's clerk takes it: never in two hands)
        [4.5, 5.0, (e) => { Object.assign(ba, { pose: 'stand', gait: 0, face: 1, grip: e < 1 ? grip(w3x - w3w * 0.1, w3y - 3) : undefined, chit: e < 1 ? CARBON : undefined }); Object.assign(ca3, { grip: e < 1 ? grip(w3x - w3w * 0.12, w3y - 3) : undefined, lean: 0.18 * e }); }],
        [5.0, 5.8, (e) => Object.assign(ca3, { grip: undefined, chit: e < 0.5 ? CARBON : undefined, pad: e < 1 ? C.paper : undefined, scribble: e < 1 ? 1 : 0, lean: 0.18 * (1 - e) })],
        [5.8, 6.6, (e) => { walk(ba, b2, b1, e, bh); ba.chit = undefined; }],
        [6.6, 7.0, (e) => Object.assign(ba, { pose: 'stand', gait: 0, face: -1, grip: e < 1 ? grip(w2x - w2w * 0.36, w2y - 6) : undefined })],
        [7.0, 8.0, (e) => walk(ba, b1, 0, e, bh)]);
      cues.push([3.5, () => engine.push(ID, 'sill.A3', 0.08)], [5.0, () => { ba.chit = undefined; }], [6.9, () => { lie.form = 'spike'; }]);
      len = 8.2;
    } else {
      // copies off: it goes on A2's pile; he waits, and checks his watch
      beats.push([2.0, 5.0, (e) => Object.assign(qa, { pose: e > 0.15 && e < 0.9 ? 'watch' : 'stand', face: -1 })]);
      cues.push([2.6, () => { lie.form = 'pile'; }]);
      len = 5.2;
    }
    const L = copy.lines[out];
    return {
      vars: { f0: L[0], f1: L[1], f2: L[2] }, beats, cues, len, max: len + 2,
      caption: () => out, fallback: () => out,
      reset: () => { acts.clear(); lie.form = 'none'; if (out !== 'waits') { lie.back = qi; lie.backAt = now; } void me; },
    };
  }

  // the still frames: the form handed in; then what became of it (the copy run to A3, A2 sending it, or the pile); then the end
  function frame(x: CanvasRenderingContext2D, i: number, w: number, hgt: number) {
    const out = last?.out ?? 'hedged', Y = hgt * 0.9, H = hgt * 0.5, font = getComputedStyle(document.documentElement).getPropertyValue('--f-body').trim() || 'sans-serif';
    x.fillStyle = '#C9BE96'; x.fillRect(0, 0, w, hgt); x.fillStyle = '#D9D4BC'; x.fillRect(0, Y - 6, w, hgt - Y + 6);
    const counter = (cx: number, label: string, clerk: Who | null) => {
      const ww = w * 0.3, top = hgt * 0.22, sy = hgt * 0.58;
      x.fillStyle = '#2E4A4F'; x.fillRect(cx - ww / 2, top, ww, sy - top);
      if (clerk) person(x, cx, sy + H * 0.36, H * 0.62, { drawn: true, kind: 'shirt', pose: 'sit', face: -1, cloth: '#9eb3aa', cloth2: '#1f4b55', skin: '#5C3D2A', seat: false, t: 0, ...clerk });
      x.fillStyle = '#C6B27A'; x.fillRect(cx - ww / 2, sy, ww, hgt * 0.05); x.fillStyle = '#B7A98A'; x.fillRect(cx - ww / 2, sy + hgt * 0.05, ww, Y - 6 - sy - hgt * 0.05);
      for (let s = 0; s < 6; s++) { x.fillStyle = s % 2 ? C.paper : C.ox; x.fillRect(cx - ww / 2 - 4 + (s * (ww + 8)) / 6, top - hgt * 0.075, (ww + 8) / 6, hgt * 0.075); }
      const u = hgt / 160; x.fillStyle = '#C6B27A'; x.fillRect(cx - 12 * u, top - 26 * u, 24 * u, 13 * u); x.fillStyle = C.ink; x.font = `600 ${(10 * u).toFixed(1)}px ${font}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(label, cx, top - 19 * u); x.textAlign = 'left'; // (the card's size: 240 x 160 at least)
      return sy;
    };
    const sheet = (X: number, Y2: number, col = C.paper, a = 0) => { x.save(); x.translate(X, Y2); x.rotate(a); x.fillStyle = col; x.fillRect(-7, -5, 14, 10); x.fillStyle = C.ox; x.fillRect(-5, -2, 10, 1.4); x.restore(); };
    const caller: Who = { drawn: true, kind: 'kurta', cloth: '#D8CFB4', cloth2: '#6B5B43', skin: '#7A5236', hat: 'gandhi', face: -1, t: 0 };
    const runner: Who = { drawn: true, kind: 'boy', cloth: '#C9B98F', cloth2: '#3E4F49', skin: '#6B4630', t: 0 };
    if (i === 0) { const sy = counter(w * 0.36, 'A2', out === 'healthy' ? {} : { pose: 'buried' }); person(x, w * 0.62, Y, H, { ...caller, grip: [w * 0.44, sy - 2], chit: C.paper }); return; }
    if (out === 'healthy') { const sy = counter(w * 0.36, 'A2', i === 1 ? { pad: C.paper, scribble: 1, lean: 0.2 } : {}); if (i === 1) sheet(w * 0.4, sy - 3); person(x, w * (i === 1 ? 0.7 : 0.86), Y, H, { ...caller, face: 1, pose: 'walk', phase: 0.3 }); return; }
    if (out === 'waits') { const sy = counter(w * 0.36, 'A2', { pose: 'buried' }); for (let n = 0; n < (i === 1 ? 6 : 11); n++) sheet(w * 0.3 + (n % 5) * 7, sy - 3 - Math.floor(n / 5) * 4, C.paper, (hash(n) - 0.5) * 0.8); person(x, w * 0.66, Y, H, { ...caller, pose: 'watch' }); return; }
    const sy = counter(w * 0.24, 'A2', { pose: 'buried' }); counter(w * 0.76, 'A3', i === 2 ? { pad: C.paper, scribble: 1, lean: 0.2 } : {});
    // the spike beside A2's window, with A2's copy on it at the end
    x.fillStyle = '#5A4528'; x.fillRect(w * 0.06, sy - 4, 10, 4); x.fillStyle = C.ink; x.fillRect(w * 0.06 + 4.4, sy - 20, 1.4, 16); if (i === 2) sheet(w * 0.06 + 5, sy - 12, C.paper, 0.2); else sheet(w * 0.28, sy - 3);
    if (i === 1) person(x, w * 0.5, Y, H * 0.85, { ...runner, pose: 'walk', phase: 0.25, face: 1, chit: CARBON });
    else person(x, w * 0.36, Y, H * 0.85, runner);
  }

  // the scene is small at the street's distance: the camera pushes in on A2 and A3 and the queue (about 2x at 1440; on a phone,
  // whose camera frames them already, a little)
  const shot = () => { if (!A['sill.A2']) return null; const [x2, y2, w2] = sill(2), [x3, , w3] = sill(3);
    return { box: [x2 - w2 * 0.62, y2 - 95, x3 + w3 * 0.62, y2 + 90], min: 1.35, max: 2 }; };
  const cast: Cast = { actors, lamp: (id) => { lampId = id ?? -1; }, hold: () => {}, fields: [], scene: (id) => scene(id), frames: 3, frame, shot };

  /** The street's extras: a tea boy, a newsboy, a cyclist on the road, pigeons on the awnings (reduced motion: they keep still). */
  function extras(sx: CanvasRenderingContext2D) {
    const ps = people(), qs = ps.filter((p) => p.role?.startsWith('queue.')), far = qs[3] ?? ps[0], near = qs[qs.length - 1] ?? ps[0]; if (!far || !near) return;
    const crop = ((stage()?.vr as { crop?: number[] } | undefined)?.crop) ?? [0, 0, 1440, 900], W = crop[2], x0 = crop[0];
    const T = still ? 9 : now;
    // the tea boy: across the pavement and back, stopping by the queue with his glasses
    { const h = far.h * 0.82, y = far.y + (near.y - far.y) * 0.55, span = W + 160, per = 46, pause = 0.12, f = Math.max(0.1, Math.min(0.9, (near.x + near.h * 0.7 - (x0 - 80)) / span));
      const u = (T / per) % 1, go = 1 - pause, at = u < f * go ? u / go : u < f * go + pause ? f : (u - pause) / go, walking = !still && !(u >= f * go && u < f * go + pause);
      const X = x0 - 80 + span * at, [X2, Y2] = P([X, y]);
      person(sx, X2, Y2, h * k, { kind: 'boy', pose: walking ? 'walk' : 'stand', phase: X / (STRIDE * h), gait: walking ? 1 : 0, face: walking ? 1 : -1, cloth: '#D9CFB0', cloth2: '#5B4A33', skin: '#6B4630', t: T, seed: 41, hold: 'tray', drawn: true, id: 'artc.tea', dt }); void TEA; }
    // the newsboy: the other way, the evening paper held up, calling it
    { const h = near.h * 0.66, y = near.y + near.h * 0.12, span = W + 200, per = 58, u = ((T + 21) / per) % 1, X = x0 + W + 100 - u * span, [X2, Y2] = P([X, y]);
      person(sx, X2, Y2, h * k, { kind: 'boy', pose: still ? 'stand' : 'walk', phase: (u * span) / (STRIDE * h), face: -1, cloth: '#B9C3B3', cloth2: '#3D3A33', skin: '#5C3D2A', chit: C.paper, mouth: !still && (T % 3.2) < 0.7 ? 0.7 : 0, t: T, seed: 57, drawn: true, id: 'artc.news', dt }); }
    // the cyclist: now and then along the road
    if (!still) { const per = 31, u = ((T + 9) % per) / 6; if (u < 1) { const h = near.h * 0.92, y = crop[1] + crop[3] * 0.97, X = x0 - 120 + u * (W + 240), [X2, Y2] = P([X, y]), H = h * k, r = H * 0.2, a = (u * (W + 240) * k) / r;
      sx.strokeStyle = C.ink; sx.lineWidth = Math.max(1, H * 0.018);
      for (const wx of [X2 - H * 0.3, X2 + H * 0.3]) { sx.beginPath(); sx.arc(wx, Y2 - r, r, 0, 7); sx.stroke(); for (let sp = 0; sp < 3; sp++) { const b = a + (sp * Math.PI) / 3; sx.beginPath(); sx.moveTo(wx - Math.cos(b) * r, Y2 - r - Math.sin(b) * r); sx.lineTo(wx + Math.cos(b) * r, Y2 - r + Math.sin(b) * r); sx.stroke(); } }
      sx.beginPath(); sx.moveTo(X2 - H * 0.3, Y2 - r); sx.lineTo(X2 - H * 0.05, Y2 - H * 0.5); sx.lineTo(X2 + H * 0.22, Y2 - H * 0.52); sx.lineTo(X2 + H * 0.3, Y2 - r); sx.moveTo(X2 - H * 0.05, Y2 - H * 0.5); sx.lineTo(X2 + 0.0, Y2 - r); sx.lineTo(X2 + H * 0.22, Y2 - H * 0.52); sx.moveTo(X2 + H * 0.22, Y2 - H * 0.52); sx.lineTo(X2 + H * 0.24, Y2 - H * 0.62); sx.stroke();
      person(sx, X2 - H * 0.04, Y2 - H * 0.12, H * 0.98, { kind: 'shirt', pose: 'sit', seat: false, face: 1, cloth: '#E1E3D4', cloth2: '#2F4A45', skin: '#7A5236', hat: 'gandhi', grip: [X2 + H * 0.22, Y2 - H * 0.62], lean: 0.25, t: T, seed: 73, drawn: true }); } }
    // pigeons on the awnings: pecking at the ridge; now and then one flutters up and settles again
    for (let c = 1; c <= 3; c++) { const [ax, ay, aw] = sill(c), top = ay - Math.min(70, aw * 0.5) - 1;
      for (let n = 0; n < 2 + (c === 2 ? 1 : 0); n++) { const id = c * 7 + n, f = hash(id, 3) > 0.5 ? 1 : -1, cyc = 9 + hash(id, 5) * 8, ph = ((T + hash(id, 9) * cyc) % cyc) / cyc, fly = !still && ph > 0.9 ? Math.sin(((ph - 0.9) / 0.1) * Math.PI) : 0;
        const [X, Y] = P([ax + (hash(id) - 0.5) * aw * 0.95, top]), s = Math.max(2.2, aw * k * 0.028), peck = !still && (T * 1.3 + id) % 2.6 < 0.3 ? 1 : 0, yy = Y - fly * s * 9;
        sx.fillStyle = '#5E6B6E'; sx.beginPath(); sx.ellipse(X, yy - s, s * 1.5, s * 0.95, 0, 0, 7); sx.fill(); sx.beginPath(); sx.moveTo(X - f * s * 1.2, yy - s * 1.2); sx.lineTo(X - f * s * 2.6, yy - s * 0.9); sx.lineTo(X - f * s * 1.2, yy - s * 0.4); sx.fill();
        sx.fillStyle = '#3E4A4C'; sx.beginPath(); sx.arc(X + f * s * (1.4 + peck * 0.3), yy - s * (1.9 - peck * 1.1), s * 0.7, 0, 7); sx.fill(); sx.fillStyle = '#A9853F'; sx.fillRect(X + f * s * (2.0 + peck * 0.3) - (f < 0 ? s * 0.5 : 0), yy - s * (2.0 - peck * 1.1), s * 0.5, s * 0.3);
        if (fly > 0.05) { sx.fillStyle = '#7C898B'; const wv = Math.sin(T * 30 + id) * s * 1.6; sx.beginPath(); sx.moveTo(X - s, yy - s); sx.lineTo(X, yy - s - wv - s); sx.lineTo(X + s, yy - s); sx.fill(); } } }
  }

  /** The Investigator: walks in from the left (the tram's side of the street) the first time the room is drawn and stays between A1
   *  and A2; lamp down, case file under his arm. Pressed: the lamp comes up onto A2's window and the notebook opens. After a scene he
   *  nods and scribbles; while the room is untried he glances now and then toward the queue's first action (J01). */
  function investigator(sx: CanvasRenderingContext2D) {
    const [x1, y1, w1] = sill(1), [x2] = sill(2), q0 = people().find((p) => p.role === 'queue.1'); if (!q0) return;
    const hx = x1 + (x2 - x1) * 0.56, hy = Math.max(y1, q0.y) + 10, h = q0.h * 1.12; void w1;
    if (inv0.at < 0) inv0.at = still ? -99 : now;
    const walkU = clamp((now - inv0.at) / 3.6), crop = ((stage()?.vr as { crop?: number[] } | undefined)?.crop) ?? [0, 0, 1440, 900], from = crop[0] - 60;
    const wx = from + (hx - from) * ease(walkU), walking = walkU > 0 && walkU < 1;
    inv0.raise += ((inv0.open ? 1 : 0) - inv0.raise) * Math.min(1, dt * 6); if (still) inv0.raise = inv0.open ? 1 : 0;
    const nod = clamp((now - inv0.nod) / 1.6), nodding = nod < 1, glance = !inv0.tried && !inv0.open && !walking && (now % 9) < 1.4;
    const [X, Y] = P([wx, hy]), [AX, AY] = P([x2, sill(2)[1] - 8]);
    // (J01: he glances toward the room's first action, the person the cast offers first, while nobody has been called on)
    const L = cast.beck?.lead ?? -1, lx = L >= 0 ? drawn.get(L)?.x : undefined;
    Object.assign(inv0, { x: X, y: Y, h: h * k, seen: true });
    person(sx, X, Y, h * k, { drawn: true, id: 'artc.inv', dt, kind: 'coat', cloth2: '#5A4A38', skin: '#7A5236', seed: 21, age: 0.15, build: 0.1, t: now,
      pose: walking ? 'walk' : 'stand', gait: walking ? 1 : 0, phase: wx / (STRIDE * h), face: 1, hold: 'lamp', raise: inv0.raise, lit: inv0.raise > 0.5 ? (inv0.raise - 0.5) * 2 : 0, aim: [AX, AY],
      file: inv0.raise > 0.3 ? undefined : '#A9853F', notebook: Math.max(inv0.open ? 1 : 0, nodding ? 1 - Math.abs(nod * 2 - 1) : 0), scribble: nodding || inv0.open ? 1 : 0,
      look: glance ? (lx === undefined || lx >= X ? 1 : -1) : nodding ? -0.3 * Math.sin(nod * Math.PI * 3) : 0, lean: nodding ? 0.05 * Math.sin(nod * Math.PI * 3) : 0 });
  }

  return {
    run, cast, get last() { return last; },
    /** Before the painting's people: a scene moves on; the lamp's warm pool at the feet of the one under it. */
    begin(sx: CanvasRenderingContext2D, anchors: Record<string, unknown>, p: P, kk: number, dtt: number, t: number) {
      A = anchors; P = p; k = kk; now = t; still = reduced(); painted = performance.now(); dt = dtt; tune(); run.tick(dtt);
      if (run.busy) { inv0.busy = true; inv0.tried = true; } else if (inv0.busy) { inv0.busy = false; inv0.nod = now; } // after a scene, he nods and scribbles
      const a = drawn.get(lampId); if (a) { sx.globalAlpha = 0.45; sx.fillStyle = '#F0DC98'; sx.beginPath(); sx.ellipse(a.x, a.y, a.h * 0.32, a.h * 0.07, 0, 0, 7); sx.fill(); sx.globalAlpha = 1; }
      drawn.clear();
    },
    /** Each of the painting's people as the room has him (`o`), with the scene's part and the queue's idling on top. */
    each(a: Anchor, i: number, o: Over | void): Over {
      const base: Over = { ...(o ?? {}) }, act = acts.get(i);
      if (a.role?.startsWith('queue.') && !act && !still && base.pose !== 'walk') { base.dx = (base.dx ?? 0) + 3 * Math.sin(now * 0.4 + i * 1.7); if ((now + i * 5.3) % 13 < 1.8) base.pose = 'watch'; }
      if (lie.back === i) { const e = clamp((now - lie.backAt) / 0.8); base.alpha = Math.min(base.alpha ?? 1, e); if (e >= 1) lie.back = -1; }
      const r: Over = act ? { ...base, ...act, dx: (base.dx ?? 0) + (act.dx ?? 0), alpha: Math.min(base.alpha ?? 1, act.alpha ?? 1) } : base;
      if (a.role?.startsWith('queue.') && !r.hide && (r.alpha ?? 1) > 0.6) { const [X, Y] = P([a.x + (r.dx ?? 0), a.y]); drawn.set(i, { id: i, x: X, y: Y, h: a.h * k });
        if (!act) Object.assign(r, beckon(cast.beck, i, r.face ?? a.face ?? 1)); } // (the cue where nothing hovers)
      return r;
    },
    /** After them: the form where it lies (A2's sill, its pile, the spike), and the street's extras. */
    front(sx: CanvasRenderingContext2D) {
      const [x2, y2, w2] = sill(2), [SX, SY] = P([x2 - w2 * 0.36, y2]), s = w2 * k * 0.04;
      // A2's spike for the copies nobody needs (a nail on a small block)
      sx.fillStyle = '#5A4528'; sx.fillRect(SX - s * 1.6, SY - s * 1.2, s * 3.2, s * 1.2); sx.fillStyle = C.ink; sx.fillRect(SX - s * 0.15, SY - s * 6, s * 0.3, s * 4.8);
      const sheet = (X: number, Y: number, a: number) => { sx.save(); sx.translate(X, Y); sx.rotate(a); sx.fillStyle = C.paper; sx.fillRect(-s * 1.8, -s * 1.2, s * 3.6, s * 2.4); sx.fillStyle = C.ox; sx.fillRect(-s * 1.3, -s * 0.5, s * 2.6, s * 0.35); sx.restore(); };
      if (lie.form === 'sill') { const [X, Y] = P([x2 + w2 * 0.08, y2 - 2]); sheet(X, Y - s, 0.05); }
      if (lie.form === 'pile') { const [X, Y] = P([x2 - w2 * 0.05, y2 - 4]); sheet(X, Y - s * 1.5, -0.3); }
      if (lie.form === 'spike') sheet(SX, SY - s * 3.4, 0.25);
      extras(sx); investigator(sx);
      (window as unknown as { __artcCast?: unknown }).__artcCast = { acts, lie, drawn, inv: inv0 };
    },
    /** Story 2's people, on the reveal while it shows: idle but alive (their own scenes come later). */
    /** Story 2's people, while the page is turned (`turned` > 0), and once ahead of the first turn, unseen, as soon as Story 2's
     *  picture is on the GPU: their first drawing and their canvas's first upload then cost nothing at the turn. Their canvas is
     *  uploaded only when drawn here (the engine leaves it alone otherwise: a full-screen upload every frame for nothing). */
    now(rx: CanvasRenderingContext2D, ps: Anchor[], p: P, kk: number, dtt: number, t: number, turned: number) {
      const sg = engine.stages.find((x) => x.scene === ID); if (!sg?.tex.rev || !sg.tex.sprR || (turned <= 0 && warm)) return; warm = true; sg.tex.sprR.needsUpdate = true;
      tune(); const T = reduced() ? 9 : t;
      crowd(rx, ps, p, kk, T, (a, i) => {
        const o: Over & { drawn: boolean; id: string; dt: number } = { drawn: true, id: 'artc.now.' + i, dt: dtt, seed: 200 + i };
        const r = a.role ?? '';
        if (r.startsWith('rider.') && r !== 'rider.out') Object.assign(o, { box: '#C9B98E', ...(r === 'rider.0' ? { hold: 'phone' as const, look: 0.3 } : (T + i * 3) % 11 < 2 ? { pose: 'watch' as const } : {}) });
        if (r === 'rider.out') { const u = ((T / 14) % 1), d = u * 260; Object.assign(o, { box: '#C9B98E', pose: 'walk' as const, gait: 1, dx: d, face: 1, phase: d / (STRIDE * a.h), alpha: Math.min(1, (1 - u) * 5), hold: 'cloth' as const }); }
        if (r === 'office') Object.assign(o, { hold: 'phone' as const, lanyard: '#1F4B55', look: (T % 7) < 1.2 ? -0.8 : 0.2 }); // he glances up at the slow kitchen, then back to the two apps
        if (r === 'walk.a1') { const u = T * 0.22, v = Math.cos(u); Object.assign(o, { dx: Math.sin(u) * 60, face: v > 0 ? 1 : -1, pose: Math.abs(v) > 0.12 ? 'walk' as const : 'stand' as const, gait: Math.min(1, Math.abs(v) * 3), phase: T * 1.15 }); }
        if (r === 'vendor') Object.assign(o, { hold: 'phone' as const, look: (T % 9) < 1.5 ? 0.6 : -0.2 }); // today's stall keeper, on his phone between customers
        if (r === 'scooter' && a.grip) Object.assign(o, { seat: false, grip: p(a.grip), lean: 0.12, look: Math.sin(T * 0.3) * 0.4 }); // the rider, hands on the grips
        if (r.startsWith('cook.')) Object.assign(o, { lean: 0.06 * Math.sin(T * 1.3 + i), look: Math.sin(T * 0.4 + i) * 0.5, ...(r === 'cook.A2' ? { pad: C.paper, scribble: 1 } : {}) });
        return o;
      });
    },
    UI: () => <CastUI id={ID} copy={copy} cast={cast} run={run} live={() => !reduced() && drawing()} />,
    Inv: () => (inv ? <Investigator copy={inv} st={inv0} /> : null),
  };
}
export type CastARTC = ReturnType<typeof createCast>;

/** The Investigator's button (over him, as a person's) and his notebook: one finding with one figure, its class in the README's words,
 *  the source, the case file. Esc or the close button puts it away and gives focus back to him. */
function Investigator({ copy, st }: { copy: InvCopy; st: { x: number; y: number; h: number; open: boolean; seen: boolean } }) {
  const [host, setHost] = useState<HTMLElement | null>(null), [open, setOpen] = useState(false), btn = useRef<HTMLButtonElement>(null), pad = useRef<HTMLDivElement>(null);
  useEffect(() => { setHost(document.querySelector<HTMLElement>(`[data-stage="${ID}"] .cam`)); }, []);
  useEffect(() => { if (!host) return; let f = 0; const tick = () => { const b = btn.current; if (b) { const w = Math.max(44, st.h * 0.5), h = Math.max(44, st.h);
      b.hidden = !st.seen; b.style.transform = `translate(${(st.x - w / 2).toFixed(1)}px, ${(st.y - h).toFixed(1)}px)`; b.style.width = `${w.toFixed(1)}px`; b.style.height = `${h.toFixed(1)}px`; b.style.zIndex = String(Math.round(st.y));
      const n = pad.current; if (n) { n.style.left = `${(st.x - 20).toFixed(1)}px`; n.style.top = `${(st.y - h).toFixed(1)}px`; } }
    f = requestAnimationFrame(tick); }; tick(); return () => cancelAnimationFrame(f); }, [host, st]);
  useEffect(() => { st.open = open; if (!open) return; pad.current?.focus({ preventScroll: true });
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus({ preventScroll: true }); } }; addEventListener('keydown', esc); return () => removeEventListener('keydown', esc); }, [open, st]);
  if (!host) return null;
  return createPortal(<div className="inv">
    <button ref={btn} className="investigator" data-person="" hidden aria-expanded={open} aria-controls="artc-notebook" aria-label={copy.label} onClick={() => setOpen(!open)} />
    <div ref={pad} id="artc-notebook" className="notebook" role="group" aria-label="The Investigator's notebook" tabIndex={-1} hidden={!open}>
      <p className="nb-find"><Segs s={copy.finding} /> <span className="nb-cls">{copy.cls}</span></p>
      {copy.finding.map((x, i) => (typeof x === 'string' ? null : <Source key={i} f={x} />))}
      <p className="nb-link"><a href={copy.link.href}>{copy.link.text}</a></p>
      <button className="nb-close" onClick={() => { setOpen(false); btn.current?.focus({ preventScroll: true }); }} aria-label={copy.close}>&times;</button>
    </div>
  </div>, host);
}
