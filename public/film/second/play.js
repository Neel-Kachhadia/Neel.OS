// "10:31": the film's clock, and the visitor's part in it. Nobody can fail: held, let go early or never pressed, he makes it, and every way comes back to the same frame (the click that starts time again).
//   held    time stands. When the drops say "Now." the visitor lets go; if they don't, it goes on by itself 1.2 s later
//   slip    let go early: the whole street creeps and trembles while he runs
//   jam     not pressed within four seconds: he spends the last of his own, and only just makes it
// The four seconds are the visitor's own: the film's clock stands meanwhile, and so does the minute.
(function (root) {
  'use strict';
  const Q = root.Ink, S2 = root.Second, { clamp, ease } = Q, { sin, min, max, exp, hypot } = Math, K = S2.MARK;
  const ASK = K.ask + 0.12, WAIT = 4, JAM = 0.75, NOW = K.go - 0.06, LATE = 1.2, SAFE = K.go - 0.75, SLIP = 0.045;
  /** o.calm: no shaking, no leaning. step(dt, hand) moves everything on; hand = { down, at: [x, y] or null, touch }. live is what the scene reads. */
  S2.Clock = (from = 0, o = {}) => {
    const s = { T: from, now: from, wait: 0, over: 0, jam: 0, slip: 0, how: '', calm: !!o.calm }, live = { calm: s.calm, now: from }, seen = { x: 0.5, y: 0.5, on: 0, wob: 0, vel: 0, lx: 0, ly: 0, r: 0 };
    const step = (dt, hand = {}) => {
      s.now += dt; const down = !!hand.down; let go = dt;
      if (s.T < ASK && s.T + dt >= ASK) { go = max(0, ASK - s.T); } else if (s.T >= ASK && !s.how) { if (down) s.how = 'held'; else { go = 0; s.wait += dt; if (s.wait >= WAIT) s.how = 'jam'; } }
      if (s.how === 'jam' && s.jam < 1) { s.jam = min(1, s.jam + dt / JAM); go = 0; }
      if (s.how === 'held' && s.T < SAFE && !down) s.how = 'slip'; else if (s.how === 'slip' && down && s.T < SAFE) s.how = 'held'; // (pressing again is still holding)
      if (s.how === 'held' && down && s.T < NOW && s.T + go >= NOW) { go = max(0, NOW - s.T - 1e-6); s.over += dt; if (s.over >= LATE) go = dt; }
      s.T += go; const T = s.T, loose = s.how === 'jam' || s.how === 'slip';
      if (loose && T < K.go) s.slip = min(SLIP, s.slip + go * SLIP / (K.go - ASK));
      // what the street does with it
      live.now = S2.now = s.now; live.hold = s.wait + s.jam * JAM + s.over; live.jam = s.how === 'jam' ? s.jam : 0; live.held = s.how === 'held' && down; const w = S2.world(T); live.w = s.slip && T < K.go + 2 ? max(s.slip, w) : undefined; live.slip = s.slip > 0 && T < K.go;
      const amp = s.calm || T < K.crack || T >= K.go ? 0 : live.held ? 0 : loose ? 0.0032 : 0.0011 * ease(K.crack, K.crack + 0.2, T) + (T < K.crack + 0.5 ? 0.004 * exp(-7 * (T - K.crack)) : 0); live.shake = amp ? [amp * sin(s.now * 69), amp * 0.7 * sin(s.now * 57 + 1)] : null;
      // the visitor's place in it: drops lean away from the cursor; the view follows a little; his eyes follow
      const at = hand.at, frozen = T >= K.click && T < K.go; seen.on += ((at && frozen ? 1 : 0) - seen.on) * (1 - exp(-8 * dt)); if (at) { const v = hypot(at[0] - seen.x, at[1] - seen.y); seen.vel += v * 9; seen.x = at[0]; seen.y = at[1]; } { const h = min(dt, 0.033), a = -49 * seen.wob - 2 * 0.35 * 7 * seen.vel; seen.vel = clamp(seen.vel + a * h, -6, 6); seen.wob = clamp(seen.wob + seen.vel * h, -1, 1); }
      live.cursor = seen.on > 0.01 ? [seen.x, seen.y, seen.on] : null; live.wob = seen.wob; if (!s.calm && !hand.touch) { const k = 1 - exp(-3 * dt); seen.lx += ((seen.x - 0.5) * 2 - seen.lx) * k; seen.ly += ((seen.y - 0.5) * 2 - seen.ly) * k; live.lean = [seen.lx, seen.ly]; } live.gaze = seen.on * clamp((seen.x - 0.42) * 2.4, -1, 1); live.gazeY = seen.on * clamp((0.4 - seen.y) * 2, -1, 1);
      // the ring of drops: round the cursor, or low in the middle for a finger. It closes when pressed, and its drops go round with the time left
      const ask = T >= K.lend + 0.7 && !s.how, held = live.held && T < K.go; seen.r += ((ask || held ? 1 : 0) - seen.r) * (1 - exp(-(ask || held ? 9 : 26) * dt)); const mid = hand.touch || !at || o.phone; const X = mid ? 0.5 : seen.x, Y = mid ? 0.80 : seen.y, R = (held ? 0.062 : 0.088 + (s.calm ? 0 : 0.007 * sin(s.now * 5))) * (o.phone ? 1.5 : 1);
      if (held || ask) { seen.R = seen.R ? seen.R + (R - seen.R) * (1 - exp(-18 * dt)) : R * 1.9; seen.X = held && mid && at && hand.touch ? at[0] : X; seen.Y = held && mid && at && hand.touch ? at[1] - 0.0 : Y; } live.ring = seen.r > 0.02 ? [seen.X, seen.Y, seen.R, held ? clamp((NOW - T) / (NOW - ASK)) : 0, seen.r, s.calm ? 0 : s.now * 0.09] : null; if (!live.ring) seen.R = 0;
      return T; };
    return { s, live, step }; };
  S2.ASKING = [K.lend + 0.7, ASK]; S2.SAFE = SAFE;
})(typeof self !== 'undefined' ? self : globalThis);
