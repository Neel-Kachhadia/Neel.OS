// The score: what each thing on the stage is doing at time t. The numbers come from one paused gsap timeline, read at t; the events go
// through the rules, and what the rules refuse is not shown. Any t can be asked for, in any order.
import { gsap } from './clock';
import { ask, begin, type Ask, type Story } from './rules';
import { COVER, F, T } from './timing';

const CUES: [number, Ask][] = [[T.jam, 'jam'], [T.token, 'token'], [T.peel, 'copy'], [T.flick, 'flick'], [T.land, 'land'], [T.counted, 'count'], [T.folded, 'void'], [T.tip, 'tip'], [T.poleDown, 'poleDown'], [T.poleDown, 'fall'], [T.shut, 'shut']];
const start = () => ({
  push: 0, open: 0, eye: 0, blink: 0, lookX: -0.6, lookY: 0.1, brow: 0, first: 0, strain: 0, twitch: 0, fold: 0, drop: 0, tokenIn: 0, token: 0, clink: 0, peel: 0, ruler: 0, copy: 0, hop: 0, stamp: 0, catch: 0, dolly: 0, follow: 0, back: 0,
});
export type Values = ReturnType<typeof start>;

export class Score {
  readonly v: Values = start(); story: Story = begin(); t = COVER.start; private tl: gsap.core.Timeline; private next = 0; /** the page-fall clip's time in seconds: held at the pole's last frame until the rules let the page go */ fall = 0; jolt = 0;
  constructor() {
    const v = this.v, tl = (this.tl = gsap.timeline({ paused: true })), to = (at: number, d: number, o: Partial<Values>, ease = 'power2.inOut') => tl.to(v, { ...o, duration: d, ease }, at - COVER.start);
    to(COVER.push, -COVER.push, { push: 1 }, 'power2.in');
    to(0, T.open * 0.72, { open: 1.035 }, 'power2.inOut'); to(T.open * 0.72, T.open * 0.28, { open: 1 }, 'sine.inOut'); to(0.02, 0.5, { eye: 1 }, 'back.out(1.1)');
    to(T.run, T.jam - T.run, { first: 1 }, 'power1.in'); to(T.run, T.jam - T.run, { lookX: -0.42, lookY: -0.12 }, 'power1.inOut');
    for (const [at, n] of [[T.strain1, 1], [T.strain2, 1.25]]) { to(at, 0.2, { strain: n }, 'power2.out'); to(at + 0.2, 0.09, { strain: -0.25 }, 'power3.in'); to(at + 0.29, 0.22, { strain: 0 }, 'back.out(2)'); }
    to(1.5, 0.07, { blink: 1 }, 'power1.in'); to(1.6, 0.12, { blink: 0 }, 'power1.out'); to(1.95, 0.35, { brow: 1 });
    to(T.token - 0.22, 0.2, { tokenIn: 1 }, 'back.out(1.4)'); to(T.token, T.paid - T.token, { token: 1 }, 'power2.in'); to(T.paid, 0.03, { clink: 1 }, 'none'); to(T.paid + 0.03, 0.2, { clink: 0 }, 'power2.out'); to(T.token - 0.2, 0.2, { lookY: 0.05, lookX: -0.2 }); to(T.token, 0.24, { lookX: -0.4, lookY: -0.7 });
    to(T.peel, T.peeled - T.peel, { peel: 1 }, 'back.out(1.3)'); to(T.peel, 0.2, { lookY: -0.4 });
    to(T.flick - 0.3, 0.17, { ruler: 1 }, 'power2.out'); to(T.flick - 0.13, 0.08, { ruler: 0.72 }, 'power1.inOut'); to(T.flick - 0.05, 0.07, { ruler: 1.35 }, 'power3.in'); to(T.flick + 0.1, 0.3, { ruler: 0 }, 'power2.in');
    to(T.flick, T.land - T.flick - 0.13, { copy: 1 }, 'power1.out'); to(T.land - 0.13, 0.13, { hop: 1 }, 'power1.in'); to(T.flick + 0.04, 0.4, { lookX: 0.62, lookY: -0.35 }, 'power2.out'); to(T.flick, 0.5, { follow: 1 }, 'power2.out');
    to(T.stampDown - 0.08, 0.08, { stamp: -0.12 }, 'power1.out'); to(T.stampDown, T.counted - T.stampDown, { stamp: 1 }, 'power3.in'); to(T.counted + 0.1, 0.24, { stamp: 0 }, 'power2.inOut'); to(T.counted, 0.09, { catch: 1 }, 'power2.out');
    to(T.twitch, 0.05, { twitch: 1 }, 'none'); to(T.twitch + 0.05, 0.06, { twitch: -0.8 }, 'none'); to(T.twitch + 0.11, 0.03, { twitch: 0 }, 'none'); to(T.twitch, 0.16, { lookX: -0.42, lookY: -0.12 }, 'power2.out');
    to(T.fold, T.folded - T.fold, { fold: 1 }, 'power2.in'); to(T.folded, 0.24, { drop: 1 }, 'power2.in');
    to(T.tip - 0.12, 0.14, { lookX: 0.35, lookY: 0.2 }); to(T.poleDown - 0.05, 0.12, { lookX: 0, lookY: 0.75, brow: 2 }, 'power2.out'); to(T.poleDown + 0.12, 5 * F, { blink: 1 }, 'power2.in');
    to(0, T.still, { dolly: 1 }, 'sine.inOut'); to(T.folded - 0.1, 0.5, { back: 1 }, 'sine.inOut'); tl.set({}, {}, T.end - COVER.start);
  }
  /** Goes to time t. Going back starts the story again from its first line. */
  to(t: number) {
    t = Math.min(Math.max(t, COVER.start), T.end); if (t < this.t) { this.story = begin(); this.next = 0; } this.t = t; this.tl.time(t - COVER.start);
    while (this.next < CUES.length && CUES[this.next][0] <= t + 1e-6) { ask(this.story, CUES[this.next][1]); this.next++; }
    const s = this.story, clip = Math.max(0, t - T.tip); this.fall = s.pole === 'stands' ? 0 : s.page === 'up' ? Math.min(clip, 6 * F) : Math.min(clip, 18 * F); this.jolt = Math.min(Math.max(t - COVER.jolt, 0), 8 * F);
  }
}
