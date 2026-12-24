// "The Third Witness", the whole film as a rough cut (STORY.md): what is said, when, and the four things only the visitor can do. Pure logic.
// Two clocks. `s` is the story: it stops where the film needs the visitor. `t` is the world: rain, traffic, breathing. It never stops.
export type Who = '58' | '26' | 'both' | 'signal' | 'police' | 'card';
export type Act = 'tap' | 'wipe' | 'pull' | 'press';
export type Line = { at: number; for: number; who: Who; say: string };

/** where each scene starts, in story seconds */
export const SCENE = { tram: 0, sees: 25, other: 50, half: 81, together: 111, through: 130, three: 153, end: 175 };
export const NAMES: [keyof typeof SCENE, string][] = [['tram', 'The last tram'], ['sees', 'He sees you'], ['other', 'The other one'], ['half', 'Half a tram'], ['together', 'Bring us together'], ['through', 'Through the glass'], ['three', 'Three witnesses']];

// every line [DRAFT] (COPY_REVIEW.md)
export const LINES: Line[] = [
  { at: 0.8, for: 3.6, who: 'card', say: 'Bombay, 1958. The last tram.' },
  { at: 38.4, for: 99, who: '58', say: 'You saw that, didn’t you?' },
  { at: 42.6, for: 3.4, who: '58', say: 'Good. Then I’m not mad.' },
  { at: 56.6, for: 2.8, who: 'card', say: 'The same street. 2026.' },
  { at: 60.4, for: 4.6, who: '26', say: 'I can hear a tram. There are no trams here.' },
  { at: 67.6, for: 3.4, who: '58', say: 'Who are you looking at?' },
  { at: 99.4, for: 4.2, who: 'signal', say: 'I can’t send it till they clear the line.' },
  { at: 104.4, for: 4.2, who: 'police', say: 'I can’t clear the line till it comes.' },
  { at: 114.2, for: 3.0, who: 'both', say: 'I can only see half of it.' },
  { at: 118.2, for: 99, who: 'both', say: 'Can you bring us together?' },
  { at: 126.2, for: 99, who: 'both', say: 'Now.' },
  { at: 131.7, for: 2.8, who: 'both', say: 'You look familiar.' },
  { at: 168.4, for: 4.5, who: '58', say: 'Come on. There are other cases.' },
];
/** the story stops at `at` until it is done; a visitor who is early by up to `early` seconds has done it already */
export const WAITS: { act: Act; at: number; early: number; hint: Record<'mouse' | 'touch' | 'keys', string>; done: string }[] = [
  { act: 'tap', at: 41.2, early: 1.8, hint: { mouse: 'Tap the glass', touch: 'Tap the glass', keys: 'Press Space to tap the glass' }, done: 'You tap the glass. He hears it.' },
  { act: 'wipe', at: 54.6, early: 7.4, hint: { mouse: 'Wipe her flower away', touch: 'Wipe her flower away with your finger', keys: 'Press Space to wipe her flower away' }, done: 'Where her flower was, the glass is clear, and the street behind it is Mumbai, 2026.' },
  { act: 'pull', at: 121.4, early: 0, hint: { mouse: 'Drag the two years together', touch: 'Drag the two years together', keys: 'Press Space to pull the two years together' }, done: 'The two years meet. So do two hands, on the crack between them.' },
  { act: 'press', at: 127.2, early: 1.0, hint: { mouse: 'Press the glass', touch: 'Press the glass', keys: 'Press Space' }, done: 'Both lights turn green.' },
];
/** after this long one hint; and only this long after it, and not while they are trying, he stops asking */
export const HINT = 4, PATIENCE = 12;
/** if nobody helps: he nods, sits down by the rails, and the site opens. Seconds since he gave up */
export const ALONE = { nod: 0.6, say: 1.6, sit: 5.2, open: 11 };

export class Director {
  s = 0; /** what the story is waiting for */ wait: Act | null = null; waited = 0; hint = false; done = new Set<Act>(); /** seconds since he gave up on us, or -1 */ alone = -1; missed: Act | null = null; private tried = -9; over = false;
  /** they did it. True if the story wanted it */
  act(a: Act): boolean { const w = WAITS.find((q) => q.act === a)!; if (this.done.has(a) || this.alone >= 0 || this.s < w.at - w.early) return false; this.done.add(a); if (this.wait === a) { this.wait = null; this.hint = false; this.s = w.at; } /* whoever finds the flower early needn't wait to be asked */ if (a === 'wipe') this.s = Math.max(this.s, w.at); return true; }
  /** they are trying: nobody gives up on a person who is trying */
  trying() { this.tried = this.waited; }
  step(dt: number) {
    if (this.over) return; if (this.alone >= 0) { this.alone += dt; return; }
    if (this.wait) { this.waited += dt; this.hint = this.waited >= HINT; if (this.waited > PATIENCE && this.waited - this.tried > 3) { this.alone = 0; this.missed = this.wait; this.hint = false; } return; }
    const to = this.s + dt; for (const w of WAITS) if (!this.done.has(w.act) && this.s < w.at + 1e-6 && to >= w.at) { this.s = w.at; this.wait = w.act; this.waited = 0; this.tried = -9; return; }
    this.s = to; if (this.s >= SCENE.end) this.over = true;
  }
  /** they came back for the half tram: the story stands where they left it */
  back() { if (this.missed) { this.alone = -1; this.wait = this.missed; this.waited = 0; this.hint = false; this.tried = -9; this.missed = null; } }
  get line(): Line | null {
    if (this.alone >= 0) return this.alone > ALONE.say && this.alone < ALONE.say + 3.2 ? { at: 0, for: 3, who: '58', say: 'Then I’ll wait.' } : null;
    let l: Line | null = null; for (const q of LINES) if (this.s >= q.at) l = q; if (!l) return null; const w = WAITS.find((q) => q.at >= l!.at && q.at < l!.at + 4); // (a question stands until it has been answered)
    return this.s < l.at + l.for && !(w && l.for > 90 && this.done.has(w.act) && this.s > w.at + 0.1) ? l : null;
  }
  get scene(): keyof typeof SCENE { let n: keyof typeof SCENE = 'tram'; for (const [k] of NAMES) if (this.s >= SCENE[k]) n = k; return n; }
}
