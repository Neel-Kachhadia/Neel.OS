// The visitor's press: it bends the cover or the page, and they push back like springs. Only added bend: it knows nothing of the story.
// (stand-in: one spring for each)
type S = { x: number; v: number };
const step = (s: S, to: number, k: number, c: number, dt: number) => { const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n; for (let i = 0; i < n; i++) { s.v += (k * (to - s.x) - c * s.v) * h; s.x += s.v * h; } };
export class Press {
  private s: S = { x: 0, v: 0 }; private on = false; private u = 0.8;
  /** u, v: where on the board or page, 0..1 (cover: spine to free edge, foot to head; page: left to right, hinge to free edge) */
  down(u: number, v: number) { this.on = true; this.u = u; void v; }
  up() { this.on = false; }
  step(dt: number) { step(this.s, this.on ? 1 : 0, 170, 12, dt); }
  /** added degrees for the cover's 5 bones: + opens, - pushes it in */
  get cover(): number[] { return [0, 0.5, 1, 1, 1].map((w) => -3 * w * this.s.x * this.u); }
  /** added degrees for the page's 8 bones: + lifts the free end */
  get sheet(): number[] { return [0.6, 0.6, 0.6, 0.4, 0, -0.6, -0.8, -0.8].map((w) => 3 * w * this.s.x); }
}
