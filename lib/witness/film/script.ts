// "The Third Witness" (STORY.md): what is said, when, and the four things only the visitor can do. Pure logic.
// Two clocks. `s` is the story: it stops where the film needs the visitor. `t` is the world: rain, traffic, breathing. It never stops.
/** who speaks: the year decides the side and the look of the words (paper on the left, a phone message on the right) */
export type Who = '58' | '26' | 'signal' | 'police' | 'card58' | 'card26' | 'bell';
export type Act = 'tap' | 'wipe' | 'carry' | 'press';
export type Line = { at: number; for: number; who: Who; say: string };

/** where each scene starts, in story seconds */
export const SCENE = { tram: 0, sees: 21, other: 35, half: 54, message: 70, through: 92.6, three: 126.6, end: 146.8 };
export const NAMES: [keyof typeof SCENE, string][] = [['tram', 'The last tram'], ['sees', 'He sees you'], ['other', 'The other one'], ['half', 'Half a tram'], ['message', 'Carry the message'], ['through', 'Through the glass'], ['three', 'Three witnesses']];

// every line [DRAFT] (COPY_REVIEW.md)
export const LINES: Line[] = [
  { at: 0.15, for: 1.5, who: 'bell', say: 'Ting. Ting.' },
  { at: 1.7, for: 3.4, who: 'card58', say: 'Bombay, 1958. The last tram of the night.' },
  { at: 27.8, for: 99, who: '58', say: 'You saw that, didn’t you?' },
  { at: 29.7, for: 2.2, who: '58', say: 'Good. Then I’m not mad.' },
  { at: 32.3, for: 99, who: '58', say: 'That’s hers. She was on it.' },
  { at: 36.4, for: 2.6, who: 'card26', say: 'The same street. 2026.' },
  { at: 39.8, for: 4.2, who: '26', say: 'I can hear a tram. There are no trams here.' },
  { at: 45.2, for: 2.8, who: '58', say: 'Who are you looking at?' },
  { at: 58.8, for: 3.7, who: 'signal', say: 'I can’t send it till they clear the line.' },
  { at: 63, for: 3.7, who: 'police', say: 'I can’t clear the line till it comes.' },
  { at: 74.4, for: 2.6, who: '58', say: 'You can see them both.' },
  { at: 78.8, for: 99, who: '58', say: 'Take it across.' },
  { at: 91.4, for: 99, who: '58', say: 'Now.' },
  { at: 103.9, for: 2.0, who: '58', say: 'You look familiar.' },
  { at: 106.4, for: 1.9, who: 'bell', say: 'Ting. Ting.' },
  { at: 108.2, for: 2.9, who: '26', say: 'There are no trams here.' },
  { at: 139.1, for: 2.4, who: '58', say: 'Come on. There are other cases.' },
];
/** the story stops at `at` until it is done; a visitor who is early by up to `early` seconds has done it already */
export const WAITS: { act: Act; at: number; early: number; hint: Record<'mouse' | 'touch' | 'keys', string>; done: string }[] = [
  { act: 'tap', at: 29.4, early: 1.6, hint: { mouse: 'Tap the glass', touch: 'Tap the glass', keys: 'Press Space to tap the glass' }, done: 'You tap the glass. He hears it.' },
  { act: 'wipe', at: 35, early: 2.6, hint: { mouse: 'Wipe her flower away', touch: 'Wipe her flower away with your finger', keys: 'Press Space to wipe her flower away' }, done: 'Where her flower was, the glass is clear, and the street behind it is Mumbai, 2026. A young man with the same face kneels there and listens to the road.' },
  { act: 'carry', at: 80.2, early: 0, hint: { mouse: 'Drag the slip across to 2026', touch: 'Drag the slip across to 2026', keys: 'Press Space to carry the slip across' }, done: 'The slip crosses the line and is a message on the officer’s phone. Under it stands: 68 years ago. He reads it twice, and turns his light green. The green runs back along the rail, the light of 1958 turns green too, and the man in the hat smiles.' },
  { act: 'press', at: 92.4, early: 0.9, hint: { mouse: 'Press the glass', touch: 'Press the glass', keys: 'Press Space' }, done: 'The glass bursts into rain, and the tram goes through.' },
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
