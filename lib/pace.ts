// One speed limit for everybody on the site, in body heights a second, and the only code that moves people, trams and the page by
// itself. The scroll (or a press) decides when somebody starts; time decides how fast. Every step is taken with a frame time that is
// never longer than SLICE, so 30, 60, 120 and 144 pictures a second give the same speed and a stutter is never made up for.
export const WALK = 0.68, WALK_MAX = 0.8, HURRY = 1.3, HURRY_MAX = 1.4, RUN = 2.1, RUN_MAX = 2.5;
/** Full strides a second, at most: walking, running. */
export const STRIDES = { walk: 1.25, run: 1.6 };
/** The longest time one picture may stand for (s): 10 pictures a second. Slower than that, everybody is slower too, never in a rush. */
export const SLICE = 0.1;
export const slice = (dt: number) => Math.max(0, Math.min(SLICE, dt));

/** The scroll of a case's street, in screens after its stop is pinned: the last of the ride, the arrival, the door that opens onto the room. */
export const RIDE = 0.1, ARRIVE = 0.45, IRIS = 0.35;

/** The clock of everybody who stands (s; 0: nothing moves, reduced motion and still pictures): the engine sets it, lib/person breathes by it. */
export const life = { t: 0 };

/** Something that has gone x of its way and goes at v now. */
export type Go = { x: number; v: number };
/** Moves `o` on toward `to`, no faster than `top`, gathering speed at `up` and braking at `down` (per second, each second), so that it
 *  comes to a stand exactly there. It may be given a new end at any time: it brakes first, then turns. */
export function go(o: Go, to: number, top: number, up: number, down: number, dt: number): Go {
  const n = Math.max(1, Math.ceil(slice(dt) / (1 / 240))), h = slice(dt) / n;
  for (let i = 0; i < n; i++) {
    const far = to - o.x, want = Math.sign(far) * Math.min(top, Math.sqrt(2 * down * Math.abs(far))), slows = Math.abs(want) < Math.abs(o.v) || want * o.v < 0, k = (slows ? down * 1.15 : up) * h;
    o.v += Math.max(-k, Math.min(k, want - o.v)); const x = o.x + o.v * h;
    if ((to - x) * far <= 0 && Math.abs(o.v) < Math.sqrt(2 * down * 0.004) + k * 2) { o.x = to; o.v = 0; break; } o.x = x;
  }
  return o;
}
/** How long a walk of `d` heights takes from a stand to a stand (s), at `top` heights a second. */
export const timeFor = (d: number, top = WALK, up = 2.4, down = 2.4) => { const r = top * top / 2 * (1 / up + 1 / down); return d <= 0 ? 0 : d < r ? Math.sqrt(2 * d * (1 / up + 1 / down)) : d / top + top / 2 * (1 / up + 1 / down); };
/** Where somebody is `t` seconds into such a walk (heights). The same curve as `go`, for walks that are drawn from the time of a press. */
export function gone(t: number, d: number, top = WALK, up = 2.4, down = 2.4) {
  const T = timeFor(d, top, up, down); if (t <= 0) return 0; if (t >= T) return d;
  const v = Math.min(top, Math.sqrt(2 * d / (1 / up + 1 / down))), a = v / up, b = v / down; return t < a ? up * t * t / 2 : t < T - b ? v * a / 2 + v * (t - a) : d - down * (T - t) ** 2 / 2;
}

/** The page scrolled for the visitor: a soft start and end, its time from the distance (never more than `top` screens a second). The
 *  visitor's own wheel, touch, key or press of the bar ends it at once. `to` is measured again all the way. */
export function ride(to: () => number, done: (arrived: boolean) => void, top = 1.05) {
  const o: Go = { x: scrollY, v: 0 }, own = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const; let on = true, last = performance.now();
  const end = (ok: boolean) => { if (!on) return; on = false; own.forEach((e) => removeEventListener(e, stop, true)); done(ok); }, stop = () => end(false);
  own.forEach((e) => addEventListener(e, stop, { capture: true, passive: true }));
  const step = (now: number) => { if (!on) return; const H = innerHeight, t = Math.max(0, Math.min(to(), document.documentElement.scrollHeight - H)); go(o, t, top * H, 1.1 * H, 0.9 * H, (now - last) / 1000); last = now; scrollTo({ top: o.x, behavior: 'instant' }); if (o.x === t) end(true); else requestAnimationFrame(step); };
  requestAnimationFrame((now) => { last = now; step(now); }); return stop;
}
