// "The Book That Wouldn't Shut": the film as one object a page can hold. Plain TypeScript; the page only gives it a canvas and is told
// what changed. Clock (gsap's ticker) -> score (story and numbers) + press (springs) -> stage (the picture).
import { run } from './clock';
import { Press } from './press';
import { Score } from './score';
import { Stage, type Quality } from './stage';
import { COVER, T } from './timing';

export type Tell = { /** the board's corners on screen while the cover shows, else null */ cover: (corners: [number, number][] | null) => void; over: (yes: boolean) => void };
const SLOW = 1 / 50, WATCH = 1.2;
/** between them these moments show everything there is */ const WARM = [-1.5, -0.3, 0.2, 0.5, 1.2, 1.6, 2.45, 2.75, 3.4, 3.9, 4.6, 4.95, 5.2, 5.32, 5.5, 5.8, 5.95, 6, 6.2, 6.3, 6.5, 6.7, 6.9, 7.2, 7.4, 7.7, 7.9, 8, 8.4, 8.8, 9.5];
export class Film {
  readonly score = new Score(); readonly press = new Press(); readonly stage: Stage; /** the frame gaps of this run, in ms */ gaps: number[] = []; /** and where in the film each was */ when: number[] = []; private off: (() => void) | null = null; private gone = false; private hold = false; private slow = 0; private seen = 0; private ended = false; private shown = false;
  constructor(canvas: HTMLCanvasElement, private tell: Tell, quality: Quality, file?: string) { this.stage = new Stage(canvas, quality, file); this.stage.again = () => { if (this.shown) this.show(); }; this.ready = this.stage.ready.then(() => this.warm()); }
  /** Ready means drawn: every part of the film once, behind the first picture. The first drawing of a thing sends its shape and picture to the
   *  graphics card, and that once cost 86 ms in the middle of the film. */
  readonly ready: Promise<void>;
  private async warm() {
    const now = this.score.t, frame = () => new Promise<void>((r) => { const id = setTimeout(r, 100); requestAnimationFrame(() => { clearTimeout(id); r(); }); });
    for (const t of WARM) { this.score.to(t); this.stage.draw(this.score, this.press); await frame(); if (this.gone) return; }
    this.score.to(now); this.stage.draw(this.score, this.press); this.stage.settle(); await frame(); await frame();
  }
  size(w: number, h: number, book: number) { this.stage.resize(w, h, book); if (this.shown) this.show(); }
  play() { this.hold = false; this.off ??= run((dt, gap) => this.frame(dt, gap)); }
  stop() { this.hold = true; }
  replay() { this.score.to(COVER.start); this.play(); this.say(false); }
  skip() { this.score.to(T.end); this.say(true); }
  /** any moment, for recordings and still pictures */
  seek(t: number, dt = 0) { this.stop(); if (dt) this.press.step(dt); this.score.to(t); this.show(true); }
  private say(over: boolean) { if (over !== this.ended) { this.ended = over; this.tell.over(over); } }
  private show(calm = false) { this.shown = true; this.stage.draw(this.score, this.press, calm); this.tell.cover(this.score.t < 0 ? this.stage.corners : null); }
  private frame(dt: number, gap: number) {
    if (this.hold || document.hidden) return; this.press.step(dt); if (this.score.t < T.end) this.score.to(this.score.t + dt); if (this.score.t >= T.end) this.say(true); this.show(); if (gap) { this.gaps.push(gap * 1000); this.when.push(this.score.t); }
    // frames slow for more than a second: the lighter picture, once, and it stays
    if (gap > 0 && gap < 0.2) { this.seen += gap; this.slow += gap > SLOW ? gap : 0; if (this.seen > WATCH) { if (this.slow > this.seen * 0.5) this.stage.lower(); this.seen = this.slow = 0; } }
  }
  dispose() { this.gone = true; this.off?.(); this.stage.dispose(); }
}
/** Two levels, chosen before anything is loaded: from what the device says of itself. */
export function level(): Quality { const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }; return n.connection?.saveData || (n.deviceMemory ?? 8) <= 3 || (n.hardwareConcurrency ?? 8) <= 4 ? 'low' : 'high'; }
