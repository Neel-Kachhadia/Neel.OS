'use client';
/**
 * Case 4's cast (lib/cast): the agent and its two runners waiting their turn at the teller's cage, each with a chit whose amount is
 * lettered by his hand before he is pressed (amounts invented: Rs. 100 is a tenth of the mandate's limit). Pressed, one walks up and
 * hands his chit through the window; the teller decides it there and then, as the room is set (sim `hand`), and hands back a receipt:
 *  - Reserve first, room under the limit: held, then paid; the dial moves, a green receipt.
 *  - Over the automatic cap (the agent's Rs. 400): the bell swings and he waits while a person confirms; then decided as above.
 *  - Past the mandate's limit, or past a runner's own smaller limit inside it: refused at the limit (LIMIT_EXCEEDED), a red receipt.
 *  - Mandate revoked: the shutter is down; refused (GRANT_REVOKED), a red receipt under the shutter.
 *  - Check, then pay: one chit alone looks the same (the gap shows in a burst): the caption says so.
 * Every decision is sealed and put on the spike (the room's painter draws it from the sim's receipts). He walks back to his place.
 * While the cast is loaded the agent and runners no longer bring chits on their own (sim `auto` off): the queue is the stream.
 * The figures are large in this hall, so there is no push-in. Loaded with lib/cast as the room approaches, never on first load.
 */
import { person, C, STRIDE, type Who, type Anchor } from './sprites';
import { CastUI, player, beckon, type Actor, type Cast, type CastCopy, type Scene } from './cast';
import { CAP, type createSim, type Receipt } from './kavachpay-sim';
import { engine } from './engine';

type Sim = ReturnType<typeof createSim>; type P = (p: number[]) => [number, number];
type Over = Partial<Who> & { dx?: number; alpha?: number; hide?: boolean };
export type Outcome = 'allow' | 'naive' | 'stepup' | 'limit' | 'runner' | 'revoked';
export type CopyKP = CastCopy & { who: [string, string, string]; lines: Record<Outcome, [string, string, string]>; stamps: { paid: string; refused: string } };
const ID = 'kavachpay', GREEN = '#175C39', RED = '#7B1F24';
/** each one's chit, in tenths of the limit (the agent's over the automatic cap, so a person confirms it) */
export const AMOUNTS = [4, 2, 3];
const rs = (n: number) => `Rs. ${n * 100}`;

export function createCast({ sim, copy }: { sim: Sim; copy: CopyKP }) {
  const run = player();
  let painted = 0, lampId = -1, P: P = () => [0, 0], k = 1, A: Record<string, unknown> = {}, now = 0, still = false;
  const drawn = new Map<number, Actor>(), acts = new Map<number, Over>();
  /** the scene last started: who, his chit's id once handed in, and its outcome once decided */
  let last: { q: number; who: number; id: number; out: Outcome | null; stepped: boolean } | null = null;
  const reduced = () => document.documentElement.classList.contains('rm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = () => engine.stages.find((x) => x.scene === ID);
  const drawing = () => document.documentElement.dataset.tier !== 'lite' && performance.now() - painted < 1500;
  const people = (a: Record<string, unknown> = A) => (a.people as Anchor[] | undefined) ?? [];
  const whoOf = (a: Anchor) => +(a.role ?? 'queue.0').slice(6);
  const words = (who: number) => ({ who: copy.who[who], amount: rs(AMOUNTS[who]) });

  /** The queue as drawn (or, before it is drawn and on the Still tier, as painted), each with his chit's amount while he holds it. */
  function actors(): Actor[] {
    const s = stage(); if (!s?.map || s.map.w <= 1) return [];
    const W = s.rect.width, on = (a: Actor) => a.x > 4 && a.x < W - 4;
    if (drawing()) return [...drawn.values()].filter(on);
    return people(s.vr?.anchors).map((a, i) => ({ a, i })).filter(({ a }) => a.role?.startsWith('queue.')).map(({ a, i }) => { const [X, Y] = s.map.p([a.x, a.y]), who = whoOf(a);
      return { id: i, x: X, y: Y, h: a.h * s.map.k, tag: last?.q === i && run.busy ? undefined : rs(AMOUNTS[who]), vars: words(who) }; }).filter(on);
  }

  /** The outcome of chit `id`, once decided (null while a person is still to confirm it). */
  function outcome(id: number): Outcome | null {
    const rs0 = sim.receipts().filter((r: Receipt) => r.id === id), f = rs0[rs0.length - 1]; if (!f || f.decision === 'STEP_UP') return null;
    const stepped = rs0.some((r) => r.decision === 'STEP_UP'); if (last) last.stepped = stepped;
    if (f.decision === 'ALLOW') return stepped ? 'stepup' : sim.view().mode === 'naive' ? 'naive' : 'allow';
    return f.code === 'GRANT_REVOKED' ? 'revoked' : f.scope === 'runner' ? 'runner' : 'limit';
  }

  function scene(qi: number): Scene {
    const s0 = stage(); if (!A.people && s0?.vr?.anchors) { A = s0.vr.anchors; const mp = s0.map; P = (p) => mp.p(p); k = mp.k; }
    const q = people()[qi], who = whoOf(q), amount = AMOUNTS[who], v = sim.view(), stepUp = amount > CAP && !v.revoked;
    const [wx, wy] = (A.window as number[] | undefined) ?? [q.x + 200, q.y - q.h * 0.6];
    const me: NonNullable<typeof last> = (last = { q: qi, who, id: -1, out: null, stepped: false });
    // he walks up to stand just left of the window, his hand through it; back the same way
    const tx = wx - q.h * 0.2 - q.x, walkT = 0.5 + Math.abs(tx) / (q.h * 1.1), w1 = 0.2 + walkT;
    const o: Over = { chit: C.paper }; acts.set(qi, o);
    const walk = (from: number, to: number, e: number) => { const d = to - from; Object.assign(o, { dx: from + d * e, pose: e > 0 && e < 1 ? 'walk' : 'stand', gait: e > 0 && e < 1 ? 1 : 0, phase: Math.abs(d * e) / (STRIDE * q.h), face: Math.sign(d) || o.face }); };
    const reach = (e: number) => Object.assign(o, { pose: 'stand', gait: 0, face: 1, grip: e < 1 ? P([wx, wy]) : undefined, lean: 0.12 * Math.sin(e * Math.PI) });
    const wait = stepUp ? 2.7 : 0.7, d = w1 + 0.5 + wait, back = d + 0.6;
    const beats: Scene['beats'] = [
      [0.2, w1, (e) => walk(0, tx, e)],
      [w1, w1 + 0.5, (e) => { reach(e); if (e >= 1) o.chit = undefined; }],
      // a person is asked to confirm: he waits, and checks his watch
      ...(stepUp ? [[w1 + 0.7, d - 0.2, (e: number) => Object.assign(o, { pose: e > 0.1 && e < 0.9 ? 'watch' : 'stand' })] as Scene['beats'][number]] : []),
      // the receipt handed back, marked by the decision
      [d, d + 0.5, (e) => { reach(e); const out = me.out ?? outcome(me.id); if (e > 0.5) o.chit = out === 'limit' || out === 'runner' || out === 'revoked' ? RED : out ? GREEN : C.paper; }],
      [back, back + walkT, (e) => walk(tx, 0, e)],
    ];
    const cues: Scene['cues'] = [[w1 + 0.45, () => { me.id = sim.hand(who, amount); engine.push(ID, 'window', 0.08); }]];
    const len = back + walkT + 0.15;
    // the still frames' words follow the outcome once it is known (before then, the one the room is set for)
    const cur = (): Outcome => me.out ?? (me.id >= 0 ? outcome(me.id) : null) ?? (v.revoked ? 'revoked' : stepUp ? 'stepup' : 'allow'), vars: Record<string, string> = { ...words(who) };
    for (const n of [0, 1, 2]) Object.defineProperty(vars, `f${n}`, { get: () => copy.lines[cur()][n].replace('{amount}', rs(amount)), enumerable: true });
    return {
      vars, beats, cues, len, max: len + 4,
      caption: () => { if (me.id < 0) return null; const out = me.out ?? outcome(me.id); if (out) me.out = out; return out; },
      fallback: () => me.out ?? 'allow',
      reset: () => { acts.delete(qi); },
    };
  }

  // the still frames: at the window with his chit; the teller deciding (the bell over the window if a person confirms, the shutter if
  // the mandate is revoked); his receipt, stamped
  function frame(x: CanvasRenderingContext2D, i: number, w: number, hgt: number) {
    const out = last ? last.out ?? outcome(last.id) : null, who = last?.who ?? 1, u = hgt / 160, font = getComputedStyle(document.documentElement).getPropertyValue('--f-body').trim() || 'sans-serif';
    const refused = out === 'limit' || out === 'runner' || out === 'revoked', Y = hgt * 0.94, H = hgt * (who === 0 ? 0.62 : 0.52);
    x.fillStyle = '#C9D3C4'; x.fillRect(0, 0, w, hgt); x.fillStyle = '#9FAE9C'; x.fillRect(0, hgt * 0.78, w, hgt * 0.22);
    // the cage: the counter, the grille, the window, the teller behind it
    const cx = w * 0.62, cw = w * 0.42, top = hgt * 0.18, sill = hgt * 0.6;
    person(x, cx + cw * 0.08, sill + hgt * 0.05, hgt * 0.42, { kind: 'shirt', pose: 'sit', seat: false, face: -1, cloth: '#E1E3D4', cloth2: '#2F4A45', skin: '#7A5236', t: 0, scribble: i === 1 && !refused ? 1 : 0, pad: i === 1 ? C.paper : undefined });
    x.strokeStyle = '#A9853F'; x.lineWidth = 2 * u; for (let g = 0; g <= 12; g++) { const gx = cx - cw / 2 + (g * cw) / 12; if (Math.abs(gx - cx) < cw * 0.1) continue; x.beginPath(); x.moveTo(gx, top); x.lineTo(gx, sill); x.stroke(); }
    x.fillStyle = '#6E5A33'; x.fillRect(cx - cw / 2, sill, cw, hgt * 0.78 - sill); x.fillStyle = '#A9853F'; x.fillRect(cx - cw / 2, sill - 3 * u, cw, 4 * u);
    if (i === 1 && out === 'revoked') { x.fillStyle = RED; x.fillRect(cx - cw * 0.12, top + hgt * 0.12, cw * 0.24, sill - top - hgt * 0.12); }
    if (i === 1 && last?.stepped) { x.fillStyle = '#CDAE62'; x.beginPath(); x.moveTo(cx - 8 * u, top + 4 * u); x.lineTo(cx + 8 * u, top + 4 * u); x.lineTo(cx + 5 * u, top - 8 * u); x.lineTo(cx - 5 * u, top - 8 * u); x.fill(); }
    const kind: Who = who === 0 ? { kind: 'jacket', cloth: C.paper, cloth2: '#2B3A44', skin: '#7A5236', hat: undefined } : { kind: 'boy', cloth: '#D9C9A0', cloth2: who === 1 ? '#1F4B55' : '#5E4B2A', skin: who === 1 ? '#5C3D2A' : '#86603F' };
    const px = i === 2 ? w * 0.22 : cx - cw / 2 - H * 0.12, chit = i === 0 ? C.paper : i === 2 ? (refused ? RED : GREEN) : undefined;
    person(x, px, Y, H, { ...kind, face: i === 2 ? -1 : 1, pose: i === 1 && last?.stepped ? 'watch' : 'stand', grip: i === 0 ? [cx - cw * 0.05, sill - 6 * u] : undefined, chit, t: 0 });
    // the amount on the chit, then the stamp on the receipt
    const lab = (t: string, X: number, Yy: number, col: string) => { x.font = `700 ${(13 * u).toFixed(1)}px ${font}`; const m = x.measureText(t).width + 10 * u; x.fillStyle = '#E9ECE0'; x.fillRect(X - m / 2, Yy - 10 * u, m, 18 * u); x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, X, Yy); x.textAlign = 'left'; };
    if (i === 0) lab(rs(AMOUNTS[who]), cx - cw / 2 - 2 * u, sill - 22 * u, C.ink);
    if (i === 2 && out) lab(refused ? copy.stamps.refused : copy.stamps.paid, px + H * 0.3, Y - H * 0.75, refused ? RED : GREEN);
  }

  /** The teller's cage (the teller in it, the grille, the window), for the caption to keep clear of: built round the window, to the
   *  dial's scale, as the painting builds it */
  const avoid = () => { const s = stage(), an = (drawing() ? A : s?.vr?.anchors ?? {}) as Record<string, unknown>, p: P = drawing() ? P : (q) => s!.map.p(q) as [number, number];
    const w = an.window as number[] | undefined, d = an.dial as number[] | undefined; if (!w || !d || !s?.map) return []; // (as drawn, or as painted on the Still tier)
    const r = d[2], [x0, y0] = p([w[0] - 3.4 * r, w[1] - 2.3 * r]), [x1, y1] = p([w[0] + 3.3 * r, w[1] + 2.7 * r]); return [[x0, y0, x1, y1]]; };
  const cast: Cast = { actors, lamp: (id) => { lampId = id ?? -1; }, hold: () => {}, fields: [], scene: (id) => scene(id), frames: 3, frame, avoid };

  return {
    run, cast, get last() { return last; },
    begin(sx: CanvasRenderingContext2D, anchors: Record<string, unknown>, p: P, kk: number, dt: number, t: number) {
      A = anchors; P = p; k = kk; now = t; still = reduced(); painted = performance.now(); run.tick(dt);
      const a = drawn.get(lampId); if (a) { sx.globalAlpha = 0.45; sx.fillStyle = '#F0DC98'; sx.beginPath(); sx.ellipse(a.x, a.y, a.h * 0.3, a.h * 0.06, 0, 0, 7); sx.fill(); sx.globalAlpha = 1; }
      drawn.clear();
    },
    /** Each of the painting's people as the room has him, with the queue's chits and idling and the scene's part on top. */
    each(a: Anchor, i: number, o: Over | void): Over {
      const base: Over = { ...(o ?? {}) }; if (!a.role?.startsWith('queue.')) return base;
      const act = acts.get(i), who = whoOf(a);
      // waiting: his chit in hand, a small shuffle, now and then a look at his watch (still under reduced motion)
      base.chit = C.paper; if (!act && !still) { base.dx = 2.5 * Math.sin(now * 0.5 + i * 2.1); if ((now + i * 4.7) % 11 < 1.6) base.pose = 'watch'; }
      const r: Over = act ? { ...base, ...act, dx: (base.dx ?? 0) + (act.dx ?? 0), chit: 'chit' in act ? act.chit : base.chit } : base;
      const [X, Y] = P([a.x + (r.dx ?? 0), a.y]), holding = r.chit === C.paper && !(last?.q === i && run.busy);
      drawn.set(i, { id: i, x: X, y: Y, h: a.h * k, tag: holding ? rs(AMOUNTS[who]) : undefined, vars: words(who) });
      if (!act) Object.assign(r, beckon(cast.beck, i, r.face ?? a.face ?? 1)); // (the cue where nothing hovers)
      (window as unknown as { __kpCast?: unknown }).__kpCast = { acts, drawn, last };
      return r;
    },
    UI: () => <CastUI id={ID} copy={copy} cast={cast} run={run} live={() => !reduced() && drawing()} />,
  };
}
export type CastKP = ReturnType<typeof createCast>;
