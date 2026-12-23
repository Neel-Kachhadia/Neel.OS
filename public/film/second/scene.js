// "10:31": one frame of the film: which things, which light, where the camera is. The six parts and their timing are in map.js.
(function (root) {
  'use strict';
  const Q = root.Ink, S2 = root.Second, { Geo, M, T, S, RX, RY, RZ, PI, TAU, I4, hash, mix, clamp, inv, ease, rgb, grade } = Q, { sin, cos, max, min, abs, floor, exp } = Math, { MARK, world, slope, him } = S2;
  const G = { street: grade({ CEL: 'CEL' }, { CEL: 'TEAL', PAPER: 'SKY', STONE: 'UMBER', BAND: 'TILE', LIT: 'BRASS', DUSK: 'TILE', OX: 'TILE2', GREEN: 'INK', SKIN: 'SKIN2' }),
    // whoever comes back finds the same minute in other weather: the cloud has broken, sun through the rain
    sun: grade({ CEL: 'LIT', PAPER: 'LAMP', SKY: 'TEAL', STONE: 'BAND' }, { CEL: 'SKY', PAPER: 'STONE', STONE: 'UMBER', SKY: 'DEEP', BAND: 'TILE', LIT: 'BRASS', DUSK: 'TILE', OX: 'TILE2', GREEN: 'INK', SKIN: 'SKIN2' }) };
  // the camera's keys, made one movement: an average over a third of a second round now
  const camAt = (T_, ph) => { if (T_ > 32.46 && T_ < 32.99) { const b = S2.P3(S2.spin(T_)); return [...b([-0.046, 1.43, -0.424]), ...b([-0.046, 1.216, -0.466]), ph ? 9 : 6.6, 0]; } /* (locked to the dial while he turns) */ const o = new Array(8).fill(0), n = 9, sp = T_ > 32.3 && T_ < 33.2 ? 0.03 : T_ < 33.4 && T_ > 33 ? 0.08 : min(0.17, max(0.02, abs(T_ - MARK.click) * 0.6)), st = S2.stretch(T_); let s = 0; for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, k = 1 - u * u * 0.8, c = S2.camera(clamp(T_ + u * sp, 2, 60), ph, st); s += k; c.forEach((v, j) => { o[j] += v * k; }); } return o.map((v) => v / s); };
  function scene(R, T_, env, live) { const ph = R.phone(), w = live.w ?? world(T_), o = {}; env.w = w; env.slip = live.slip; if (live.ring) env.ring = live.ring; if (live.shake) env.shake = live.shake; env.grey = live.grey; env.grade = G.street; if (live.again) S2.again = true; if (S2.again) { env.grade = G.sun; env.sky = 'LIT'; env.fogC = 'LIT'; env.tex = ['LAMP', 'BAND']; }
    const c = camAt(T_, ph); const tn = live.now ?? T_, drift = live.calm ? 0 : 0.006, frozen = T_ >= MARK.click && T_ < MARK.run;
    c[0] += drift * sin(tn * TAU * 0.31) + (live.side || 0); c[1] += drift * 0.7 * sin(tn * TAU * 0.47 + 1);
    if (live.lean && frozen) { const f = Math.atan2(c[3] - c[0], -(c[5] - c[2])), a = live.lean[0] * 0.22, b = -live.lean[1] * 0.1; c[0] += cos(f) * a; c[2] += sin(f) * a; c[1] += b; }
    c[1] = max(c[1], slope(c[2]) + 0.3); if (live.cam) live.cam.forEach((v, j) => { c[j] = v; }); if (T_ > 32.2 && T_ < 33.1) { const e = camAt(T_, ph); c[0] = e[0]; c[1] = e[1]; } env.cam = c; const A = R.W / R.H; env.bar = max(ph ? 0.035 : 0.045, (1 - A / (ph ? 0.6 : 2)) / 2 * (ph ? 0 : 1)) * (1 - ease(MARK.ask - 1.05, MARK.ask - 0.6, T_)); // a 2:1 picture; on a phone only a thin edge, enough to step over
    env.shR = T_ > 13 && T_ < 41 ? 6 : 11; env.run = clamp(S2.rate(T_) * 1.6); env.key = [-0.8, 0.56, 0.2]; const b = S2.V.bus.at(w); env.keep = [b.x, b.x + 8.6, 0.5, 3];
    const h = him(T_); if (h) env.out = ease(6.4, 4.8, Math.hypot(h.x - c[0], h.z - c[2])); // (he steps over the edge of the picture only when he is near: small, he would dangle from it)
    if (S2.stage && S2.stage(T_) === 2) { const c2 = S2.seen(T_, ph), k = S2.carry(c, c2), d = R.draw; R.draw = (m, x, q = {}) => { if ((q.id || 0) >= 251 && q.id !== 252 && !(m.bones)) d(m, M(k, x), { ...q, noCast: true }); }; const air = R.air; R.air = () => {}; S2.cast.him(R, T_, h, o, env, live); R.draw = d; R.air = air; env.cam = c2; env.lamp = null; S2.today(R, T_ * 0.4, env); env.bar = 0; return; }
    for (const [m, q] of R.set.statics) R.draw(m, I4, q); R.draw(R.set.road[0], I4, R.set.road[1]); R.draw(R.set.scaffold[0], I4, R.set.scaffold[1]); R.draw(R.set.board.m, I4, R.tBoard ? { id: 29, tex: R.tBoard, flag: 2, line: 0.35 } : { id: 29 });
    if (h) env.lampOn = { umbrella: 'lane', meter: 'taxi', lever: 'signal', pole: 'tram', chain: 'bus' }[h.pose]; S2.cast.light(R, T_, w, h, env); S2.drawRide(R, T_, w, o, env); R.o = o;
    S2.cast.draw(R, T_, w, h, o, env, live); if (R.crowd) S2.crowd.draw(R, w, env);
    // light on what he does: each move gets one, on the side the camera sees
    const P = { meter: [-13.0, 1.9, 0.9, 2.6], card: [-5.2, 2.2, -8.6, 3], lever: [-3.4, 3.4, -9.6, 7.5], pole: [0.6, 2.4, -11.6, 4.4], chain: [9.6, 2.1, 3.9, 3.2], specs: [-8.8, 2.2, 2.6, 2.8] }[h && h.pose]; if (P) { const k = ease(0, 0.3, h.t) * ease(h.d, h.d - 0.3, h.t); env.pools.push([P[0], P[1], P[2], P[3] * k]); }
    if (h && h.pose === 'look' && T > S2.MARK.look) { const f = h.face, sx = Math.sin(f), cz = Math.cos(f); env.pools.push([h.x - sx * 0.55, 1.12, h.z - cz * 0.55, 0.55 * ease(S2.MARK.look, S2.MARK.look + 0.4, T)]); }
    if (S2.words) S2.words(R, T_, w, env, live); }
  /** All of it, once: set, vehicles, people. */
  S2.build = (R) => { R.set = S2.buildSet(R); R.kit = S2.buildRide(R); S2.buildCast(R); if (S2.buildWords) S2.buildWords(R); };
  S2.scene = scene; S2.camAt = camAt;
})(typeof self !== 'undefined' ? self : globalThis);
