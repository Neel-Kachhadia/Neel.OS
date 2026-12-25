// "The Third Witness" (a test, STORY.md): what he does and when. Pure logic, no drawing: every frame it is told the time, where the visitor's
// hand is and whether they are there, and it answers with a pose. It must read as a man who noticed a person: he is always a little late, his eyes
// go first and the head follows, he looks at the visitor as well as at their hand, and he blinks before he believes it.
// Places are in the painting's own measure: 0..1 across its width, 0..1 down its height.

/** The lens the street was painted through: horizon, focal length in picture heights, eye height in metres. */
export const LENS = { h: 0.557, f: 1.25, y: 1.5, aspect: 1.5 };
/** Metres across, up and away, to a place in the painting. */
export const project = (x: number, y: number, z: number): [number, number] => [0.5 + (x * LENS.f) / z / LENS.aspect, LENS.h + ((LENS.y - y) * LENS.f) / z];

export const WALK = { from: 7.7, speed: 1.02, step: 0.68, see: 2.15 };
export const NEAR = { z: 1.34, lean: 1.06 };
/** Seconds after he first catches sight of the visitor's hand. */
export const BEAT = { eyes: 0.3, blink: 0.62, head: 0.86, stop: 1.15, face: 1.42, lean: 2.35, lamp: 2.6, knock: 3.55, again: 3.87, line: 4.35 };
export const HINT_AFTER = 4, LINE_FOR = 4.2, HEAL = 8;

export type Mood = 'walk' | 'notice' | 'watch' | 'lost';
export type Pose = {
  mood: Mood; z: number; x: number;
  /** which of the sixteen walk drawings, or -1 once he is drawn close */ step: number; /** 0 the walk drawing, 1 the close painting; between them the one is painted over the other */ close: number; bob: number; sway: number;
  /** -1 turned aside (to the picture's left), 0 to us, 1 the other way */ turn: number; tilt: number;
  /** where the eyes point, -1..1 across and down, inside the lids */ gaze: [number, number]; lids: number; /** 1 while he is lost in thought, eyes on the road */ think: number;
  brows: number; mouth: number; lean: number; lamp: number; fist: number; hit: number; breath: number; /** an expression painted for him (which one of the sheet, how much, 0..1) */ fx?: [number, number];
};
export type Heard = { line: boolean; hint: boolean; knocks: number; lost: boolean; back: boolean };
export type Hand = { x: number; y: number; there: boolean; moved: number };

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const ease = (a: number, b: number, t: number) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
/** a move with a small pull back before it and a small settle after it */
const act = (a: number, b: number, t: number) => { const u = clamp((t - a) / (b - a), 0, 1); return u <= 0 ? 0 : u >= 1 ? 1 : ease(0, 1, u) - 0.05 * Math.sin(Math.min(1, u * 3.2) * Math.PI) * (u < 0.3125 ? 1 : 0) + 0.035 * Math.sin(clamp((u - 0.7) / 0.3, 0, 1) * Math.PI); };

export class Man {
  t = 0; pose: Pose; heard: Heard = { line: false, hint: false, knocks: 0, lost: false, back: false };
  /** when he first saw the hand, and when the line was said (-1: not yet) */
  saw = -1; said = -1;
  private z = WALK.from; private stopZ = 0; private stepped = 0; private seen: { x: number; y: number }[] = []; private look: [number, number] = [-0.35, 0.75]; private from: [number, number] = [-0.35, 0.75]; private goal: [number, number] = [-0.35, 0.75]; private jump = -9;
  private next = 0; private nextBlink = 2.4; private blinkAt = -9; private head = -1; private headV = 0; private gone = -1; private backAt = -9; private exit = 0; wipedAt = -1; private atHand = true; private r: () => number; private lastKnock = -9; private soft = 0;
  /** back: how much further off he stays, in metres (a narrow window shows less of him) */
  constructor(private back_ = 0, seed = 1958, from = WALK.from) { this.z = from; let s = seed; this.r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; this.pose = this.make('walk'); }
  private make(mood: Mood): Pose { return { mood, z: this.z, x: 0, step: 0, close: 0, bob: 0, sway: 0, turn: this.head, gaze: this.look, tilt: 0, lids: 0, think: 1, brows: 0, mouth: 0, lean: 0, lamp: 0, fist: 0, hit: 0, breath: 0 }; }

  /** While his close painting is still on its way he comes from further down the street (at most 20 m), and never nearer than the walk drawings allow. */
  far(m: number) { if (this.saw < 0) this.z = Math.min(20, Math.max(this.z, WALK.from + m)); } ready = true;

  /** The visitor has really wiped the glass (not only passed over it). */
  wipedNow() { if (this.said >= 0 && this.wipedAt < 0) this.wipedAt = this.t; }

  /** Eyes don't glide: they wait, then jump, and are there in about 50 ms. */
  private lookAt(g: [number, number], now: number, wait = 0.13) {
    const d = Math.hypot(g[0] - this.goal[0], g[1] - this.goal[1]);
    if (d > 0.13 && now >= this.next) { this.from = [...this.look]; this.goal = g; this.jump = now; this.next = now + wait + this.r() * 0.11; }
    const u = ease(0, 0.03 + 0.035 * Math.min(1, d + 0.4), now - this.jump); this.look = [this.from[0] + (this.goal[0] - this.from[0]) * u, this.from[1] + (this.goal[1] - this.from[1]) * u];
  }

  step(dt: number, hand: Hand): Pose {
    dt = Math.min(dt, 0.1); this.t += dt; const t = this.t, B = BEAT;
    // what he sees of the hand is a seventh of a second old
    this.seen.push({ x: hand.x, y: hand.y }); if (this.seen.length > Math.max(2, Math.round(0.14 / Math.max(dt, 0.004)))) this.seen.shift();
    const old = this.seen[0], n = this.saw < 0 ? -1 : t - this.saw;

    // ---- his feet: he walks until he has seen the visitor and finished the step he is in
    if (this.saw < 0 && this.z < WALK.see + this.back_ && ((hand.there && t - hand.moved < 0.8) || this.z < WALK.see + this.back_ - 0.62)) this.saw = t;
    if (this.stopZ === 0 && n >= B.stop - 0.35) this.stopZ = Math.max(NEAR.z + this.back_, this.z - 0.42);
    const going = this.stopZ ? clamp((this.z - this.stopZ) / 0.34, 0, 1) : 1, slow = this.saw < 0 ? 1 : 0.86;
    if (this.stopZ && going < 0.03) this.z = this.stopZ; else { const v = WALK.speed * slow * (this.stopZ ? Math.max(0.12, Math.sqrt(going)) : 1); if (this.ready || this.z > 3.05) { this.z -= v * dt; this.stepped += v * dt; } }
    // (never seen: he would pass; but a man this close to a window looks up)
    const p = this.make(this.saw < 0 ? 'walk' : this.said < 0 ? 'notice' : 'watch'), phase = this.stepped / WALK.step, close = clamp((2.95 - this.z) / 0.5, 0, 1);
    p.close = close; p.step = close >= 1 ? -1 : Math.floor((phase / 2) * 16) % 16; const amp = this.stopZ ? going : 1;
    p.bob = (0.5 - 0.5 * Math.cos(phase * 2 * Math.PI)) * 0.026 * amp; p.sway = Math.sin(phase * Math.PI) * 0.03 * amp;
    // standing still is never still: he breathes and shifts his weight
    const calm = 1 - amp; p.bob += calm * 0.004 * Math.sin(t * 1.7); p.sway += calm * (0.006 * Math.sin(t * 0.53) + 0.003 * Math.sin(t * 1.21 + 1)); p.x = p.sway * 0.4;

    // ---- the visitor gone, and back
    if (this.said >= 0 && !hand.there && this.gone < 0) { this.gone = t; this.exit = old.x < 0.5 ? -1 : 1; this.heard.lost = true; this.heard.back = false; }
    if (hand.there && this.gone >= 0) { if (t - this.gone > 0.7) { this.backAt = t; this.heard.back = true; } this.gone = -1; this.heard.lost = false; }

    // ---- the lean, the lamp, the two knocks
    const lean = act(B.lean, B.lean + 0.95, n), eye = project(0, 1.63 - 0.07 * lean, this.z - (NEAR.z - NEAR.lean) * lean); p.lean = lean; p.lamp = n < 0 ? 0 : act(B.lamp, B.lamp + 0.85, n);
    const one = (at: number) => { const q = n - at; return q < -0.16 ? 0 : q < 0 ? Math.pow(1 + q / 0.16, 2) : q < 0.05 ? 1 : 1 - ease(0.05, 0.2, q); };
    p.fist = n < 0 ? 0 : ease(B.knock - 0.6, B.knock - 0.18, n) * (1 - ease(B.again + 0.55, B.again + 1.15, n)); p.hit = Math.max(one(B.knock), one(B.again));
    const knocks = n >= B.again ? 2 : n >= B.knock ? 1 : 0; if (knocks > this.heard.knocks) { this.heard.knocks = knocks; this.lastKnock = t; }

    // ---- where he looks
    let want: [number, number] = [-0.35, 0.75], turn = -1, face = 0;
    const at = (x: number, y: number): [number, number] => [clamp((x - eye[0]) * 3.1, -1, 1), clamp((y - eye[1]) * 2.5, -0.8, 0.95)];
    if (n >= B.eyes) {
      const toHand = at(old.x, old.y), toUs: [number, number] = [0, 0.02];
      if (n < B.face) want = hand.there ? toHand : toUs; // the hand first ...
      else { // ... then the person: he goes to and fro between the two, longer on whichever is doing something
        const busy = t - hand.moved < 0.5; if (t > this.soft) { this.atHand = busy ? this.r() < 0.78 : this.r() < 0.3; this.soft = t + (this.atHand ? 0.9 : 0.75) + this.r() * 1.1; }
        want = n > B.knock - 0.5 && n < B.line + 1.5 ? toUs : this.atHand && hand.there ? toHand : [toUs[0] + (this.r() - 0.5) * 0.02, toUs[1]];
      }
      turn = n < B.head ? -1 : hand.there ? clamp((old.x - eye[0]) * 0.42, -0.2, 0.2) : 0; face = ease(B.face, B.face + 0.3, n) * (1 - 0.55 * ease(B.lean, B.lean + 0.8, n));
    }
    if (this.gone >= 0) { // looks where the hand went out, then one way, then the other, then waits for us
      p.mood = 'lost'; const q = t - this.gone, s = this.exit, loop = q < 1.1 ? 0 : (q - 1.1) % 7.4;
      if (q < 0.45) { want = at(old.x, old.y); turn = 0; } else if (q < 1.1) { want = [s, 0.05]; turn = s * 0.12; }
      else if (loop < 1.7) { want = [s * (loop < 1 ? 0.95 : 0.4), 0.02]; turn = s; } else if (loop < 2.3) { want = [-s * 0.8, 0.1]; turn = 0; } else if (loop < 4.1) { want = [-s * (loop < 3.2 ? 0.95 : 0.35), loop < 3.2 ? 0.02 : 0.4]; turn = -s; } else if (loop < 4.6) { want = [0, 0.3]; turn = 0; } else { want = [Math.sin(q) > 0.3 ? 0.35 : -0.05, 0.05]; turn = 0; }
      face = 0.75; p.x += -0.02 * this.head;
    }
    const b = t - this.backAt; if (b < 2.4 && this.gone < 0) { if (b < 0.32) turn = this.head > 0.4 ? 1 : this.head < -0.4 ? -1 : 0; face = Math.max(face, 0.9 * (1 - ease(0.9, 1.9, b))); if (b > 0.7) want = [0, 0.02]; }
    // the head is heavier than the eyes: a spring, and while it turns the eyes hold what they found
    const w = 11, z = 0.82; for (let i = 0, h = dt / 4; i < 4; i++) { this.headV += (w * w * (turn - this.head) - 2 * z * w * this.headV) * h; this.head += this.headV * h; }
    p.turn = this.head; p.tilt = -0.025 * this.headV * 0.12 + 0.012 * Math.sin(t * 0.41);
    this.lookAt(want, t, n < B.face ? 0.05 : 0.13);
    p.gaze = [this.look[0] + 0.02 * Math.sin(t * 2.3), this.look[1] + 0.015 * Math.sin(t * 1.9 + 2)]; p.think = n >= B.eyes ? 0 : 1; if (n >= 0 && n < B.eyes) this.look = [-0.6, 0.6];

    // ---- lids: tired while he thinks, one blink before he believes it, and one with most big looks away
    const force = n >= B.blink && n - dt < B.blink; const back = b >= 0.36 && b - dt < 0.36; if (force || back) { this.blinkAt = t; this.nextBlink = t + (force ? 4.4 : 3.2); }
    else if (t > this.nextBlink && !(n >= 0 && n < B.line)) { this.blinkAt = t; this.nextBlink = t + (this.r() < 0.16 ? 0.32 : 2.3 + this.r() * 3); }
    const k = t - this.blinkAt, shut = k < 0 || k > 0.24 ? 0 : k < 0.07 ? k / 0.07 : k < 0.11 ? 1 : 1 - (k - 0.11) / 0.13; p.lids = Math.max(shut, n >= B.eyes && n < B.eyes + 0.09 ? 0.45 : 0); // (the lids come up as the eyes do)
    p.brows = clamp(face, 0, 1);

    // ---- the line, and what a visitor who does nothing is told
    if (this.said < 0 && n >= B.line) this.said = t; const s = this.said < 0 ? -1 : t - this.said;
    // "You saw that, didn't you?": he says it, we don't hear it through the glass
    const say = [0.05, 0.55, 0.25, 0.8, 0.5, 0.1, 0, 0.35, 0.7, 0.3, 0.6, 0.2, 0]; p.mouth = s >= 0 && s < say.length * 0.115 ? say[Math.floor(s / 0.115)] : 0; if (n > B.face && n < B.face + 0.75) p.mouth = 0.22 * ease(B.face, B.face + 0.2, n);
    p.breath = s < 0 ? 0 : ease(0.1, 0.7, s) * (1 - ease(2.2, 5.5, s)); p.brows = Math.max(p.brows, s >= 0 && s < 1.6 ? 0.8 * (1 - ease(1, 1.6, s)) : 0);
    this.heard.line = s >= 0 && s < LINE_FOR; this.heard.hint = s >= HINT_AFTER && this.wipedAt < 0;
    p.z = this.z; this.pose = p; return p;
  }
  /** seconds since the last knock on the glass (for the water on it) */
  get sinceKnock() { return this.t - this.lastKnock; }
}

/** The young man of 2026: he hasn't seen anyone. He is looking for the same thing, and his looks are his own. */
export class Other {
  t = 0; look: [number, number] = [-0.8, 0.3]; private goal: [number, number] = [-0.8, 0.3]; private next = 0.6; private head = 0; private v = 0; private turn = 0; private nextTurn = 1.6; private blink = -9; private nextBlink = 1.7; private free = false; private r: () => number;
  constructor(seed = 2026) { let s = seed; this.r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  /** bare: how much of the glass over his face is clear, 0..1. Half clear, the visitor sees one face made of two: then he holds his head exactly as the other man does */
  step(dt: number, first: Pose, bare = 0): Pose {
    dt = Math.min(dt, 0.1); this.t += dt; if (first.mood === 'walk' || bare < 0.8) this.free = false; else if (bare > 0.93) this.free = true; const t = this.t, walking = first.mood === 'walk';
    if (walking) { this.turn = -1; this.nextTurn = t + 1.3; } else if (t > this.nextTurn) { const o = [-1, 0, 1, 0].filter((q) => q !== this.turn), a = o[Math.floor(this.r() * o.length)]; this.turn = a; this.nextTurn = t + (a ? 1.5 : 1.9) + this.r() * 1.5; this.next = Math.min(this.next, t - 0.01); }
    if (t > this.next) { const side = this.turn || (this.goal[0] > 0 ? -1 : 1) * (this.r() < 0.6 ? 1 : -1); this.goal = walking ? [-0.6, 0.7] : [side * (0.62 + this.r() * 0.36), 0.05 + this.r() * 0.5]; /* (never through the middle: that is where we are) */ this.next = t + 0.9 + this.r() * 1.9; }
    const k = 1 - Math.exp(-dt * 55); this.look = [this.look[0] + (this.goal[0] - this.look[0]) * k, this.look[1] + (this.goal[1] - this.look[1]) * k];
    if (!this.free) this.turn = 0, this.nextTurn = t + 0.7; const lead = this.free ? this.turn : first.turn, stiff = this.free ? 9 : 22; for (let i = 0, h = dt / 4; i < 4; i++) { this.v += (stiff * stiff * (lead - this.head) - 2 * 0.85 * stiff * this.v) * h; this.head += this.v * h; }
    if (t > this.nextBlink) { this.blink = t; this.nextBlink = t + 2 + this.r() * 3; } const b = t - this.blink, shut = b > 0.24 ? 0 : b < 0.07 ? b / 0.07 : b < 0.11 ? 1 : 1 - (b - 0.11) / 0.13;
    // same spot, same size, same height: he is moved by the first man's feet, never by his thoughts
    return { ...first, turn: this.head, gaze: this.look, tilt: first.tilt + (walking ? 0 : 0.035 * Math.sin(t * 0.45)), lids: Math.max(shut, walking ? 0.3 : 0), think: 0, brows: 0, mouth: 0, lamp: 0, fist: 0, hit: 0, breath: 0 };
  }
}
