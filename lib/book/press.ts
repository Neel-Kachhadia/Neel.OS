// The visitor's press: it bends the cover or the page, and they push back like springs. Only added bend: it knows nothing of the story.
const HZ = 240;
const unit = (x: number) => Math.min(1, Math.max(0, x || 0));
// A single chain can't twist. Let the corners yield more, with support a little off centre.
const give = (across: number) => 0.76 + 0.65 * (across - 0.4) ** 2;
const zeros = (n: number) => Array<number>(n).fill(0);
const strip = (n: number) => ({ tilt: zeros(n), speed: zeros(n), load: zeros(n), bend: zeros(n) });
type Strip = ReturnType<typeof strip>;

function press({ tilt, speed, load }: Strip, at: number, force: number, board: boolean, tap: boolean) {
  // Share one fingertip's force between joints, even at the ends.
  let sum = 0;
  for (let i = 0; i < load.length; i++) {
    const d = i - at * (load.length - 1);
    load[i] = Math.exp(-d * d); sum += load[i];
  }
  for (let i = 0; i < load.length; i++) {
    load[i] *= -force / sum;
    if (board && i) load[i] += 0.92 * load[i - 1]; // the stiff board takes the load together
    // Even a tap wholly between ticks lands. Repeated downs can't stack the impulse.
    if (tap) speed[i] = Math.min(speed[i], (load[i] - tilt[i]) * (board ? 40 : 7));
  }
}

function tick({ tilt, speed, load }: Strip, k: number, drag: number, carry: number) {
  // Paper follows the previous strip's actual tilt. Work backwards so the wave takes time.
  for (let i = tilt.length - 1; i >= 0; i--) {
    const to = load[i] + (i ? carry * tilt[i - 1] : 0);
    speed[i] += (k * (to - tilt[i]) - drag * speed[i]) / HZ;
    tilt[i] += speed[i] / HZ;
  }
}

function pose({ tilt, bend }: Strip, low: number, high: number, joint: number) {
  // The rig wants relative turns. Limit the pose without feeding clipped values back into the springs.
  let prev = 0;
  for (let i = 0; i < tilt.length; i++) {
    const angle = Math.max(low, Math.min(high, tilt[i]));
    bend[i] = Math.max(-joint, Math.min(joint, angle - prev));
    prev += bend[i];
  }
}

export class Press {
  private board = strip(5); private page = strip(8);
  private held = false; private ticks = 0;
  /** u, v: where on the board or page, 0..1 (cover: spine to free edge, foot to head; page: left to right, hinge to free edge) */
  down(u: number, v: number) {
    u = unit(u); v = unit(v);
    press(this.board, u, (1.8 + 2.2 * u) * give(v), true, !this.held);
    press(this.page, v, (3 + 0.5 * v) * give(u), false, !this.held);
    this.held = true;
  }
  up() { this.held = false; this.board.load.fill(0); this.page.load.fill(0); }
  step(dt: number) {
    if (!(dt > 0)) return;
    this.ticks += Math.min(dt, 0.064) * HZ;
    const n = Math.floor(this.ticks + 1e-9);
    this.ticks -= n;
    for (let i = 0; i < n; i++) {
      tick(this.board, 2304, 68, 0);
      tick(this.page, 441, 22, 0.84);
    }
    pose(this.board, -5, 3, 4);
    pose(this.page, -4, 6, 5);
  }
  /** added degrees for the cover's 5 bones: + opens, - pushes it in */
  get cover(): number[] { return this.board.bend; }
  /** added degrees for the page's 8 bones: + lifts the free end */
  get sheet(): number[] { return this.page.bend; }
}
