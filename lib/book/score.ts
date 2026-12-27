// The score: what each thing on the stage is doing at time t. The numbers come from one paused gsap timeline, read at t (the jam, the
// camera and the stamp-wedge-pole have their own files in moves/); the events go through the rules, and what the rules refuse is not
// shown. Any t can be asked for, in any order.
import { gsap } from './clock';
import { ask, begin, type Ask, type Story } from './rules';
import { CLIP_FRAMES as C, COVER, F, FALL_FRAMES as N, T } from './timing';

const CUES: [number, Ask][] = [[T.jam, 'jam'], [T.token, 'token'], [T.peel, 'copy'], [T.flick, 'flick'], [T.land, 'land'], [T.counted, 'count'], [T.folded, 'void'], [T.tip, 'tip'], [T.poleDown, 'poleDown'], [T.poleDown, 'fall'], [T.shut, 'shut']];
/** the copy leaves the free wire here and flops onto the desk */
export const HOP = 0.23;
const start = () => ({ push: 0, open: 0, eye: 0, blink: 0, wide: 0, lookX: -0.75, lookY: 0.1, brow: 0, first: 0, fold: 0, drop: 0, tokenIn: 0, token: 0, clink: 0, peel: 0, ruler: 0, copy: 0, hop: 0, lean: 0, /** the box pays out the copy's own clip */ pay: 0, /** his lower lid: up when he is pleased or strains to see */ glad: 0, /** the page springs back a little and stays ajar */ rest: 0, /** he bends down to the gap */ peek: 0, /** the wad's last roll */ roll: 0 });
export type Values = ReturnType<typeof start>;
/** The baked fall keeps its shape and is played at our speed: film seconds since the pole began to tip -> seconds of the clip. */
function clip(t: number): number { const f = Math.max(0, t) / F, a = N.tip, b = a + N.fall; return F * (f < a ? (f / a) * C.tip : f < b ? C.tip + ((f - a) / N.fall) * C.fall : Math.min(C.tip + C.fall + C.thud, C.tip + C.fall + ((f - b) / N.thud) * C.thud)); }

export class Score {
  readonly v: Values = start(); story: Story = begin(); t = COVER.start; private tl: gsap.core.Timeline; private next = 0; /** the page-fall clip's time in seconds: held at the pole's last frame until the rules let the page go */ fall = 0; jolt = 0;
  constructor() {
    const v = this.v, tl = (this.tl = gsap.timeline({ paused: true })), to = (at: number, d: number, o: Partial<Values>, ease = 'power2.inOut') => tl.to(v, { ...o, duration: d, ease }, at - COVER.start), look = (at: number, d: number, lookX: number, lookY: number, ease = 'power3.out') => to(at, d, { lookX, lookY }, ease);
    to(COVER.push, -COVER.push, { push: 1 }, 'power2.in');
    to(0, T.open * 0.72, { open: 1.035 }, 'power2.inOut'); to(T.open * 0.72, T.open * 0.28, { open: 1 }, 'sine.inOut'); to(0.02, 0.5, { eye: 1 }, 'back.out(1.1)');
    // the telegram comes along the wire; his eye runs with it and goes a little past when it stops
    to(T.run, T.jam - T.run, { first: 1 }, 'power1.in'); look(T.run, T.jam - T.run, -0.25, 0.12, 'power1.in'); look(T.jam + 0.04, 0.2, 0.02, 0.1); look(T.jam + 0.3, 0.2, -0.22, 0.16);
    to(T.jam + 0.04, 0.12, { brow: 0.7, wide: 1.2 }, 'back.out(2)'); to(T.jam + 0.2, 0.12, { wide: 0.2 });
    // both pulls: he leans in with them, and winces when the wire wins
    for (const [a, b, n] of [[T.pull1, T.back1, 0.6], [T.pull2, T.back2, 1]]) { look(a + 0.03, 0.2, -0.02, 0.14); /* he narrows his eye with the effort */ to(a, 0.18, { brow: 0.4 + n, wide: 0, blink: 0.3 * n, glad: 0.9 * n }, 'power2.out'); look(b + 0.05, 0.14, -0.38, 0.14); /* and it flies open */ to(b + 0.02, 0.1, { wide: 0.7 + n * 0.6, blink: 0, glad: 0 }, 'back.out(2)'); to(b + 0.22, 0.14, { wide: 0.1 }); }
    look(T.back1 + 0.22, 0.16, -0.22, 0.16); look(T.still, 0.3, -0.22, 0.12); to(T.still, 0.3, { brow: 1.5, wide: -0.2 }); to(T.still + 0.03, 0.07, { blink: 1 }, 'power1.in'); to(T.still + 0.12, 0.12, { blink: 0 }, 'power1.out');
    to(T.token - 0.24, 0.22, { tokenIn: 1 }, 'back.out(1.4)'); to(T.token, T.paid - T.token, { token: 1 }, 'power2.in'); to(T.paid, 0.03, { clink: 1 }, 'none'); to(T.paid + 0.03, 0.2, { clink: 0 }, 'power2.out'); to(T.paid + 0.02, T.lift - T.paid - 0.03, { pay: 1 }, 'none'); look(T.token - 0.16, 0.2, -0.4, -0.4); look(T.token + 0.04, 0.2, -0.42, -0.9);
    look(T.paid + 0.04, 0.24, -0.22, 0.1); to(T.lift, T.peeled - T.lift, { peel: 1 }, 'power1.inOut'); look(T.lift + 0.06, 0.3, -0.2, -0.35); to(T.lift - 0.06, 0.24, { brow: 0.6, wide: 1.2 }, 'back.out(1.8)');
    to(T.flick - 0.34, 0.2, { ruler: 1 }, 'power2.out'); to(T.flick - 0.13, 0.08, { ruler: 0.72 }, 'power1.inOut'); to(T.flick - 0.05, 0.07, { ruler: 1.35 }, 'power3.in'); to(T.flick + 0.14, 0.36, { ruler: 0 }, 'power2.in');
    // the trip: thrown, then the slope takes over
    to(T.flick, T.land - T.flick - HOP, { copy: 1 }, 'sine.inOut'); to(T.land - HOP, HOP, { hop: 1 }, 'none'); look(T.flick + 0.05, T.land - T.flick, 0.62, -0.45, 'sine.inOut'); to(T.flick + 0.3, 0.4, { brow: 0.9 }); /* he leans over to see where it goes */ to(T.flick + 0.12, 1.15, { lean: 1 }, 'sine.inOut');
    to(T.stampDown - 0.12, 0.2, { wide: 1.3, brow: 1.2 }, 'power2.out'); to(T.counted + 0.01, 0.05, { blink: 0.85 }, 'power2.out'); /* it counted: he is pleased, the lower lid smiles */ to(T.counted + 0.12, 0.2, { blink: 0.24, wide: 0, brow: -0.7, glad: 2.2 }, 'power2.out');
    look(T.fold - 0.08, 0.2, -0.75, 0.15); to(T.fold - 0.06, 0.22, { glad: 0, blink: 0, brow: 0.8, wide: 0.4 }); to(T.fold, T.folded - T.fold, { fold: 1 }, 'power2.in'); to(T.folded, T.wad - T.folded, { drop: 1 }, 'power2.in'); to(T.wad, 0.26, { roll: 1 }, 'none'); look(T.folded + 0.06, 0.2, -0.75, -0.6, 'power2.in');
    // the wedge comes free: down to it, up to the pole's top, and he knows
    look(T.wad + 0.02, 0.12, 0.5, -0.7); look(T.wedgeOut + 0.04, 0.12, 0.42, 0.5); to(T.wad + 0.08, 0.16, { wide: 0.9, brow: 1.1 }, 'back.out(2)'); to(T.wedgeOut, 0.14, { wide: 1.9, brow: 1.9 }, 'back.out(2)'); look(T.tip + 5 * F, 5 * F, -0.5, -0.1, 'power2.in'); to(T.poleDown, 0.05, { blink: 0.62, glad: 2 }, 'power2.out'); to(T.poleDown + 0.07, 2 * F, { blink: 0, brow: 2.2, glad: -0.6 }, 'power2.out'); look(T.poleDown + 0.03, 0.1, 0, 0.95); to(T.poleDown + 4 * F, 3 * F, { wide: 0, blink: 0.55, glad: 1.4 }, 'power2.in'); to(T.poleDown + 7 * F, 3 * F, { blink: 1 }, 'power2.in');
    // the page lands, springs back and stays ajar: the wad and the pole lie under it. He bends down to the gap, looks at the one that counted, then at us
    to(T.shut, 3 * F, { rest: 1.12 }, 'power1.out'); to(T.shut + 3 * F, 3 * F, { rest: 0.72 }, 'power1.in'); to(T.shut + 6 * F, 2 * F, { rest: 0.85 }, 'power1.out'); to(T.shut + 8 * F, 3 * F, { rest: 0.8 }, 'sine.inOut');
    to(T.shut + 0.3, 0.5, { peek: 1, blink: 0, wide: 0.5, brow: 0.6, glad: 0.3 }, 'power2.out'); look(T.shut + 0.1, 0.1, 0.5, 0); look(T.shut + 0.95, 0.14, 0.05, 0.1); to(T.end - 0.42, 0.07, { blink: 1 }, 'power1.in'); to(T.end - 0.32, 0.12, { blink: 0, glad: 1 }, 'power1.out'); tl.set({}, {}, T.end - COVER.start);
  }
  /** Goes to time t. Going back starts the story again from its first line. */
  to(t: number) {
    t = Math.min(Math.max(t, COVER.start), T.end); if (t < this.t) { this.story = begin(); this.next = 0; } this.t = t; this.tl.time(t - COVER.start);
    while (this.next < CUES.length && CUES[this.next][0] <= t + 1e-6) { ask(this.story, CUES[this.next][1]); this.next++; }
    const s = this.story, at = clip(t - T.tip); this.fall = s.pole === 'stands' ? 0 : s.page === 'up' ? Math.min(at, C.tip * F) : at; this.jolt = Math.min(Math.max(t - COVER.jolt, 0), 8 * F);
  }
}
