// The score: what each thing on the stage is doing at time t. The numbers come from one paused gsap timeline, read at t (the jam, the
// camera and the stamp-wedge-pole have their own files in moves/); the events go through the rules, and what the rules refuse is not
// shown. Any t can be asked for, in any order.
import { gsap } from './clock';
import { ask, begin, type Ask, type Story } from './rules';
import { CLIP_FRAMES as C, COVER, F, FALL_FRAMES as N, T } from './timing';

const CUES: [number, Ask][] = [[T.jam, 'jam'], [T.peel, 'copy'], [T.flick, 'flick'], [T.land, 'land'], [T.counted, 'count'], [T.wedgeOut, 'wedge'], [T.folded, 'void'], [T.tip, 'tip'], [T.poleDown, 'poleDown'], [T.poleDown, 'fall'], [T.shut, 'shut']];
/** the copy leaves the free wire here and flops into the tray */
export const HOP = 0.25;
/** the clerk's brows, one scale from effort to alarm; each whole number is a painted pair (inside.ts) */
export const BROW = { strain: -1, curious: 0, hope: 1, alarm: 2 };
/** his mouth: which painted one */
export type Mouth = 'curious' | 'strain' | 'smile' | 'open';
const MOUTH: [number, Mouth][] = [[-9, 'curious'], [T.pull1 + 3 * F, 'strain'], [T.back1 + 3 * F, 'curious'], [T.pull2 + 2 * F, 'strain'], [T.back2 + 4 * F, 'curious'], [T.lift + 4 * F, 'smile'], [T.counted + F, 'open'], [T.counted + 9 * F, 'curious'], [T.tip + 3 * F, 'open']];
const start = () => ({ push: 0, open: 0, enter: 0, /** his eyes, -1..1: right +, up + */ lookX: -0.7, lookY: 0.05, /** upper lid: 0 open .. 1 shut; below 0 the eye is wide */ blink: 0.05, /** lower lid */ squint: 0, brow: 0, /** his head, in shares of its width: right +, up +; its tilt in degrees, + to the right */ hx: 0, hy: 0, hr: 0,
  first: 0, fold: 0, drop: 0, roll: 0, peel: 0, fallTo: 0, copy: 0, hop: 0, tram: 0, /** the page's last spring after it lands */ rest: 0, /** the light under the shut page */ glow: 0, /** he lifts the page's edge a little and looks in */ peek: 0 });
export type Values = ReturnType<typeof start>;
/** The baked fall keeps its shape and is played at our speed: film seconds since the pole began to tip -> seconds of the clip. */
function clip(t: number): number { const f = Math.max(0, t) / F, a = N.tip, b = a + N.fall; return F * (f < a ? (f / a) * C.tip : f < b ? C.tip + ((f - a) / N.fall) * C.fall : Math.min(C.tip + C.fall + C.thud, C.tip + C.fall + ((f - b) / N.thud) * C.thud)); }

export class Score {
  readonly v: Values = start(); story: Story = begin(); t = COVER.start; private tl: gsap.core.Timeline; private next = 0; /** the page-fall clip's time in seconds: held at the pole's last frame until the rules let the page go */ fall = 0; jolt = 0;
  constructor() {
    const v = this.v, tl = (this.tl = gsap.timeline({ paused: true })), to = (at: number, d: number, o: Partial<Values>, ease = 'power2.inOut') => tl.to(v, { ...o, duration: d, ease, overwrite: false }, at - COVER.start), look = (at: number, d: number, lookX: number, lookY: number, ease = 'power3.out') => to(at, d, { lookX, lookY }, ease);
    const blink = (at: number, to_ = 0.05) => { to(at, 2 * F, { blink: 1 }, 'power1.in'); to(at + 3 * F, 3 * F, { blink: to_ }, 'power1.out'); };
    to(COVER.push, -COVER.push, { push: 1 }, 'power2.in');
    to(0, T.open * 0.72, { open: 1.035 }, 'power2.inOut'); to(T.open * 0.72, T.open * 0.28, { open: 1 }, 'sine.inOut');
    // he leans in as the page lifts, and his eyes catch the telegram on its way
    to(0, 0.95, { enter: 1 }, 'power3.out'); to(-0.01, 2.5, { tram: 1 }, 'power2.out');
    to(T.run, T.jam - T.run, { first: 1 }, 'power1.in'); look(T.run, T.jam - T.run, 0.5, -0.05, 'power1.in'); look(T.jam + 2 * F, 4 * F, 0.72, -0.05);
    to(T.jam + F, 3 * F, { brow: 0.7, blink: -0.12, hx: 0.004 }, 'back.out(2)'); to(T.jam + 6 * F, 5 * F, { brow: 0.1, blink: 0.08 });
    // both pulls: he pulls with it - chin down, lids tight, teeth - and springs open when the wire wins
    for (const [a, b, n] of [[T.pull1, T.back1, 0.72], [T.pull2, T.back2, 1]]) {
      to(a, 6 * F, { brow: -1 * n, blink: 0.34 * n, squint: 0.85 * n, hx: 0.016 * n, hy: -0.012 * n, hr: 3.2 * n }, 'power2.out'); look(a, 4 * F, 0.85, -0.2);
      to(b, 3 * F, { brow: 0.95 * n, blink: -0.14 * n, squint: 0, hx: -0.052 * n, hy: 0.014 * n, hr: -1.4 * n }, 'back.out(2)'); look(b, 3 * F, 0.45, 0.12); to(b + 5 * F, 6 * F, { brow: 0, blink: 0.1, hx: 0, hy: 0, hr: 0 }); look(b + 5 * F, 4 * F, 0.68, -0.08);
    }
    // still. He droops a little, blinks, and then sees the blue corner come away
    to(T.still - 3 * F, 5 * F, { brow: -0.25, blink: 0.24, hy: -0.012 }); blink(T.still + F, 0.12);
    to(T.lift + F, 6 * F, { brow: 1.05, blink: -0.08, hy: 0.012, hr: -0.8 }, 'back.out(1.6)'); look(T.lift, 5 * F, 0.72, 0.02); look(T.lift + 7 * F, 0.42, 0.62, -0.62, 'sine.inOut');
    to(T.peel, T.lift - T.peel, { peel: 0.12 }, 'sine.out'); to(T.lift, T.peeled - T.lift, { peel: 1 }, 'power1.inOut'); to(T.peeled - 0.06, T.caught - T.peeled + 0.06, { fallTo: 1 }, 'power2.in');
    // the trip: a breath on the wire, then the slope takes it. His head goes after it
    to(T.flick, T.land - T.flick - HOP, { copy: 1 }, 'power1.in'); to(T.land - HOP, HOP, { hop: 1 }, 'none'); look(T.flick + 2 * F, T.land - T.flick - 3 * F, 1, -0.75, 'sine.in');
    to(T.flick, 0.95, { hx: -0.01, hy: -0.012, hr: 3.4 }, 'sine.inOut'); to(T.flick + 0.1, 0.6, { squint: 0.4 }, 'sine.inOut');
    // the blow: a hard blink on it, then wide
    to(T.stampDown - 7 * F, 6 * F, { brow: 1.4, blink: -0.14, squint: 0 }, 'power2.out'); to(T.counted, F, { blink: 1, hy: -0.045 }, 'none'); to(T.counted + 3 * F, 4 * F, { blink: -0.1, hy: 0.01, brow: 1.7 }, 'back.out(2)');
    look(T.counted + 2 * F, 2 * F, 0.9, -0.5); look(T.wedgeDown - 2 * F, 4 * F, 0.78, 0.35); to(T.wedgeDown, 7 * F, { brow: 0.35, blink: 0.02, hr: -1 });
    // the late one gives up; the pole rocks; he looks from one to the other
    to(T.fold, T.folded - T.fold, { fold: 1 }, 'power2.in'); to(T.folded, T.wad - T.folded, { drop: 1 }, 'power2.in'); to(T.wad, 0.5, { roll: 1 }, 'power2.out'); look(T.fold + F, 3 * F, 0.6, -0.1); look(T.folded + F, 5 * F, 0.55, -0.85, 'power2.in'); look(T.tip - 2 * F, 3 * F, 0.85, 0.45);
    // it goes. Alarm, and up at the page
    to(T.tip, 5 * F, { brow: 2, blink: -0.18, hx: -0.02, hy: 0.02, hr: -3 }, 'back.out(1.8)'); look(T.tip + 4 * F, 6 * F, 1, -0.2, 'power2.in'); look(T.poleDown + 2 * F, 3 * F, 0.3, 1); to(T.poleDown + 3 * F, 8 * F, { hy: -0.06, hr: 2, brow: 2.15 }, 'power2.in');
    // the page lands, springs a hand's breadth, and lies; the light stays under its edge
    to(T.thud - F, 3 * F, { glow: 1 }, 'power2.out'); to(T.thud, 3 * F, { rest: 1 }, 'power1.out'); to(T.thud + 3 * F, 3 * F, { rest: 0 }, 'power1.in'); to(T.thud + 6 * F, 2 * F, { rest: 0.22 }, 'power1.out'); to(T.thud + 8 * F, 3 * F, { rest: 0 }, 'power1.in');
    to(T.shut + 0.35, 1.2, { glow: 0.82 }, 'sine.inOut'); 
    // he looks in under it: at the stamped copy, then at us
    to(T.shut + 2 * F, F, { brow: 0.4, blink: 0.3, squint: 0.1, hx: 0, hy: 0, hr: 0, lookX: 0.2, lookY: 0.1 }); to(T.peek, 0.5, { peek: 1 }, 'back.out(1.3)'); to(T.peek + 0.1, 0.3, { blink: -0.05, brow: 1 }, 'power2.out'); look(T.peek + 0.4, 5 * F, 0.95, -0.35); blink(T.peek + 1.1, 0); look(T.peek + 1.16, 3 * F, -0.12, -0.1); to(T.peek + 1.3, 0.35, { squint: 0.42, brow: 0.8 });
    tl.set({}, {}, T.end - COVER.start);
  }
  get mouth(): Mouth { let m: Mouth = 'curious'; for (const [at, w] of MOUTH) if (this.t >= at) m = w; return m; }
  /** seconds since the mouth last changed */
  get mouthAge(): number { let a = -9; for (const [at] of MOUTH) if (this.t >= at) a = at; return this.t - a; }
  /** Goes to time t. Going back starts the story again from its first line. */
  to(t: number) {
    t = Math.min(Math.max(t, COVER.start), T.end); if (t < this.t) { this.story = begin(); this.next = 0; } this.t = t; this.tl.time(t - COVER.start);
    while (this.next < CUES.length && CUES[this.next][0] <= t + 1e-6) { ask(this.story, CUES[this.next][1]); this.next++; }
    const s = this.story, at = clip(t - T.tip); this.fall = s.pole === 'stands' ? 0 : s.page === 'up' ? Math.min(at, C.tip * F) : at; this.jolt = Math.min(Math.max(t - COVER.jolt, 0), 8 * F);
  }
}
