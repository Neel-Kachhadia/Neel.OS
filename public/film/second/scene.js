// "10:31": one frame of the film: which things, which light, where the camera is. The six parts and their timing are in map.js.
(function (root) {
  'use strict';
  const Q = root.Ink, S2 = root.Second, { Geo, M, T, S, RX, RY, RZ, PI, TAU, I4, hash, mix, clamp, inv, ease, rgb, grade } = Q, { sin, cos, max, min, abs, floor, exp } = Math, { MARK, world, slope, him } = S2;
  const G = { street: grade({ CEL: 'CEL' }, { CEL: 'TEAL', PAPER: 'SKY', STONE: 'UMBER', BAND: 'TILE', LIT: 'BRASS', DUSK: 'TILE', OX: 'TILE2', GREEN: 'INK', SKIN: 'SKIN2' }) };
  // the camera's keys, made one movement: an average over a third of a second round now
  const camAt = (T_, ph) => { const o = new Array(8).fill(0), n = 9, sp = T_ > 10.7 && T_ < 11.3 ? 0.04 : 0.17; let s = 0; for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, k = 1 - u * u * 0.8, c = S2.camera(clamp(T_ + u * sp, 2.4, 60), ph); s += k; c.forEach((v, j) => { o[j] += v * k; }); } return o.map((v) => v / s); };
  function scene(R, T_, env, live) { const ph = R.phone(), w = live.w ?? world(T_), o = {}; env.w = w; env.grey = live.grey; env.grade = G.street;
    const c = camAt(T_, ph); const drift = live.calm ? 0 : 0.006, frozen = T_ >= MARK.click && T_ < MARK.mango;
    c[0] += drift * sin(T_ * TAU * 0.31) + (live.side || 0); c[1] += drift * 0.7 * sin(T_ * TAU * 0.47 + 1);
    if (live.lean && frozen) { const f = Math.atan2(c[3] - c[0], -(c[5] - c[2])), a = live.lean[0] * 0.22, b = -live.lean[1] * 0.1; c[0] += cos(f) * a; c[2] += sin(f) * a; c[1] += b; }
    c[1] = max(c[1], slope(c[2]) + 0.3); env.cam = c; const A = R.W / R.H; env.bar = max(0, (1 - A / (ph ? 0.6 : 2.39)) / 2) * (1 - ease(37.55, 37.95, T_));
    env.shR = T_ > 13 && T_ < 42.9 ? 6 : 11; env.run = T_ < 11 || T_ > 43 ? 1 : 0; env.key = [-0.8, 0.56, 0.2]; const b = S2.V.bus.at(w); env.keep = [b.x, b.x + 8.6, 0.5, 3];
    for (const [m, q] of R.set.statics) R.draw(m, I4, q); R.draw(R.set.road[0], I4, R.set.road[1]); R.draw(R.set.scaffold[0], I4, R.set.scaffold[1]); R.draw(R.set.board.m, I4, R.tBoard ? { id: 29, tex: R.tBoard } : { id: 29 });
    const h = him(T_); if (h) env.lampOn = { umbrella: 'lane', meter: 'taxi', lever: 'signal', pole: 'tram', chain: 'bus' }[h.pose]; S2.cast.light(R, T_, w, h, env); S2.drawRide(R, T_, w, o, env); R.o = o;
    S2.cast.draw(R, T_, w, h, o, env, live);
    if (S2.words) S2.words(R, T_, w, env, live); }
  /** All of it, once: set, vehicles, people. */
  S2.build = (R) => { R.set = S2.buildSet(R); R.kit = S2.buildRide(R); S2.buildCast(R); };
  S2.scene = scene; S2.camAt = camAt;
})(typeof self !== 'undefined' ? self : globalThis);
