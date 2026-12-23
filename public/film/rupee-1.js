// "The Runaway Rupee", shot 1: the shopkeeper's counter (and what a spinning coin does while the rest of the film loads). See rupee-gl.js.
(function (root) {
  'use strict';
  const Q = root.Rupee, { Geo, grade, line, stroke, fillp, seed, rr, clamp, mix, ease, mixv, keys, M, T, S, RX, RY, RZ, PI, TAU, sheet, col } = Q, { sin, cos, max, min, exp, abs } = Math;
  // still, fast... it spins (2.2 turns a second) until the hand's draught reaches it, stands a moment past its balance, and goes
  const SWEEP = [1.02, 1.95], W = 26.704 / 1.925, SLOW = 1.7, STAND = 2.15, GO = 2.33, EDGE = 33, OFF = 3.08, END = 3.65;
  const coin = (t) => {
    if (t < GO) { const psi = t < SLOW ? W * t : W * (SLOW + (min(t, STAND) - SLOW) - (min(t, STAND) - SLOW) ** 2 / 0.9), w = ease(SLOW - 0.1, STAND, t);
      return { p: [0, 2.4, 0], psi: psi - 8 * PI, phi: 0, lean: 0.1 * w * sin((t - SLOW) * 21) * (1 - ease(STAND, GO, t)) + 0.13 * ease(STAND, GO, t) * sin((GO - t) / 0.18 * PI) }; }
    const a = 2 * EDGE / (OFF - GO) ** 2, v = a * (OFF - GO); if (t < OFF) return { p: [a * (t - GO) ** 2 / 2, 2.4, 0] };
    const q = t - OFF; return { p: [EDGE + v * q, 2.4 - 310 * q * q, 0], air: 1 }; };
  const wide = keys([[0, 3.4, 5.6, 25, -4.2, 7.4, -10, 40], [2.0, 2.6, 5.2, 22, -3.4, 6.6, -10, 38], [2.6, 6, 5.4, 23, 7, 5, -6, 42], [3.08, 27, 9, 24, 33, 1, -3, 46], [3.3, 38, 17, 21, 47, -22, 0, 50], [3.65, 62, -52, 18, 78, -104, 0, 52]]);
  const tall = keys([[0, 1.2, 6.2, 27, -1.4, 10.4, -8, 54], [2.0, 0.8, 5.8, 24, -1, 9.4, -8, 52], [2.6, 5, 5.8, 25, 6, 7, -4, 54], [3.08, 27, 9.5, 25, 32, 1, -3, 58], [3.3, 38, 17, 21, 47, -22, 0, 62], [3.65, 62, -52, 18, 78, -104, 0, 62]]);
  const HAND = (t) => mix(46, -25, ease(SWEEP[0], SWEEP[1], t)) + (t > SWEEP[1] ? -6 * ease(SWEEP[1], SWEEP[1] + 0.3, t) + 60 * ease(SWEEP[1] + 0.3, SWEEP[1] + 1, t) : 0);
  const COINS = [[14.5, -8.5], [9.8, -10.2], [6.2, -7.8], [3.2, -11], [-3.4, -8.8], [-7.8, -10.4]];
  let g = null, R1 = false;
  const shot = {
    id: 'counter', t0: 0, t1: END, coin, grade: grade({ TEAL: 'TEAL' }, { BRASS: 'INK', LIT: 'UMBER', STONE: 'INK', PAPER: 'TEAL', CEL: 'DEEP', SKY: 'INK', TEAL: 'INK', OX: 'INK', TILE: 'INK', SKIN: 'SKIN2', LAMP: 'BRASS', UMBER: 'INK', GREEN: 'INK', DUSK: 'TILE2' }),
    cam: (t, ph) => { const k = (ph ? tall : wide)(t); return { p: k.slice(0, 3), l: k.slice(3, 6), f: k[6], floor: -200, w: 7 }; },
    env: (t, c, o) => ({ near: 2, far: 420, sky: 'BLACK', ink: 'BLACK', rim: 1, glow: 0.85 * (1 - ease(2.5, 3.1, t)), glowR: 0.17, key: { pos: [-22, 112, 44], to: mixv([1.2, 1, -1], [R1 ? -2 : -5.5, 3, -6], ease(0.3, 1.0, t)), fov: 0.5, near: 40, far: 260, cone: [mix(0.05, 0.185, ease(0.25, 1.05, t)), mix(0.054, 0.193, ease(0.25, 1.05, t))], off: 0.12, soft: 1.2 }, tex: ['BRASS', 'INK'], coinSh: 0.86, coinLit: 1.06, streak: ease(2.9, 3.2, t),
      pools: [] }),
    build(R) {
      const wood = R.tex(sheet(1024, 512, (x, w, h) => { seed(11); x.fillStyle = col('BRASS'); x.fillRect(0, 0, w, h); for (let i = 0; i < 46; i++) { const y = rr(0, h), a = rr(-60, w); line(x, a, y, a + rr(160, 620), y + rr(-5, 5), rr(1.5, 5), rr(0, 1) > 0.3 ? 'UMBER' : 'STONE', 0.3, 0.5, 0.006); } for (const y of [0, 170, 338, 512]) line(x, -20, y, w + 20, y + 2, 11, 'INK', 0, 0, 0.002); for (const [a, b] of [[300, 90], [720, 420], [130, 260]]) for (let k = 0; k < 3; k++) { const q = Array.from({ length: 14 }, (_, i) => [a + cos(i / 13 * TAU) * (12 + k * 13), b + sin(i / 13 * TAU) * (5 + k * 6)]); stroke(x, q, 3, 'UMBER', 0, 0); } }), true);
      // the page: a shopkeeper's red-ruled ledger, the last line written as we watch
      const book = (words) => (x, w, h) => { seed(21); x.fillStyle = col('PAPER'); x.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) line(x, 14, 70 + i * 86, w - 14, 71 + i * 86, 3.4, 'SKY', 0, 0, 0.0015); for (const a of [118, 130, w - 168]) line(x, a, 0, a, h, 4, 'OX', 0, 0, 0.001);
        for (let r = 0; r < 4; r++) { let a = 160; const n = 2 + (r * 7) % 3; for (let k = 0; k < n; k++) { const l = rr(60, 150); const p = []; for (let i = 0; i <= l / 7; i++) p.push([a + i * 7, 54 + r * 86 - abs(sin(i * 1.9 + k)) * rr(6, 24)]); stroke(x, p, 5, 'TEAL', 0.05, 0.2); a += l + 26; } stroke(x, Array.from({ length: 8 }, (_, i) => [w - 140 + i * 13, 54 + r * 86 - (i % 2) * 20]), 5, 'TEAL', 0.05, 0.2); }
        if (words) { x.fillStyle = col('INK'); x.font = '700 132px KalamL, Kalam, cursive'; x.textBaseline = 'alphabetic'; x.fillText('One rupee', 152, 496); x.fillText('went missing.', 152, 670); stroke(x, [[156, 704], [360, 712], [620, 702], [838, 708]], 9, 'OX', 0.1, 0.4); } };
      const blank = R.tex(sheet(1024, 800, book(false))), full = R.tex(sheet(1024, 800, book(true)));
      const top = new Geo().box(-120, -5, -44, EDGE - 0.4, 0, 60, 'BRASS'), under = new Geo().box(-120, -160, -40, EDGE - 5, -5, 52, 'BLACK').box(EDGE - 0.4 - 1.2, -7, -44, EDGE + 0.5, -2.4, 60, 'UMBER');
      const page = new Geo(), b = [-30.5, 2.6, -14], w = 29, h = 22.5, up = [0, sin(0.98), -cos(0.98)]; const at = (u, v, o) => [b[0] + w * u, b[1] + up[1] * h * v - up[2] * o, b[2] + up[2] * h * v + up[1] * o], patch = (u0, u1, v0, v1, o) => [at(u0, v0, o), at(u1, v0, o), at(u1, v1, o), at(u0, v1, o), 'PAPER', [[u0, 1 - v0], [u1, 1 - v0], [u1, 1 - v1], [u0, 1 - v1]]]; page.quad(...patch(0, 1, 0, 1, 0));
      // clean paper over the last line, taken away column by column as the pen goes
      const cover = []; for (const [y0, y1, a, e] of [[372, 546, 146, 800], [546, 726, 146, 1016]]) for (let i = 0; i < 18; i++) cover.push(R.upload(new Geo().quad(...patch(mix(a, e, i / 18) / 1024, mix(a, e, (i + 1) / 18) / 1024, 1 - y1 / 800, 1 - y0 / 800, 0.05))));
      // its red cloth cover, the leaves' edges, the sloping desk it lies on
      const desk = new Geo(); desk.push(M(T(b[0] + w / 2, b[1], b[2]), RX(-0.98 + PI / 2))); desk.box(-w / 2 - 1, -1, -h - 1, w / 2 + 1, -0.3, 0.8, 'OX').box(-w / 2 - 0.2, -0.35, -h - 0.2, w / 2 + 0.2, -0.06, 0.1, 'LIT').box(-w / 2 - 6, -2.8, -h - 7, w / 2 + 5, -1, 2.4, 'UMBER').box(-w / 2 - 6, -1, 1.6, w / 2 + 5, 0.4, 2.4, 'BRASS').pop();
      // brass weights, near and dark; the tin, on its side, its mouth to the coins
      const wt = (r) => { const k = r / 5; return [[4.2, 0], [5, 0.3], [5, 6], [4.6, 6.6], [2.2, 6.9], [1.3, 7.6], [1.3, 8.6], [2.3, 9.2], [2.6, 10], [2.2, 10.9], [0.9, 11.3]].map(([a, y]) => [a * k, y * k]); };
      const props = new Geo(); for (const [x, z, r] of [[22.5, -15, 6.2], [32, -21, 8.2], [15.6, -19.5, 4.4]]) props.push(T(x, 0, z)).lathe(wt(r), 32, 'BRASS', false, true).pop();
      const near = new Geo(); near.push(M(T(-15.5, 0, 12), RY(0.5))).box(-7, 0, -4, 7, 2.4, 4, 'OX').box(-6.4, 2.4, -3.6, 6.2, 4.4, 3.8, 'TEAL').pop();
      const tin = new Geo(); tin.push(M(T(-22.5, 0, -6), RY(-0.12), S(1, 0.6, 0.9))); tin.box(-15, 0, -7, 0, 0.5, 7, 'SKY').box(-15, 0.5, -7, 0, 9, -6.5, 'SKY').box(-15, 0.5, 6.5, 0, 9, 7, 'SKY').box(-15, 8.6, -7, 0, 9.1, 7, 'SKY').box(-15.2, 0, -7, -14.7, 9, 7, 'INK').box(-0.7, 0.45, -7.3, 0.4, 1.3, 7.3, 'LIT').box(-0.7, 8.5, -7.3, 0.4, 9.5, 7.3, 'LIT').box(-0.7, 0.5, 6.5, 0.4, 9, 7.3, 'LIT').box(-0.7, 0.5, -7.3, 0.4, 9, -6.5, 'LIT').pop();
      // the hand: its edge on the wood, four fingers bent like a broom; a cotton cuff; an arm out of the dark
      const hand = new Geo(), fing = (y, l, r) => hand.tube([[3.2, y, -5], [0.6, y - 0.1, -1.6], [-0.9, y - 0.2, 1.6], [-0.4, y - 0.3, 1.6 + l * 0.55], [1.3, y - 0.35, 1.6 + l]], [r * 1.1, r * 1.12, r * 1.05, r, r * 0.7], 12, 'SKIN'); fing(1.05, 4.3, 0.95); fing(2.9, 5.5, 1.06); fing(4.9, 5.9, 1.1); fing(6.9, 5.1, 1.05);
      hand.loft([[-5, 3.1, 4.4, 2.1], [-9, 3.6, 4.6, 2.3], [-13, 4.8, 3.4, 2.2], [-17, 6.2, 3, 2.3]].map(([z, y, ry, rx]) => Array.from({ length: 18 }, (_, i) => [3 + cos(i / 18 * TAU) * rx + (z < -12 ? 1.4 : 0), y + sin(i / 18 * TAU) * ry, z])), 'SKIN', true, true, true);
      hand.tube([[2.2, 6.4, -9], [0.2, 8.4, -6.4], [-0.9, 9, -3.2], [-0.8, 8.7, -0.6]], [1.5, 1.35, 1.15, 0.8], 12, 'SKIN');
      hand.loft([[-14.5, 5.4, 5], [-15.5, 5.6, 5.4], [-21, 7.6, 5.2], [-27, 11, 6.4], [-44, 21, 8]].map(([z, y, r], j) => Array.from({ length: 22 }, (_, i) => { const a = i / 22 * TAU, q = r * (1 + 0.07 * sin(a * 5 + j * 2)); return [4.4 + cos(a) * q * 0.8, y + sin(a) * q, z]; })), 'PAPER', true, 'SKIN2', true);
      const beam = new Geo().quad([-19.5, 0.1, -3], [22.5, 0.1, -3], [-5.6, 110, -3], [-11, 110, -3], 'LAMP', [[0, 0], [1, 0], [1, 1], [0, 1]]);
      const back = new Geo(); for (let y = 0; y < 3; y++) { back.box(-110, 24 + y * 26, -64, 110, 26 + y * 26, -46, 'UMBER'); for (let i = 0; i < 15; i++) { const x = -104 + i * 15 + Q.hash(i, y) * 5, r = 3 + Q.hash(i, y + 9) * 3, hh = 9 + Q.hash(i, y + 4) * 8; back.push(T(x, 26 + y * 26, -55)).lathe([[r, 0], [r, hh * 0.8], [r * 0.7, hh * 0.86], [r * 0.7, hh]], 14, ['TILE', 'BRASS', 'TEAL', 'GREEN'][(i + y) % 4], false, true).pop(); } }
      g = { cover, wood, blank, full, top: R.upload(top), under: R.upload(under), page: R.upload(page), desk: R.upload(desk), props: R.upload(props), near: R.upload(near), tin: R.upload(tin), hand: R.upload(hand), beam: R.upload(beam), back: R.upload(back), lie: null }; },
    draw(t, R) { R1 = R.phone();
      const pw = Q.rgb('PAPER'), lit = ease(0.2, 1.1, t), dark = Q.rgb('INK').map((v, i) => mix(v * 1.25, Q.rgb('TEAL')[i], lit) / pw[i]);
      R.draw(g.top, undefined, { tex: g.wood, id: 2 }); R.draw(g.under, undefined, { id: 3 }); const sx = T(R.phone() ? 12.5 : 1.5, 0, 0); R.draw(g.desk, sx, { id: 4 }); R.draw(g.page, sx, { tex: g.full, id: 5, ts: dark }); g.cover.forEach((m, i) => { if (t < 0.62 + i * 0.02) R.draw(m, sx, { tex: g.blank, id: 5, ts: dark, noCast: true, line: 0 }); }); R.draw(g.props, undefined, { id: 6, flag: 1 }); R.draw(g.near, undefined, { id: 7 }); R.draw(g.tin, undefined, { id: 8 }); R.draw(g.back, undefined, { id: 9, line: 0.5 });
      const hx = HAND(t), lift = 7 * ease(SWEEP[1] + 0.25, SWEEP[1] + 0.8, t); if (t > SWEEP[0] - 0.1) R.draw(g.hand, M(T(hx, lift + 0.15 * abs(sin(t * 23)) * (t < SWEEP[1] ? 1 : 0), -7.4), RY(0.16 * ease(SWEEP[0], SWEEP[1], t) - 0.08)), { id: 10 });
      COINS.forEach(([x, z], i) => { const px = min(x, hx - 1.6 - Q.hash(i, 3) * 2.6), mv = x - px, y = mv > 0 ? abs(sin(mv * 0.9 + i)) * 0.5 * (hx > -22 ? 1 : 0) : 0; if (px < -33) return; R.draw(R.coinMesh, M(T(px, 0.2 + y + (px < -19 ? 0.5 : 0), z + sin(mv * 0.15 + i) * min(1, mv * 0.2) * 1.4), RY(i * 1.3 + mv * 0.35), RZ(PI / 2 + y * 0.2), S(0.86)), { tex: R.coinBack, id: 20 + i, ts: [0.42, 0.44, 0.5], tl: [0.9, 0.84, 0.72] }); });
      R.air(g.beam, Q.I4, Q.rgb('LIT'), 0.12 * ease(0.25, 1.05, t)); },
  };
  root.RupeeShots = (root.RupeeShots || []).concat([shot]);
})(typeof self !== 'undefined' ? self : globalThis);
