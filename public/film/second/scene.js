// "10:31": one frame of the film: which things, which light, where the camera is. The six parts and their timing are in map.js.
(function (root) {
  'use strict';
  const Q = root.Ink, S2 = root.Second, { Geo, M, T, S, RX, RY, RZ, PI, TAU, I4, hash, mix, clamp, inv, ease, rgb, grade } = Q, { sin, cos, max, min, abs, floor, exp } = Math, { MARK, world, slope, him } = S2;
  const G = { street: grade({ CEL: 'CEL' }, { CEL: 'TEAL', PAPER: 'SKY', STONE: 'UMBER', BAND: 'TILE', LIT: 'BRASS', DUSK: 'TILE', OX: 'TILE2', GREEN: 'INK', SKIN: 'SKIN2' }) };
  // the camera's keys, made one movement: an average over a third of a second round now
  const camAt = (T_, ph) => { const o = new Array(8).fill(0), n = 9, sp = T_ > 10.7 && T_ < 11.3 ? 0.04 : 0.17; let s = 0; for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, k = 1 - u * u * 0.8, c = S2.camera(clamp(T_ + u * sp, 2.4, 60), ph); s += k; c.forEach((v, j) => { o[j] += v * k; }); } return o.map((v) => v / s); };
  let dummy = null;
  function scene(R, T_, env, live) { const ph = R.phone(), w = live.w ?? world(T_), o = {}; env.w = w; env.grey = live.grey; env.grade = G.street;
    const c = camAt(T_, ph); const drift = live.calm ? 0 : 0.006, frozen = T_ >= MARK.click && T_ < MARK.mango;
    c[0] += drift * sin(T_ * TAU * 0.31) + (live.side || 0); c[1] += drift * 0.7 * sin(T_ * TAU * 0.47 + 1);
    if (live.lean && frozen) { const f = Math.atan2(c[3] - c[0], -(c[5] - c[2])), a = live.lean[0] * 0.22, b = -live.lean[1] * 0.1; c[0] += cos(f) * a; c[2] += sin(f) * a; c[1] += b; }
    c[1] = max(c[1], slope(c[2]) + 0.3); env.cam = c; const A = R.W / R.H; env.bar = max(0, (1 - A / (ph ? 0.6 : 2.39)) / 2) * (1 - ease(37.55, 37.95, T_));
    env.shR = T_ > 13 && T_ < 42.9 ? 6 : 11; env.run = T_ < 11 || T_ > 43 ? 1 : 0; env.key = [-0.8, 0.56, 0.2]; const b = S2.V.bus.at(w); env.keep = [b.x, b.x + 8.6, 0.5, 3];
    for (const [m, q] of R.set.statics) R.draw(m, I4, q); R.draw(R.set.road[0], I4, R.set.road[1]); R.draw(R.set.scaffold[0], I4, R.set.scaffold[1]); R.draw(R.set.board.m, I4, R.tBoard ? { id: 29, tex: R.tBoard } : { id: 29 });
    const h = him(T_); if (h) env.lampOn = { umbrella: 'lane', meter: 'taxi', lever: 'signal', pole: 'tram', chain: 'bus' }[h.pose]; if (S2.cast) S2.cast.light(R, T_, w, h, env); S2.drawRide(R, T_, w, o, env); R.o = o;
    if (S2.cast) S2.cast.draw(R, T_, w, h, o, env, live); else { dummy = dummy || stand(R); for (const p of S2.PEOPLE) R.draw(dummy.man, M(T(p[1], slope(p[2]) + (p[4] || 0), p[2]), RY(p[3])), { id: 160 + (S2.PEOPLE.indexOf(p) % 60) }); R.draw(dummy.rider, o.boyM, { id: 230 }); for (const [x, y, z] of [[0.9, 0.5, -1.9], [7.8, 0.4, -0.4], [8.3, 0.4, -0.2], [7.5, 0.4, -0.5]]) { const q = S2.V.bus.at(w), k = S2.did(T_).chain * inv(0.15, 0.95, w), up = x > 5 ? k : 0; R.draw(dummy.man, M(T(q.x, 0, q.z), RX(q.roll), T(mix(x, x - 3.4, up), mix(y, 2.3, up), mix(z, -1.6, up)), S(0.95)), { id: 231 }); }
      if (h) R.draw(dummy.him, M(T(h.x, h.y, h.z), RY(h.face)), { id: 250 }); }
    if (S2.words) S2.words(R, T_, w, env, live); }
  function stand(R) { const man = new Geo().lathe([[0.14, 0], [0.16, 0.5], [0.19, 0.9], [0.17, 1.1], [0.23, 1.38], [0.1, 1.48], [0.07, 1.52]], 14, 'TEAL', true, false).lathe([[0.07, 1.5], [0.1, 1.58], [0.105, 1.66], [0.02, 1.76]], 12, 'SKIN'), h = new Geo().lathe([[0.2, 0.3], [0.24, 0.5], [0.2, 0.95], [0.18, 1.1], [0.26, 1.42], [0.1, 1.54]], 14, 'INK', true, false).lathe([[0.08, 1.5], [0.1, 1.6], [0.1, 1.7]], 12, 'INK').lathe([[0.18, 1.71], [0.1, 1.72], [0.1, 1.84], [0.01, 1.85]], 16, 'UMBER'), r = new Geo().push(T(0, 0.85, 0.2)).push(RX(-0.5)).lathe([[0.15, 0], [0.2, 0.45], [0.1, 0.58]], 12, 'BRASS').lathe([[0.08, 0.56], [0.1, 0.66], [0.02, 0.8]], 12, 'SKIN').pop().pop(); return { man: R.upload(man), him: R.upload(h), rider: R.upload(r) }; }
  // who stands where when time stops: name, x, z, which way (0 north, PI/2 west), height above the ground
  S2.PEOPLE = [['clerk', -7.5, 7.6, -1.2], ['spectacles', -9.6, 3.1, 2.4], ['sari', -4.7, -6.6, -2.2], ['tea', 4.9, 9.6, 1.0], ['brokerA', 9.7, 6.7, 1.4], ['brokerB', 10.4, 6.1, -1.9], ['card', -6.3, -8.9, -0.5], ['police', -4.3, 2.3, PI, 0.0], ['hat', -2.6, -6.9, 0.3], ['parsi', 7.5, 12.6, 1.8, 0.16], ['news', 5.9, 11.7, 2.2], ['dabba', -5.4, 12.6, -2.9], ['shoe', -7.5, 15.5, -1.4, 0.16], ['coupleA', -7.7, 10.9, 3.0, 0.16], ['coupleB', -7.3, 11.3, 3.0, 0.16], ['leaper', 0.4, -11.2, 1.6], ['dodger', -6.4, -3.6, -2.4], ['vendor', 0.45, 30.9, 0.0], ['umbrellaA', 5.2, -7.4, 2.0], ['umbrellaB', 6.4, -9.4, 0.4], ['photo', -8.6, -7.4, -2.2, 0.16], ['porter', 12.5, 5.6, 1.5], ['painter', 9.6, -33.35, 0, 19.92], ['helper', 4.0, -33.35, 0.2, 16.82]];
  /** All of it, once: set, vehicles, people. */
  S2.build = (R) => { R.set = S2.buildSet(R); R.kit = S2.buildRide(R); };
  S2.scene = scene; S2.camAt = camAt;
})(typeof self !== 'undefined' ? self : globalThis);
