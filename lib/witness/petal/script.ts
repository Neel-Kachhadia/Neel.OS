// The new opening of "The Third Witness" (STORY.md, the locked version): what happens when, and what it waits for. Pure logic, no drawing.
// Two clocks: `s` is the story and stands still while it waits for the visitor; `t` is the world (rain, breathing) and never stops.
export type Say = 'card58' | '58' | '26';
export type Line = { at: number; for: number; who: Say; say: string };
/** the beats, in story seconds */
export const AT = { sees: 5.4, glad: 6.1, leans: 6.9, petals: 8.1, each: 1.46, wait: 14.1, ticket: 15.9, sticks: 16.5, back: 16.2, leaves: 20.4, flash: 25.2, flashEnd: 26.75, dark: 28.9, turns: 28.3, comes: 28.95, here: 32.2, bends: 32.35, rises: 34.0, up: 35.1, real: 35.9, finds: 40.3, us: 41.7, asks: 42.1, still: 44.2, soft: 45.5, too: 46.0, looks: 50.2, wipe: 51.6, hears: 53.0, fades: 57.8, end: 59.4 } as const;
export const OPEN = 7.7; /** from here on the glass takes a finger's mark */
export const WAITS_FOR = 6, HERS = 2.5, /** after the last stroke: do they go on? */ GRACE = 0.85, HINT = 12, GIVES_UP = 30;
export const HINTS = { mouse: 'Wipe the glass', touch: 'Wipe the glass with your finger', keys: 'Press Space to wipe the glass' };
// every line [DRAFT] (COPY_REVIEW.md)
export const lines = (by: 'you' | 'she'): Line[] => [
  { at: 1.0, for: 3.5, who: 'card58', say: 'Bombay, 1958. The last tram of the night.' },
  { at: AT.real, for: 2.2, who: '58', say: 'She was real.' },
  { at: AT.asks, for: 2.1, who: '58', say: by === 'you' ? 'You drew that?' : 'You saw her draw that?' },
  { at: AT.too, for: 3.2, who: '58', say: 'Then you remember her too.' },
  { at: AT.hears, for: 4.4, who: '26', say: 'I can hear a tram. There are no trams here.' },
];
export type Hold = 'petal' | 'hers' | 'wipe' | null;
export class Story {
  s = 0; /** what it stands still for */ hold: Hold = null; /** how long she has been waiting, 0..6 */ w = 0; /** how far she is with the fifth, seconds */ hers = 0; /** who drew it */ by: 'you' | 'she' | null = null; /** seconds since he began to wait for the wipe */ asked = 0; wiped = false; over = false; /** the finger is on the glass */ down = false; private since = 0; private misses = 0;
  /** a mark was begun, or goes on */
  touch(on: boolean) { this.down = on; this.since = 0; }
  /** a line is finished. fifth: it went through the empty place */
  drew(fifth: boolean) { this.since = 0; if (fifth) { this.by ??= 'you'; return; } if (this.hold === 'petal' && this.misses++ < 2) this.w = Math.min(this.w, 1.6); /* somewhere else: she looks, and shows the place again */ }
  wipe() { if (this.hold === 'wipe') { this.wiped = true; this.hold = null; } }
  step(dt: number) {
    if (this.over) return; this.since += dt;
    if (this.hold === 'petal') { if (this.down) return; if (this.by) { if (this.since > GRACE) this.hold = null; return; } if (this.since < 0.5 && this.misses) return; this.w += dt; if (this.w >= WAITS_FOR) { this.hold = 'hers'; this.hers = 0; this.by = 'she'; } return; }
    if (this.hold === 'hers') { this.hers += dt; if (this.hers >= HERS) this.hold = null; return; }
    if (this.hold === 'wipe') { if (this.down) return; this.asked += dt; if (this.asked > GIVES_UP) { this.hold = null; this.s = AT.fades; } return; }
    if (this.down && this.s > AT.wait && this.s < AT.wait + 0.8) return; // (they draw on: she only watches)
    const to = this.s + dt; if (this.s < AT.wait && to >= AT.wait) { this.s = AT.wait; if (!this.by || this.down) { this.hold = 'petal'; this.w = 0; } return; }
    if (this.s < AT.wipe && to >= AT.wipe && !this.wiped) { this.s = AT.wipe; this.hold = 'wipe'; this.asked = 0; return; }
    this.s = to; if (this.s >= AT.end) this.over = true;
  }
  /** marks count while she is there; and again when he waits for the wipe */
  get takes(): 'finger' | 'wipe' | null { return this.s >= OPEN && this.s < AT.wait + 1.2 && this.hold !== 'hers' ? 'finger' : this.s >= AT.wipe && this.s < AT.fades ? 'wipe' : null; }
  get line(): Line | null { let l: Line | null = null; for (const q of lines(this.by ?? 'she')) if (this.s >= q.at && this.s < q.at + q.for) l = q; return l?.who === '26' && !this.wiped ? null : l; }
  get hint() { return this.hold === 'wipe' && this.asked > HINT; }
}
