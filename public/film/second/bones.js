// "10:31": one skeleton for everybody. A pose says where hips, hands and feet are; this finds the bones. The sculptor (scripts/sculpt.mjs)
// builds each person on it, and the film bends them with it. Figure space: metres at 1.74 tall, facing -z, their right hand at +x, up +y.
(function (root) {
  'use strict';
  const Q = root.Ink, { M, T, RX, RY, RZ, at, dir, sub, add, mul, cross, unit, len, dot, clamp, mix } = Q;
  const N = { pelvis: 0, spine: 1, chest: 2, neck: 3, head: 4, uaR: 5, laR: 6, haR: 7, uaL: 8, laL: 9, haL: 10, thR: 11, shR: 12, ftR: 13, thL: 14, shL: 15, ftL: 16, flap: 17 };
  const L = { waist: 0.10, chest: 0.17, neck: 0.278, head: 0.07, shX: 0.178, shY: 0.225, ua: 0.29, la: 0.255, hipX: 0.095, hipY: -0.03, th: 0.43, sh: 0.42, ank: 0.075 };
  const frame = (o, x, y, z) => new Float32Array([...x, 0, ...y, 0, ...z, 0, ...o, 1]);
  /** A frame at o whose -y points along d, its z as near to b as it can be. */
  const along = (o, d, b) => { const y = unit(d.map((v) => -v)); let x = cross(y, b); x = len(x) < 1e-4 ? [1, 0, 0] : unit(x); return frame(o, x, y, cross(x, y)); };
  const two = (a, t, l1, l2, pole) => { let d = sub(t, a), D = clamp(len(d), 0.06, (l1 + l2) * 0.9995); d = unit(d); const k = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)); let p = add(pole, d, -dot(pole, d)); p = len(p) < 1e-4 ? unit(cross(d, [1, 0, 0])) : unit(p); return [add(add(a, d, k), p, h), add(a, d, D)]; };
  /** pose: hip [x y z], pel/spi/che/nec/hea [forward, side, turn], R/L {at: wrist, el: elbow hint, f: fingers, p: palm, in: bone the numbers are measured in}, fR/fL {at: ankle, yaw, pitch, kn} */
  function solve(p) {
    const B = new Array(23), rot = (a = [0, 0, 0]) => M(RY(-a[2]), RX(-a[0]), RZ(-a[1]));
    B[0] = M(T(...(p.hip || [0, 0.94, 0])), rot(p.pel)); B[1] = M(B[0], T(0, L.waist, 0), rot(p.spi)); B[2] = M(B[1], T(0, L.chest, 0), rot(p.che)); B[3] = M(B[2], T(0, L.neck, -0.005), rot(p.nec)); B[4] = M(B[3], T(0, L.head, -0.012), rot(p.hea));
    for (const s of [1, -1]) { const k = s > 0 ? 'R' : 'L', a = p[k] || {}, i = s > 0 ? 5 : 8, F = a.in === undefined ? B[2] : a.in === 'w' ? null : B[N[a.in]], pt = (q) => (F ? at(F, q) : q), dr = (q) => (F ? dir(F, q) : q);
      const sh = add(at(B[2], [s * L.shX, L.shY, 0.0]), dir(B[2], a.up || [0, 0, 0])), [el, wr] = two(sh, pt(a.at || [s * 0.26, -0.3, 0.0]), L.ua, L.la, dr(a.el || [s * 0.45, -0.5, 0.75])); const fa = unit(sub(wr, el)), bend = cross(unit(sub(el, sh)), fa), back = len(bend) > 0.05 ? unit(bend) : dir(B[2], [1, 0, 0]);
      B[i] = along(sh, sub(el, sh), cross(back, unit(sub(sh, el)))); B[i + 1] = along(el, fa, cross(back, fa.map((v) => -v)));
      const f = a.f ? unit(dr(a.f)) : fa, y = f.map((v) => -v); let pm = a.p ? dr(a.p) : dir(B[i], [-s, 0, 0]); pm = unit(add(pm, f, -dot(pm, f))); const x = pm.map((v) => -v * s); B[i + 2] = frame(wr, x, y, cross(x, y)); }
    for (const s of [1, -1]) { const k = s > 0 ? 'fR' : 'fL', a = p[k] || {}, i = s > 0 ? 11 : 14, hp = at(B[0], [s * L.hipX, L.hipY, 0]), ft = M(T(...(a.at || [s * 0.1, L.ank, 0])), RY(-(a.yaw ?? s * 0.15)), RX(-(a.pitch || 0)), RZ(-(a.roll || 0))), fw = dir(ft, [0, 0, -1]), [kn, an] = two(hp, at(ft, [0, 0, 0]), L.th, L.sh, a.kn || add(fw, dir(B[0], [0, 0, -1])));
      const side = unit(cross(sub(kn, hp), sub(an, kn))), sd = len(cross(unit(sub(kn, hp)), unit(sub(an, kn)))) > 0.03 ? side : dir(B[0], [1, 0, 0]); B[i] = along(hp, sub(kn, hp), cross(sd, unit(sub(hp, kn)))); B[i + 1] = along(kn, sub(an, kn), cross(sd, unit(sub(kn, an)))); B[i + 2] = M(T(...an), ft.map((v, j) => (j > 11 && j < 15 ? 0 : v))); }
    // six panels of a coat's skirt, hung from the belt: each follows the thigh nearest to it, and swings out by p.coat[i]
    for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * Math.PI * 2, c = [Math.sin(a) * 0.15, 0.06, -Math.cos(a) * 0.115], out = (p.coat && p.coat[i]) || 0; B[17 + i] = M(B[0], T(...c), RY(-a), RX(out), RY(a)); }
    return B; }
  /** Between two poses. */
  const blend = (a, b, t) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[k], y = b[k]; o[k] = x === undefined ? y : y === undefined ? x : typeof x === 'number' ? mix(x, y, t) : Array.isArray(x) ? x.map((v, i) => mix(v, y[i], t)) : typeof x === 'object' ? blend(x, y, t) : t < 0.5 ? x : y; } return o; };
  /** Inverse of a frame without scale. */
  const undo = (m) => { const r = [m[0], m[4], m[8], 0, m[1], m[5], m[9], 0, m[2], m[6], m[10], 0], t = [m[12], m[13], m[14]]; return new Float32Array([...r, -(m[0] * t[0] + m[1] * t[1] + m[2] * t[2]), -(m[4] * t[0] + m[5] * t[1] + m[6] * t[2]), -(m[8] * t[0] + m[9] * t[1] + m[10] * t[2]), 1]); };
  /** The 24 matrices the shader wants, from the pose a skin was made in to the pose it should be in. */
  const skinTo = (bind, pose) => { const o = new Float32Array(24 * 16); for (let i = 0; i < 23; i++) o.set(mul(pose[i], bind[i]), i * 16); o.set(Q.I4, 23 * 16); return o; };
  root.Bones = { N, L, solve, blend, undo, skinTo, two, along };
})(typeof self !== 'undefined' ? self : globalThis);
