/**
 * The illustrated people (two-stories): every person in a room that has them is drawn like the prototype's broker (lib/broker), not as
 * a block figure. A face with an expression (brows, lids, the mouth), real hands (lib/broker hand: at room size their silhouette, the
 * thumb apart), clothes cut round the bones with their folds inked, one ink outline, hatching on the side away from the light that
 * follows each part's form, one or two flat inks per garment. Who they are comes from their seed: build, age, the face (jaw, nose,
 * brows), a moustache, spectacles, the hair, how they stand; the room's anchors give their clothes' colours and kind.
 *
 * 1950s Bombay: kurta (with a dhoti or pyjama), bush shirt and trousers, jacket and felt hat, the long coat and fedora (the
 * Investigator), sari and blouse, an errand boy's shorts, the tram conductor's khaki. Mumbai today: T-shirt and jeans, an office
 * shirt with a lanyard, a delivery rider's padded jacket, helmet and plain box, a kurti with leggings and a dupatta, the sari.
 *
 * Physics (lib/physics), for people on screen on the WebGL tiers: coat tails, a dhoti's pleats, a sari's pallu, a dupatta and a cloth
 * bag swing on chains with follow-through; the body leans into starts and stops; the arms lag through a turn; a stop scuffs dust.
 * Reduced motion and Still draw everyone at rest. Body units as lib/broker (height 1, feet at 0, +u toward the face).
 */
import { feetAt, hash, recordFeet, HANDS, type Who, type Drawn } from './sprites';
import { hand, RELAXED, GRIP, sign, ik, curve, tube, part, ink, capsule, dot, INK, mix, add, sub, mul, norm, perp, lerp, rot, type Pen, type V, type HandPose } from './broker';
import { body as bodyOf, chain, quality, type Body } from './physics';

const THIGH = 0.238, SHIN = 0.236, ANKLE = 0.034, UPPER = 0.168, FORE = 0.152, HANDL = 0.098;
const PAPER = '#DDE4D6', SHADE = '#B9C4B2', HAIR = '#1A1512', GREY = '#8C8A82';
const SKINS = ['#6B4630', '#7A5236', '#5C3D2A', '#86603F', '#70492F', '#8F6646'];
const toHex = (c: string) => { if (c.startsWith('#')) return c.length === 4 ? '#' + [1, 2, 3].map((i) => c[i] + c[i]).join('') : c.slice(0, 7); const m = (c.match(/[\d.]+/g) ?? ['0', '0', '0']).slice(0, 3).map(Number); return '#' + m.map((v) => Math.round(v).toString(16).padStart(2, '0')).join(''); };
const dk = (c: string, k = 0.25) => mix(toHex(c), '#13231C', k);

/** The look a person's seed gives him (stable from frame to frame). */
function looks(w: Who) {
  const s = w.seed ?? 0, H = (k: number) => hash(s + 1, k);
  const fem = w.kind === 'sari' || w.kind === 'kurti', young = w.kind === 'boy';
  const age = w.age ?? (young ? 0 : H(40) < 0.25 ? 0.75 + H(41) * 0.25 : H(42) * 0.55);
  return {
    fem, young, age,
    build: w.build ?? (young ? -0.6 : (H(43) - 0.45) * 1.6),
    jaw: 0.9 + H(44) * 0.22, nose: 0.85 + H(45) * 0.35, brow: H(46),
    tache: !fem && !young && H(47) < (age > 0.6 ? 0.8 : 0.5), specs: !young && H(48) < (age > 0.6 ? 0.45 : 0.14),
    hair: age > 0.7 ? GREY : age > 0.5 && H(49) < 0.5 ? mix(HAIR, GREY, 0.45) : HAIR, recede: !fem && age > 0.55 && H(50) < 0.6,
    part: H(51) < 0.5 ? -1 : 1, stance: (H(52) - 0.5) * 0.03,
  };
}

/** Draw a person (feet at X, Y, h px tall), as lib/sprites person would place him; returns where his hands and papers are. */
export function drawPerson(x: CanvasRenderingContext2D, X: number, Y: number, h: number, w: Who): Drawn {
  if (!w.mono) recordFeet(x, X, Y, h, w);
  if (w.rim && !w.mono) { const a = x.globalAlpha, d = Math.max(1.2, h * 0.012) * Math.max(1, w.rim); x.globalAlpha = a * Math.min(0.9, 0.55 * w.rim); /* (over 1: the room first action, J01: warmer, wider) */ for (const [ox, oy] of [[-d, 0], [d, 0], [0, -d]]) drawPerson(x, X + ox, Y + oy, h, { ...w, rim: 0, mono: '#F4DFA0', id: undefined }); x.globalAlpha = a; }
  const L = looks(w), face = w.face ?? 1, t = w.t ?? 0, seed = w.seed ?? 0, pose = w.pose ?? 'stand', walk = pose === 'walk', seated = pose === 'sit' || pose === 'buried';
  const gw = walk ? Math.max(0, Math.min(1, w.gait ?? 1)) : 0, kind = w.kind ?? 'shirt', now = performance.now() / 1000;
  const b: Body | null = w.id && !w.mono && w.dt !== undefined && !quality.calm ? bodyOf(w.id, X, Y, h, face, w.dt, gw, now) : null, dt = b ? (w.dt ?? 0) : 0;
  const skin = w.mono ?? toHex(w.skin ?? SKINS[seed % SKINS.length]), cloth = toHex(w.cloth ?? PAPER), cloth2 = toHex(w.cloth2 ?? '#1F4B55');
  const P: Pen = { x, lw: Math.max(0.0052, 1.05 / h), sp: Math.max(0.0085, 2.3 / h), mono: w.mono, light: norm([-face, 0.45]), px: h, plain: w.plain || h * Math.abs(x.getTransform().a) < 80 }; // (under 80 px on screen: flat inks and outlines, no hatching)
  const bw = 1 + 0.16 * L.build, ft = walk ? feetAt(w.phase ?? 0, gw) : null;
  const breath = 0.005 * Math.sin((t / 3.6 + hash(seed, 3)) * Math.PI * 2), bob = ft ? (1 - Math.abs(ft.near.u - ft.far.u) / 0.28) * 0.01 * gw : 0;
  const sway = walk || w.grip || seated ? 0 : 0.012 * Math.sin((t / 8.5 + hash(seed, 4)) * Math.PI * 2) + L.stance;
  // legs: feet planted (or stepping); seated, thighs forward on the stool and shins down
  const fN: V = seated ? [0.23, 0] : ft ? [ft.near.u, ft.near.lift] : [0.042, 0], fF: V = seated ? [0.2, 0] : ft ? [ft.far.u, ft.far.lift] : [-0.03, 0];
  const pel: V = seated ? [0, 0.47] : [sway, 0.5 + bob - L.age * 0.01], hN = add(pel, [0.03 * bw, -0.004]), hF = add(pel, [-0.036 * bw, 0.002]);
  const [kN, aN] = seated ? [[0.21, 0.45] as V, add(fN, [0.0, ANKLE])] : ik(hN, add(fN, [0.004, ANKLE]), THIGH, SHIN, -1);
  const [kF, aF] = seated ? [[0.19, 0.46] as V, add(fF, [0.0, ANKLE])] : ik(hF, add(fF, [0.004, ANKLE]), THIGH, SHIN, -1);
  // the upper body: the lean (his own, and weight's), an old man's stoop; the breath lifts the chest
  const ln = (w.lean ?? 0) + (b?.lean ?? 0) + L.age * 0.05, up = (p: V): V => { const q = sub(p, pel); return add(pel, rot([q[0] * (q[1] > 0.02 ? bw : 1), q[1] * (q[1] > 0.1 ? 1 + breath : 1)], -ln)); };
  const sN = up([0.058, 0.79]), sF = up([-0.074, 0.795]), neck = up([0.006, 0.83]), headC = up([0.02, 0.918]);
  // the arms: where each hand goes (lib/sprites HANDS; the pad, the raised lamp, a grip), lagging through a turn
  const swing = ft ? (ft.near.u / 0.14) * gw : 0, lag = b ? (1 - b.turn) * 0.06 : 0;
  const hp = HANDS[pose] ?? HANDS.stand; let hFar: V = [hp[0][0], hp[0][1]], hNear: V = [hp[1][0], hp[1][1]];
  if (walk) { hNear = [0.07 - swing * 0.09, 0.5]; hFar = [-0.08 + swing * 0.09, 0.5]; }
  if (pose === 'stand' && !w.hold) { hNear = [0.068, 0.47]; hFar = [-0.09, 0.48]; }
  const nb = Math.max(0, Math.min(1, w.notebook ?? 0)), sc = w.scribble ?? 0;
  if (w.pad || nb > 0) { hFar = lerp(hFar, [0.05, 0.64], w.pad ? 1 : nb); hNear = lerp(hNear, [0.08 + 0.016 * Math.sin(t * 9 + seed) * sc, 0.67 + 0.008 * Math.sin(t * 13 + seed * 2) * sc], w.pad ? 1 : nb); }
  if (w.veil) hNear = [0.2, 0.55]; // hands clasped under a cloth, forward at the waist (the ring's hidden bargaining)
  if (w.hold === 'phone') hNear = [0.12, 0.68];
  if (w.hold === 'tray') hNear = [0.16, 0.6];
  const ra = Math.max(0, Math.min(1, w.raise ?? 0)); if (ra > 0) hNear = lerp(hNear, w.hold === 'lamp' ? [0.2, 0.86] : [0.17, 1.03], ra);
  if (w.grip) { const g: V = [(w.grip[0] - X) / (h * face), (Y - w.grip[1]) / h], q = rot(sub(g, pel), ln); hNear = add(pel, q); }
  hNear = add(hNear, [lag * -1, 0]); hFar = add(hFar, [lag * -0.6, 0]);
  // a gripping hand is exactly on what it grips (a pole, a paper): not moved again by the build's width or the breath
  const wN: V = w.grip ? [(w.grip[0] - X) / (h * face), (Y - w.grip[1]) / h] : up(hNear), wF = up(hFar);
  const [eN] = ik(sN, wN, UPPER, FORE * (w.pad || nb > 0.3 || w.hold === 'phone' ? 0.66 : 1), ra > 0.3 || w.pad || nb > 0.3 || w.hold ? -1 : 1), [eF] = ik(sF, wF, UPPER, FORE * (w.pad || nb > 0.3 ? 0.62 : 1), w.pad || nb > 0.3 ? -1 : 1);
  const S = (p: V): [number, number] => [X + p[0] * h * face, Y - p[1] * h];
  const out: Drawn = { near: S(wN), far: S(wF), papers: [] };

  x.save(); x.translate(X, Y); x.scale(h * face, -h);
  if (!w.mono) { x.globalAlpha *= 0.3; x.fillStyle = INK; x.beginPath(); x.ellipse(0.005, 0, 0.11 * bw, 0.016, 0, 0, 7); x.fill(); x.globalAlpha /= 0.3;
    // dust scuffed up by a stop, flat motes fading
    if (b) for (const d of b.dust) { x.globalAlpha *= d.a * 0.6; x.fillStyle = '#C9C2A4'; x.beginPath(); x.ellipse(d.u, d.v + d.r, d.r * 1.4, d.r, 0, 0, 7); x.fill(); x.globalAlpha /= d.a * 0.6; } }
  const dress = garments(kind, w, cloth, cloth2, skin, L);
  // seated on a stool of his own (where the painting has no bench for him: seat false): its top under him, three legs in ink
  if (seated && pose !== 'buried' && w.seat !== false) { const SW = '#3A2A1C'; part(P, [[-0.1, 0.44], [0.09, 0.44], [0.09, 0.405], [-0.1, 0.405]], SW, { line: 0.9 });
    for (const [a, b2] of [[-0.085, -0.1], [0.075, 0.09], [-0.01, -0.005]] as V[]) ink(P, [[a, 0.405], [b2, 0]], 0.014, 0); }

  // a delivery box on the back, behind everything (plain: no name, no mark)
  if (w.box) { const bx = up([-0.14, 0.56]); part(P, [add(bx, [-0.09, -0.02]), add(bx, [0.07, -0.02]), add(bx, [0.07, 0.24]), add(bx, [-0.09, 0.24])], toHex(w.box), { hatch: 0.03, ang: 1.2, line: 1 });
    ink(P, [add(bx, [-0.085, 0.2]), add(bx, [0.065, 0.2])], 0.004, 0.2); }
  // the far arm, behind him
  const sleeveCol = dress.sleeve ?? dress.top, shortSl = dress.short;
  const arm = (s: V, e: V, wr: V, col: string, far: boolean) => {
    if (shortSl) { const m = lerp(s, e, 0.62); part(P, tube([lerp(e, wr, 0), lerp(e, wr, 0.5), wr], [0.05, 0.045, 0.04]), far ? dk(skin, 0.15) : skin, { hatch: 0.02, ang: 1.3 }); part(P, tube([s, lerp(s, e, 0.35), e], [0.056, 0.054, 0.048]), far ? dk(skin, 0.15) : skin, { hatch: 0.02, ang: 1.3 }); part(P, tube([s, lerp(s, m, 0.5), m], [0.074, 0.07, 0.068]), far ? dk(col, 0.22) : col, { hatch: 0.025, ang: 1.2 }); return; }
    const mid = lerp(s, e, 0.5); part(P, tube([s, mid, e, lerp(e, wr, 0.5), wr], [0.068 * bw, 0.06, 0.054, 0.049, 0.046]), far ? dk(col, 0.22) : col, { hatch: 0.03, ang: Math.atan2(e[1] - s[1], e[0] - s[0]) + 1.4, deep: 0.4 });
    const d = norm(sub(wr, s)), n = perp(d); ink(P, [add(e, mul(n, 0.02)), add(e, add(mul(d, 0.012), mul(n, 0.004))), add(e, mul(n, -0.012))], 0.005);
    if (dress.cuff) part(P, tube([lerp(e, wr, 0.86), wr], [0.05, 0.048]), far ? dk(dress.cuff, 0.2) : dress.cuff, { line: 0.7 }); };
  const handAt = (wr: V, e: V, pz: HandPose, sd: number, k = 1) => hand(P, wr, Math.atan2(wr[1] - e[1], wr[0] - e[0]), HANDL * k, pz, skin, sd);
  const farArm = () => { arm(sF, eF, wF, sleeveCol, true);
    if (w.pad || nb > 0.3) { const col = w.pad ?? '#C9B98E', pad: V[] = [add(wF, [-0.02, 0.06]), add(wF, [0.075 + 0.04 * nb, 0.07]), add(wF, [0.08 + 0.04 * nb, -0.025]), add(wF, [-0.015, -0.035])]; part(P, pad, col, { line: 0.8 }); out.papers.push({ poly: pad.map(S), hand: out.far });
      if (nb > 0.3) ink(P, [lerp(pad[0], pad[1], 0.5), lerp(pad[3], pad[2], 0.5)], 0.004, 0.2); for (let i = 0; i < 4; i++) ink(P, [add(pad[0], [0.012, -0.018 - i * 0.017]), add(pad[1], [-0.015, -0.018 - i * 0.017])], 0.0035, 0.3); }
    if (w.hold === 'cloth') { const top = wF, rest: V[] = [[0, 0], [0.005, -0.06], [0.01, -0.12], [0.012, -0.17]], c = chain(b, 'bag', top, rest, dt, { stiff: 0.25, swing: 1.3, t });
      part(P, [add(c[0], [-0.03, 0]), add(c[0], [0.03, 0]), add(c.at(-1)!, [0.055, 0]), add(c.at(-1)!, [0.04, -0.03]), add(c.at(-1)!, [-0.04, -0.03]), add(c.at(-1)!, [-0.05, 0])], '#8A3B2E', { hatch: 0.02, ang: 1.4 }); }
    handAt(wF, eF, w.pad || nb > 0.3 || w.hold === 'cloth' ? GRIP : RELAXED, -1, 0.95); };
  if (!(w.pad || nb > 0.3)) farArm();

  // the legs, far then near: skin, a trouser leg or the shins under a dhoti or sari; shoes or chappals
  const legs = (hip: V, k: V, a: V, f: V, far: boolean) => {
    const col = (c: string) => (far ? dk(c, 0.18) : c);
    if (dress.leg) { part(P, tube([add(hip, [0, 0.03]), lerp(hip, k, 0.5), k, lerp(k, a, 0.5), add(a, [0, -0.005])], dress.legW.map((v) => v * (dress.leg === dress.legSkin ? 1 : 1))), col(dress.leg), { hatch: 0.028, ang: 1.2, deep: 0.3 });
      // the trousers' folds: bunched behind the knee, broken over the shoe; a crease down the front
      if (dress.leg !== skin) { const d = norm(sub(a, k)), n = perp(d); ink(P, [add(k, mul(n, -0.03)), add(k, add(mul(d, 0.02), mul(n, -0.01))), add(k, mul(n, 0.012))], 0.0045, 0.8); ink(P, [add(a, add(mul(d, -0.03), mul(n, 0.03))), add(a, add(mul(d, -0.012), mul(n, 0.0))), add(a, mul(n, -0.02))], 0.004, 0.8); } }
    if (dress.shin) part(P, tube([lerp(k, a, dress.shinFrom), lerp(k, a, 0.6), a], [0.046, 0.04, 0.032]), col(skin), { hatch: 0.02, ang: 0.2 });
    const toe = add(f, [0.075, 0.002]), heel = add(f, [-0.025, 0.002]);
    if (dress.shoe === 'chappal') { part(P, [heel, add(heel, [0, 0.03]), add(a, [0.018, 0.0]), add(toe, [-0.01, 0.018]), toe, add(toe, [0, -0.002])], col(skin), { line: 0.9 });
      part(P, [add(heel, [-0.006, -0.004]), add(toe, [0.008, -0.004]), add(toe, [0.008, 0.006]), add(heel, [-0.006, 0.006])], '#3A2A1C', { line: 0.7 }); ink(P, [add(a, [0.004, -0.012]), add(toe, [-0.03, 0.01])], 0.006); }
    else { const sole = dress.shoe === 'sneaker' ? '#E4E6DC' : '#241A14', top = dress.shoe === 'sneaker' ? col(dress.shoeCol ?? '#2E3B4A') : col('#2A1E17');
      part(P, [add(heel, [-0.008, 0.0]), add(heel, [-0.006, 0.04]), add(a, [0.02, 0.012]), add(toe, [-0.012, 0.032]), add(toe, [0.01, 0.012]), add(toe, [0.01, 0])], top, { line: 0.9 });
      part(P, [add(heel, [-0.01, -0.004]), add(toe, [0.012, -0.004]), add(toe, [0.012, 0.008]), add(heel, [-0.01, 0.008])], sole, { line: 0.7 }); }
  };
  if (pose !== 'buried') { legs(hF, kF, aF, fF, true); legs(hN, kN, aN, fN, false); }
  // the dhoti over the legs: each leg in a loose tube to below the knee, the pleats hanging between them on a chain (they swing)
  if (dress.lower === 'dhoti' && !seated) {
    const dh = dress.low!, hem = (k: V, a: V) => lerp(k, a, 0.74);
    const dLeg = (hip: V, k: V, a: V, far: boolean) => { const hm = hem(k, a), kk = add(k, [0.008, 0]); part(P, tube([add(hip, [0, 0.03]), lerp(hip, kk, 0.55), kk, lerp(kk, hm, 0.5), hm], [0.118, 0.108, 0.094, 0.088, 0.084].map((v) => v * bw)), far ? mix(dh, SHADE, 0.5) : dh, { hatch: 0.03, ang: 1.15, deep: 0.35 });
      const d = norm(sub(kk, hip)), n = perp(d); for (const f of [0.25, 0.5, 0.75]) ink(P, [add(lerp(kk, hm, 0.2), mul(n, 0.04)), add(lerp(hip, kk, 1 - f * 0.6), mul(n, -0.01)), add(lerp(hip, kk, 0.9 - f * 0.8), mul(n, -0.05))], 0.0065, 0.9); };
    dLeg(hF, kF, aF, true); dLeg(hN, kN, aN, false);
    const top: V = add(pel, [0.01, 0.02]), bot = add(lerp(kN, kF, 0.5), [0.01, -0.06]), c = chain(b, 'pleat', top, [[0, 0], lerp([0, 0], sub(bot, top), 0.33), lerp([0, 0], sub(bot, top), 0.66), sub(bot, top)], dt, { stiff: 0.3, swing: 1, t });
    const e = c.at(-1)!; part(P, [add(top, [-0.03, 0]), add(top, [0.035, 0]), add(c[Math.floor(c.length / 2)], [0.04, 0]), add(e, [0.04, 0.01]), add(e, [0.022, -0.012]), add(e, [0.004, 0.006]), add(e, [-0.014, -0.012]), add(e, [-0.03, 0.008]), add(c[Math.floor(c.length / 2)], [-0.032, 0])], dh, { hatch: 0.02, ang: 1.5 });
    for (const f of [0.25, 0.5, 0.75]) ink(P, [lerp(add(top, [-0.03, 0]), add(top, [0.035, 0]), f), lerp(add(e, [-0.03, 0]), add(e, [0.04, 0]), f)], 0.004, 0.8);
  }
  // the sari: the skirt from the waist to the ankles round both legs, its pleats at the front fanning as he (she) steps; the pallu later
  if (dress.lower === 'sari' && !seated) {
    const sr = dress.low!, fr = Math.max(fN[0], fF[0]) + 0.075, bk = Math.min(fN[0], fF[0]) - 0.06;
    const sk: V[] = [up([-0.085 * 1.05, 0.52]), up([0.085, 0.52]), [0.1 + sway * 0.5, 0.3], [fr, 0.012], [(fr + bk) / 2 + 0.01, 0.0], [bk, 0.012], [-0.11 + sway * 0.5, 0.3]];
    part(P, sk, sr, { hatch: 0.03, ang: 1.25, deep: 0.3 }); const pc = lerp(sk[3], sk[5], 0.35);
    for (let i = 0; i < 4; i++) ink(P, [add(up([0.03, 0.5]), [i * 0.008, 0]), add(pc, [-0.02 + i * 0.02, 0.01])], 0.0045, 0.8);
    ink(P, [add(sk[5], [0.0, 0.018]), add(sk[4], [0, 0.026]), add(sk[3], [0, 0.018])], 0.006, 0.2); // the border
  }

  // the upper garment (and a kurta's or coat's skirt over the thighs, its back corner on a chain: the tails swing)
  const hemV = dress.hem;
  const long = hemV < 0.4;
  const hemN: V = long ? add(lerp(hN, kN, Math.min(1, (0.5 - hemV) / 0.24)), [0.06 * bw, 0]) : up([0.085 * bw, hemV]);
  const hemF: V = long ? add(lerp(hF, kF, Math.min(1, (0.5 - hemV) / 0.24)), [-0.06 * bw, 0]) : up([-0.095 * bw, hemV]);
  let tail: V[] = [hemF];
  if (long && !seated) { const top = up([-0.096 * bw, 0.5]), rest: V[] = [[0, 0], [-0.008, (hemF[1] - top[1]) * 0.5], [-0.012, hemF[1] - top[1]]]; tail = chain(b, 'tail', top, rest, dt, { stiff: 0.28, swing: dress.top === cloth2 ? 1.4 : 1, t }); }
  const hemC = lerp(hemN, tail.at(-1)!, 0.5);
  const torso: V[] = [up([0.028, 0.832]), up([0.05 * bw, 0.818]), up([0.078 * bw, 0.792]), up([0.084, 0.74]), up([0.078, 0.66]), up([0.074, 0.58]), up([0.084, 0.5]), add(hemN, [0.008, 0.02]), add(hemN, [-0.005, -0.004]), add(hemC, [0.01, -0.012]), ...[...tail].reverse().map((p, i, a) => (i === 0 ? add(p, [0.004, -0.006]) : i === a.length - 1 ? add(p, [-0.004, 0]) : add(p, [-0.004, 0]))), up([-0.096, 0.52]), up([-0.09, 0.62]), up([-0.094, 0.72]), up([-0.094 * bw, 0.79]), up([-0.06 * bw, 0.818]), up([-0.03, 0.833])];
  if (seated) torso.splice(7, torso.length - 7 - 6, up([0.09, 0.44]), up([0.12, 0.42]), up([-0.08, 0.42]));
  if (pose !== 'buried') {
    part(P, torso, dress.top, { hatch: 0.032, ang: 1.05, deep: 0.4 });
    // folds: from the near armpit down across the chest; a long garment's drape down the front over the thighs
    ink(P, [up([0.075, 0.74]), up([0.05, 0.66]), up([0.035, 0.6])], 0.006); ink(P, [up([-0.085, 0.73]), up([-0.06, 0.65]), up([-0.05, 0.6])], 0.005);
    if (long) { ink(P, [up([0.03, 0.52]), lerp(up([0.03, 0.5]), add(hemN, [-0.02, 0]), 0.5), add(hemN, [-0.025, 0.01])], 0.006); ink(P, [up([-0.04, 0.5]), lerp(up([-0.04, 0.5]), tail.at(-1)!, 0.5), add(tail.at(-1)!, [0.02, 0.01])], 0.005); }
    if (dress.belt) part(P, [up([-0.098, 0.53]), up([0.088, 0.53]), up([0.088, 0.505]), up([-0.098, 0.505])], dress.belt, { line: 0.7 });
    if (dress.tuck) ink(P, [up([-0.09, dress.hem + 0.01]), up([0.08, dress.hem + 0.01])], 0.006, 0.2);
    // the front: buttons down a placket, or a coat's lapels and the shirt and tie between them
    if (dress.lapels) { part(P, [up([-0.012, 0.82]), up([0.03, 0.82]), up([0.012, 0.64])], dress.under ?? PAPER, { line: 0.7 }); part(P, [up([0.004, 0.8]), up([0.012, 0.8]), up([0.016, 0.66]), up([0.008, 0.64]), up([0.002, 0.66])], dress.tie ?? '#5E2A2A', { line: 0.5 });
      part(P, [up([0.03, 0.82]), up([0.052, 0.79]), up([0.036, 0.72]), up([0.018, 0.64])], dk(dress.top, 0.12), { line: 0.8 }); part(P, [up([-0.012, 0.82]), up([-0.04, 0.79]), up([-0.026, 0.72]), up([0.008, 0.64])], dk(dress.top, 0.2), { line: 0.8 });
      for (const v of [0.58, 0.5]) dot(P, up([0.024, v]), 0.006, dk(dress.top, 0.45)); }
    else if (dress.buttons) { ink(P, [up([0.022, 0.82]), up([0.02, dress.hem + 0.03])], 0.0045, 0.3); for (let v = 0.8; v > dress.hem + 0.06; v -= 0.07) { dot(P, up([0.028, v]), 0.0058, mix(dress.top, '#FFFFFF', 0.3)); } }
    if (dress.collar) part(P, [up([-0.032, 0.818]), up([0.034, 0.815]), up([0.04, 0.84]), up([0.004, 0.846]), up([-0.036, 0.84])], dress.collar, { line: 0.9 });
    if (dress.zip) ink(P, [up([0.02, 0.84]), up([0.018, dress.hem + 0.01])], 0.006, 0.1);
    if (w.lanyard) { ink(P, [up([-0.02, 0.83]), up([0.01, 0.7]), up([0.036, 0.83])], 0.006, 0.1); part(P, [up([0.0, 0.7]), up([0.04, 0.7]), up([0.04, 0.64]), up([0.0, 0.64])], toHex(w.lanyard), { line: 0.7 }); }
    if (w.badge) { const b0 = up([0.05, 0.7]); part(P, [add(b0, [-0.012, 0.012]), add(b0, [0.012, 0.012]), add(b0, [0.012, -0.012]), add(b0, [-0.012, -0.012])], w.badge, { line: 0.7 }); }
    if (kind === 'boy' || kind === 'conductor') { ink(P, [up([0.07, 0.8]), up([-0.07, 0.52])], 0.012, 0.1); const bg = up([-0.1, 0.5]); part(P, [add(bg, [-0.04, 0.05]), add(bg, [0.05, 0.05]), add(bg, [0.05, -0.07]), add(bg, [-0.04, -0.07])], '#5E4B2A', { hatch: 0.02, line: 0.8 }); }
    if (w.box) ink(P, [up([0.05, 0.8]), up([0.03, 0.56])], 0.012, 0.1);
  } else { // buried at his desk under the slips: only the head and shoulders and the hands up show
    part(P, [up([-0.1, 0.62]), up([0.1, 0.62]), up([0.09, 0.8]), up([-0.09, 0.8])], dress.top, { hatch: 0.03, ang: 1.1 }); }
  // the sari's pallu: over the far shoulder and down the back, on a chain (it lifts as she walks)
  if (dress.lower === 'sari' || dress.dupatta) {
    const col = dress.dupatta ?? dress.low!, top = up([-0.07, 0.8]), rest: V[] = [[0, 0], [-0.03, -0.08], [-0.05, -0.17], [-0.06, -0.27], [-0.065, -0.34]], c = chain(b, 'pallu', top, rest, dt, { stiff: 0.2, swing: 1.6, t });
    const wd = (i: number) => 0.035 + i * 0.008, pts: V[] = []; c.forEach((p, i) => pts.push(add(p, [wd(i), 0]))); [...c].reverse().forEach((p, i) => pts.push(add(p, [-wd(c.length - 1 - i), 0])));
    part(P, [up([0.07, 0.81]), up([0.1, 0.79]), up([-0.03, 0.5]), up([-0.1, 0.52]), up([-0.09, 0.62])], col, { hatch: 0.03, ang: 1.0 }); // across the chest from the near shoulder
    part(P, pts, dk(col, 0.1), { hatch: 0.025, ang: 1.3 }); for (let i = 1; i < c.length - 1; i += 2) ink(P, [add(c[i], [-0.02, 0]), add(c[i + 1], [0.015, 0])], 0.004, 0.8);
  }
  if (w.pad || nb > 0.3) farArm();

  // neck and head, turned toward `look`
  const lk = Math.max(-1, Math.min(1, w.look ?? 0)) * face, mo = Math.max(0, Math.min(1, w.mouth ?? 0));
  part(P, tube([neck, up([0.016, 0.868])], [0.05 * (0.9 + 0.1 * bw), 0.047]), mix(skin, INK, 0.12), { hatch: 0.01, ang: 1.2, line: 0.8 });
  x.save(); x.translate(headC[0], headC[1]); x.rotate(-ln * 0.6 + lk * 0.07 + 0.03 * Math.sin(t / 5 + seed)); head(P, skin, mo, lk, t, seed, L, w.hat ?? dress.hat); x.restore();

  // the near arm, in front: hanging, writing, holding something, raised
  arm(sN, eN, wN, sleeveCol, false);
  const sig = ra > 0.55 && w.fingers !== undefined && w.hold !== 'lamp';
  if (sig) handAt(wN, eN, sign(w.fingers ?? 5, w.palm ?? 'in'), w.palm === 'out' ? 1 : -1, 1.06);
  else if (w.pad || nb > 0.3) { handAt(wN, eN, GRIP, 1); const tip = add(wN, [0.03, 0.035]); ink(P, [add(tip, [-0.03, -0.04]), tip], 0.007, 0.2); }
  else if (w.hold === 'phone') { handAt(wN, eN, GRIP, 1, 0.95); const ph = add(wN, [0.03, 0.045]); // held up before him, its lit face toward him (tipped back)
    part(P, [add(ph, [-0.026, -0.05]), add(ph, [0.03, -0.042]), add(ph, [0.034, 0.058]), add(ph, [-0.022, 0.05])], '#1C2226', { line: 0.9 });
    if (!w.mono) part(P, [add(ph, [-0.018, -0.04]), add(ph, [0.022, -0.034]), add(ph, [0.025, 0.048]), add(ph, [-0.015, 0.042])], '#C9DCCF', { line: 0 }); }
  else if (w.hold === 'tray') { // the tea tray, held flat on the palm: it tilts against his acceleration and settles
    const tilt = b ? Math.max(-0.25, Math.min(0.25, -b.ax * face * 0.02)) : 0, c = add(wN, [0.01, 0.02]); handAt(wN, eN, GRIP, 1);
    x.save(); x.translate(c[0], c[1]); x.rotate(tilt); part(P, [[-0.1, 0], [0.1, 0], [0.09, 0.012], [-0.09, 0.012]], '#A9853F', { line: 0.8 });
    for (const gx of [-0.06, -0.02, 0.02, 0.06]) { part(P, [[gx - 0.012, 0.012], [gx + 0.012, 0.012], [gx + 0.014, 0.05], [gx - 0.014, 0.05]], '#D9D2B4', { line: 0.6 }); if (!w.mono) part(P, [[gx - 0.011, 0.014], [gx + 0.011, 0.014], [gx + 0.012, 0.034], [gx - 0.012, 0.034]], '#9A5A2E', { line: 0 }); }
    x.restore(); }
  else if (w.hold === 'lamp') { // the hand lamp: a chrome barrel in the fist, its head toward `aim`; lit, a flat cone of warm light (no glow)
    const aim = w.aim ? [(w.aim[0] - X) / (h * face), (Y - w.aim[1]) / h] as V : add(wN, [0.4, -0.1]), d = norm(sub(aim, wN)), head0 = add(wN, mul(d, 0.03)), head1 = add(wN, mul(d, 0.085));
    const lit = Math.max(0, Math.min(1, w.lit ?? 0));
    if (lit > 0 && !w.mono) { const n = perp(d), far = aim, sp = Math.hypot(...sub(far, head1)) * 0.16; x.globalAlpha *= 0.22 * lit; x.fillStyle = '#F4DFA0'; const c = new Path2D(); curve(c, [add(head1, mul(n, 0.016)), add(far, mul(n, sp)), add(far, mul(d, sp * 0.4)), add(far, mul(n, -sp)), add(head1, mul(n, -0.016))], true); x.fill(c); x.globalAlpha /= 0.22 * lit; }
    part(P, capsule([add(wN, mul(d, -0.035)), head0], [0.026, 0.026], true), '#8E948C', { line: 0.8 }); part(P, capsule([head0, head1], [0.032, 0.04]), '#B5B9AE', { line: 0.8 });
    if (lit > 0.2 && !w.mono) dot(P, add(head1, mul(d, 0.004)), 0.014, '#F4DFA0');
    handAt(wN, eN, GRIP, 1); }
  else handAt(wN, eN, w.grip ? GRIP : RELAXED, 1);
  // the cloth over the clasped hands, stirring as the fingers talk underneath (its folds inked)
  if (w.veil) { const st = Math.sin(t * 2.3 + seed) * 0.008, c = wN, q: V[] = [add(c, [-0.075, 0.06]), add(c, [0.08, 0.065 + st]), add(c, [0.1 + st, -0.09]), add(c, [0.01, -0.115 - st]), add(c, [-0.085, -0.08])];
    part(P, q, toHex(w.veil), { hatch: 0.02, ang: 1.3, line: 0.9 }); ink(P, [add(c, [-0.03, 0.04]), add(c, [0.0, -0.09 - st])], 0.004, 0.5); ink(P, [add(c, [0.04, 0.05]), add(c, [0.05, -0.08])], 0.004, 0.5); }
  // a case file under the near arm (the Investigator), a slip between finger and thumb (tucked, it slides into the file)
  if (w.file) { const f0 = up([0.02, 0.6]); part(P, [add(f0, [-0.06, 0.07]), add(f0, [0.1, 0.06]), add(f0, [0.1, -0.06]), add(f0, [-0.06, -0.05])], toHex(w.file), { hatch: 0.02, ang: 0.4, line: 0.9 }); ink(P, [add(f0, [-0.05, 0.05]), add(f0, [0.09, 0.045])], 0.004, 0.3); }
  if (w.chit) { const k = 1 - Math.max(0, Math.min(1, w.tuck ?? 0)); if (k > 0) { const q: V[] = [add(wN, [-0.02, -0.01]), add(wN, [0.07, 0]), add(wN, [0.07, 0.06 * k]), add(wN, [-0.02, 0.05 * k])]; part(P, q, toHex(w.chit), { line: 0.6 }); out.papers.push({ poly: q.map(S), hand: out.near }); } }
  if (pose === 'read') { const q: V[] = [up([0.1, 0.6]), up([0.25, 0.615]), up([0.245, 0.79]), up([0.095, 0.775])]; part(P, q, PAPER, { hatch: 0.02, ang: 0.3, line: 0.8 }); for (let i = 0; i < 5; i++) ink(P, [lerp(q[3], q[0], 0.15 + i * 0.15), lerp(q[2], q[1], 0.15 + i * 0.15)], 0.003, 0.3); out.papers.push({ poly: q.map(S), hand: out.near }); }
  x.restore();
  return out;
}

type Dress = { top: string; sleeve?: string; short?: boolean; cuff?: string; hem: number; lower: 'dhoti' | 'sari' | 'trousers' | 'shorts' | 'none'; low?: string; leg?: string; legSkin?: string; legW: number[]; shin: boolean; shinFrom: number;
  shoe: 'chappal' | 'shoe' | 'sneaker'; shoeCol?: string; collar?: string; buttons?: boolean; lapels?: boolean; under?: string; tie?: string; belt?: string; tuck?: boolean; zip?: boolean; dupatta?: string; hat?: Who['hat'] };
/** What each kind wears (the room's anchor gives cloth and cloth2). */
function garments(kind: string, w: Who, cloth: string, cloth2: string, skin: string, L: ReturnType<typeof looks>): Dress {
  const trousers = { lower: 'trousers' as const, legW: [0.084, 0.074, 0.066, 0.06, 0.058], shin: false, shinFrom: 0 }, bare = { lower: 'none' as const, leg: undefined, legW: [0, 0, 0, 0, 0], shin: true, shinFrom: 0.05 };
  switch (kind) {
    case 'kurta': return w.dhoti ? { top: cloth, hem: 0.3, ...bare, lower: 'dhoti', low: toHex(w.dhoti), shin: true, shinFrom: 0.6, shoe: 'chappal', collar: cloth, buttons: true }
      : { top: cloth, hem: 0.3, ...trousers, leg: mix(cloth2 === '#1f4b55' ? '#B9C4B0' : cloth2, PAPER, 0.4), legW: [0.08, 0.07, 0.06, 0.056, 0.054], shoe: 'chappal', collar: cloth, buttons: true };
    case 'shirt': return w.dhoti ? { top: cloth, short: true, hem: 0.45, ...bare, lower: 'dhoti', low: toHex(w.dhoti), shin: true, shinFrom: 0.6, shoe: 'chappal', collar: cloth, buttons: true }
      : { top: cloth, short: true, hem: 0.44, ...trousers, leg: cloth2, shoe: L.age > 0.5 ? 'chappal' : 'shoe', collar: cloth, buttons: true };
    case 'jacket': return { top: cloth2, hem: 0.4, ...trousers, leg: dk(cloth2, 0.15), shoe: 'shoe', lapels: true, under: PAPER, tie: L.age > 0.4 ? '#5E2A2A' : '#1F4B55', hat: L.age > 0.3 ? 'felt' : 'none' };
    case 'coat': return { top: cloth2, hem: 0.26, ...trousers, leg: dk(cloth2, 0.3), shoe: 'shoe', lapels: true, under: PAPER, tie: '#5E2A2A', belt: dk(cloth2, 0.35), hat: 'fedora' };
    case 'sari': return { top: cloth2, short: true, hem: 0.56, ...bare, lower: 'sari', low: cloth, shin: false, shoe: 'chappal' };
    case 'boy': return { top: cloth, short: true, hem: 0.44, lower: 'shorts', leg: cloth2, legW: [0.084, 0.078, 0.0, 0.0, 0.0].map((v) => v || 0.001), shin: true, shinFrom: 0.0, shoe: 'chappal', collar: cloth, buttons: true };
    case 'conductor': return { top: cloth, hem: 0.42, ...trousers, leg: dk(cloth, 0.1), shoe: 'shoe', collar: cloth, buttons: true, belt: '#3A2A1C', hat: 'topi' };
    // Mumbai today
    case 'tee': return { top: cloth, short: true, hem: 0.45, ...trousers, leg: cloth2, shoe: 'sneaker', shoeCol: '#3B4652' };
    case 'office': return { top: cloth, cuff: cloth, hem: 0.5, ...trousers, leg: cloth2, shoe: 'shoe', collar: cloth, buttons: true, tuck: true, belt: '#2A1E17' };
    case 'rider': return { top: cloth, hem: 0.42, ...trousers, leg: cloth2, shoe: 'sneaker', shoeCol: '#2E3B37', collar: cloth, zip: true, hat: 'helmet' };
    case 'kurti': return { top: cloth, short: false, hem: 0.3, ...trousers, leg: cloth2, legW: [0.07, 0.06, 0.05, 0.044, 0.042], shoe: 'chappal', collar: undefined, dupatta: mix(cloth, '#FFFFFF', 0.25) };
    default: return { top: cloth, hem: 0.44, ...trousers, leg: cloth2, shoe: 'shoe', collar: cloth, buttons: true };
  }
  void skin;
}

/**
 * The head in three-quarter view toward +u, centred at the origin (~0.13 chin to crown): skull and face in one outline (brow, the
 * bridge of the nose, its tip, lips, chin, jaw: each person's own by his seed), the ear, the features, the hair or the hat.
 */
function head(P: Pen, skin: string, mo: number, lk: number, t: number, seed: number, L: ReturnType<typeof looks>, hat: Who['hat']) {
  const f = lk * 0.005, j = L.jaw, n = L.nose, blink = ((t + hash(seed, 9) * 5) % 4.3) < 0.12, jaw = mo * 0.014, fem = L.fem, ch = fem || L.young ? 0.92 : 1;
  const out: V[] = [[-0.05, 0.034], [-0.057, 0.004], [-0.052 * j, -0.026], [-0.034 * j, -0.044 * ch], [-0.014, -0.056 * ch - jaw * 0.5], [0.012, -0.066 * ch - jaw], [0.031, -0.064 * ch - jaw], [0.041, -0.053 * ch - jaw],
    [0.043, -0.045 - jaw * 0.7], [0.047, -0.038], [0.05, -0.03], [0.051 + f, -0.023], [0.052 + 0.007 * n + f, -0.017], [0.056 + 0.008 * n + f, -0.008 - 0.004 * (n - 1)], [0.058 + f, 0.004], [0.052 + f, 0.012], [0.056 + f, 0.023],
    [0.055, 0.04], [0.042, 0.056], [0.012, 0.066], [-0.024, 0.06]];
  part(P, out, skin, { hatch: 0.011, ang: 0.35, deep: 0 });
  part(P, [[-0.028, 0.012], [-0.018, 0.016], [-0.013, 0.004], [-0.016, -0.012], [-0.024, -0.02], [-0.031, -0.01], [-0.032, 0.004]], skin, { hatch: 0.006, line: 0.75 });
  ink(P, [[-0.024, 0.008], [-0.019, 0.0], [-0.022, -0.01]], 0.0028, 0.7);
  const hair = L.hair;
  // the hair: a man's cut short and parted (thinning at the crown when he is older); a woman's drawn back into a bun at the nape
  if (!hat || hat === 'none' || hat === 'helmet') {
    const top: V[] = L.recede ? [[-0.054, 0.034], [-0.046, 0.05], [-0.024, 0.062], [-0.02, 0.05], [-0.04, 0.03]] : [[-0.058, 0.03], [-0.054, 0.056], [-0.03, 0.072], [0.01, 0.076], [0.042, 0.066], [0.056, 0.046], [0.046, 0.044], [0.024, 0.056 + 0.004 * L.part], [-0.01, 0.054], [-0.036, 0.04], [-0.044, 0.018]];
    if (hat !== 'helmet') { part(P, top, hair, { line: 0.6 }); if (!L.recede && !P.mono) ink(P, [[0.0, 0.058 + 0.004 * L.part], [0.03, 0.066]], 0.0028, 0.6); }
    if (fem && hat !== 'helmet') { part(P, [[-0.064, 0.03], [-0.084, 0.024], [-0.088, 0.0], [-0.072, -0.012], [-0.056, -0.004]], hair, { line: 0.6 }); if (!P.mono) dot(P, [0.038 + f, 0.03], 0.004, '#7B1F24'); }
  }
  part(P, [[-0.054, 0.034], [-0.03, 0.036], [-0.034, 0.018], [-0.044, 0.004], [-0.056, 0.002]], hair, { line: 0.6 });
  if (!fem) part(P, [[-0.004, 0.035], [0.006, 0.034], [0.004, 0.018], [-0.003, 0.02]], hair, { line: 0 });
  if (!P.mono) {
    ink(P, [[-0.022 * j, -0.024], [-0.004, -0.046 * ch], [0.02, -0.058 * ch]], 0.0026, 0.8); ink(P, [[0.008, -0.006], [0.02, -0.014]], 0.0024, 0.9);
    // the brows (each his own set: level, arched, heavy), raised when he talks loud
    const br = mo * 0.005, bh = 0.005 * (L.brow - 0.5), bw = fem ? 0.0052 : 0.0068 + L.brow * 0.002;
    ink(P, [[0.006 + f, 0.021 + br * 0.5], [0.02 + f, 0.027 + br + bh], [0.04 + f, 0.023 + br * 0.4]], bw); ink(P, [[0.047 + f, 0.022 + br * 0.4], [0.054 + f, 0.021]], bw * 0.72);
    if (blink) { ink(P, [[0.012 + f, 0.009], [0.022 + f, 0.006], [0.032 + f, 0.009]], 0.003); ink(P, [[0.046 + f, 0.008], [0.052 + f, 0.007]], 0.0025); }
    else { const e: V = [0.022 + f, 0.009], o = mo * 0.0015;
      part(P, [add(e, [-0.011, 0]), add(e, [-0.002, 0.0055 + o]), add(e, [0.01, 0.002]), add(e, [0.002, -0.0035 - o])], '#E3DFCF', { line: 0.6 });
      dot(P, add(e, [0.002 + lk * 0.004, 0.0008]), 0.0043, '#2A1D15'); dot(P, add(e, [0.0035 + lk * 0.004, 0.002]), 0.0012, '#F2EEE2');
      ink(P, [add(e, [-0.012, 0.0005]), add(e, [-0.002, 0.0068 + o]), add(e, [0.011, 0.0025])], fem ? 0.0042 : 0.0034, 0.45);
      ink(P, [add(e, [-0.008, 0.0095 + o]), add(e, [0.006, 0.009 + o])], 0.0014, 0.9);
      const e2: V = [0.051 + f, 0.009]; part(P, [add(e2, [-0.0045, 0]), add(e2, [0.001, 0.0045]), add(e2, [0.005, 0.001]), add(e2, [0.0005, -0.0028])], '#E3DFCF', { line: 0.5 });
      dot(P, add(e2, [0.0012 + lk * 0.002, 0.0006]), 0.0028, '#2A1D15'); }
    // the lines of age: under the eye, from the nose to the mouth deeper, across the brow
    if (L.age > 0.55) { ink(P, [[0.014 + f, -0.001], [0.024 + f, -0.004], [0.032 + f, -0.002]], 0.0018, 0.8); ink(P, [[0.01 + f, 0.036], [0.03 + f, 0.038]], 0.0016, 0.9); }
    ink(P, [[0.043 + f, 0.012], [0.046 + f, -0.002], [0.052 + 0.006 * (n - 1) + f, -0.012]], 0.0024, 0.6);
    ink(P, [[0.044 + f, -0.008], [0.042 + f, -0.014], [0.047 + f, -0.019], [0.054 + f, -0.018]], 0.0038, 0.5); dot(P, [0.053 + f, -0.0165], 0.0021, '#2A1D15');
    ink(P, [[0.038 + f, -0.015], [0.035 + f, -0.027], [0.037 + f, -0.038]], L.age > 0.55 ? 0.0034 : 0.0024, 0.8);
    if (L.tache) part(P, [[0.033 + f, -0.022], [0.044 + f, -0.019], [0.052 + f, -0.021], [0.058 + f, -0.025], [0.054 + f, -0.029], [0.045 + f, -0.027], [0.034 + f, -0.029]], L.hair, { line: 0.5 });
    if (mo > 0.08) { part(P, [[0.037 + f, -0.031], [0.052 + f, -0.03], [0.054 + f, -0.035 - jaw * 0.6], [0.047 + f, -0.043 - jaw], [0.038 + f, -0.038 - jaw * 0.7]], '#3B1614', { line: 0.75 });
      part(P, [[0.039 + f, -0.0315], [0.051 + f, -0.0305], [0.0505 + f, -0.034], [0.04 + f, -0.0345]], '#E6E2D2', { line: 0 }); }
    else { ink(P, [[0.037 + f, -0.033], [0.045 + f, -0.0325], [0.051 + f, -0.0345]], fem ? 0.0042 : 0.0036); ink(P, [[0.04 + f, -0.039], [0.048 + f, -0.039]], 0.0022, 0.9); }
    ink(P, [[0.03 + f, -0.051 - jaw], [0.038 + f, -0.053 - jaw]], 0.0024, 0.7);
    // round spectacles: thin dark rims over both eyes, the bar over the bridge, the arm back to the ear
    if (L.specs) { P.x.strokeStyle = INK; P.x.lineWidth = P.lw * 0.8; P.x.beginPath(); P.x.ellipse(0.022 + f, 0.008, 0.012, 0.01, 0, 0, 7); P.x.moveTo(0.057 + f, 0.008); P.x.ellipse(0.051 + f, 0.008, 0.006, 0.0095, 0, 0, 7); P.x.moveTo(0.034 + f, 0.01); P.x.lineTo(0.045 + f, 0.01); P.x.moveTo(0.01 + f, 0.01); P.x.lineTo(-0.02, 0.008); P.x.stroke(); }
  }
  hatOn(P, hat);
}
/** The hat: the Gandhi cap, a felt hat, the fedora (a deeper crown, the brim snapped down at the front), a black topi, a pheta, the
 *  Parsi cap, a rider's helmet (a plain shell, its visor up). */
function hatOn(P: Pen, hat: Who['hat']) {
  const m = P.mono;
  if (hat === 'gandhi') { part(P, [[-0.06, 0.028], [-0.02, 0.034], [0.02, 0.035], [0.056, 0.028], [0.066, 0.04], [0.071, 0.07], [0.058, 0.066], [0.03, 0.063], [0.0, 0.064], [-0.03, 0.068], [-0.056, 0.074], [-0.068, 0.08], [-0.066, 0.05]], m ?? '#E8ECE2', { hatch: 0.014, ang: 1.65 });
    ink(P, [[-0.064, 0.047], [-0.02, 0.05], [0.03, 0.05], [0.066, 0.046]], 0.0034, 0.35); }
  if (hat === 'felt' || hat === 'fedora') { const fd = hat === 'fedora', col = m ?? (fd ? '#2B2420' : '#3A3430');
    part(P, [[-0.03, 0.04], [0.05, 0.042], [0.054, 0.07 + (fd ? 0.012 : 0)], [0.03, 0.086 + (fd ? 0.012 : 0)], [0.0, 0.08 + (fd ? 0.008 : 0)], [-0.03, 0.088 + (fd ? 0.01 : 0)], [-0.058, 0.074], [-0.06, 0.045]], col, { hatch: 0.012, ang: 1.6 });
    part(P, [[-0.084, 0.04], [-0.06, 0.05], [0.05, 0.05], [0.09, 0.044 - (fd ? 0.012 : 0)], [0.086, 0.034 - (fd ? 0.014 : 0)], [0.05, 0.036], [-0.06, 0.034], [-0.088, 0.032]], col, { line: 0.9 });
    part(P, [[-0.058, 0.046], [0.052, 0.048], [0.053, 0.058], [-0.058, 0.056]], m ?? '#5E2A2A', { line: 0.6 });
    if (fd) ink(P, [[-0.02, 0.084], [0.0, 0.078], [0.022, 0.086]], 0.003, 0.6); }
  if (hat === 'topi') part(P, [[-0.058, 0.03], [0.06, 0.032], [0.054, 0.072], [-0.05, 0.07]], m ?? '#1B1B1B', { hatch: 0.012, ang: 1.6 });
  if (hat === 'pheta') { part(P, [[-0.064, 0.026], [0.062, 0.03], [0.07, 0.06], [0.04, 0.082], [-0.04, 0.084], [-0.07, 0.06]], m ?? '#9A3B2E', { hatch: 0.014, ang: 1.4 }); for (const v of [0.045, 0.062]) ink(P, [[-0.06, v], [0.064, v + 0.004]], 0.003, 0.6); }
  if (hat === 'parsi') part(P, [[-0.058, 0.03], [0.066, 0.03], [0.05, 0.13], [-0.07, 0.115]], m ?? '#1B1414', { hatch: 0.014, ang: 1.6 });
  if (hat === 'helmet') { part(P, [[-0.07, 0.0], [-0.074, 0.04], [-0.05, 0.078], [0.0, 0.09], [0.05, 0.078], [0.07, 0.05], [0.072, 0.03], [0.04, 0.03], [0.03, 0.01], [-0.02, -0.02], [-0.06, -0.02]], m ?? '#2E3B37', { hatch: 0.014, ang: 1.4 });
    part(P, [[0.03, 0.03], [0.078, 0.034], [0.082, 0.05], [0.036, 0.048]], m ?? '#151B1A', { line: 0.8 }); }
}

/** Once a frame, before the people: cloth chains have fewer segments on Mid; reduced motion and Still keep everyone at rest. */
export function tune() {
  const d = document.documentElement, tier = d.dataset.tier;
  quality.segs = tier === 'mid' ? 3 : 6; quality.calm = tier === 'lite' || d.classList.contains('rm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
}
/** The hand poses the review sheet shows. */
export const POSES: Record<string, HandPose> = { relaxed: RELAXED, grip: GRIP, one: sign(1, 'in'), two: sign(2, 'out'), three: sign(3, 'in'), five: sign(5, 'out'), fist: sign(0, 'in') };
export { hand, type Pen };
