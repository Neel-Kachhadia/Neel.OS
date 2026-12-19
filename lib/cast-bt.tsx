'use client';
/**
 * Case 5's cast (lib/cast): the trading ring's crowd and the daylight beams, and every broker in the ring a visitor can call on.
 * Pressed, a broker takes the visitor's order on a sauda slip (scrip, buy or sell, quantity); he reads it, steps up to his jobber and
 * signals it (palm in to buy, out to sell, fingers for the quantity), the jobber answers, they shake on it and both write it down,
 * and the bench clerk enters it in his red book. The deal is a trade at an invented price (sim `deal`), a small step up for a buy or
 * down for a sell that grows with the quantity. TISCO comes off the ticker: with the feed live the deal is a tick at once and the
 * board clerk wipes and chalks its LAST and CHANGE by hand; with the feed cut the deal still happens and the row stays blank (or shows
 * a guess stamped GUESSED, if guessing is on): the terminal never sees a price it was not sent. The other scrips come off the
 * exchange's fetched sheet, which brings the deal at its next fetch (and leaves the row blank while the exchange refuses).
 * The ending is named only once the board shows it. Loaded with lib/cast as the room approaches, never on first load.
 */
import { createRing, beam, drawBeam, project, type Ring, type RingGeo, type Beam, type Person, type Drawer } from './ring';
import { person, C, STRIDE, type Pt, type Who } from './sprites';
import { broker, handPanel } from './broker';
import { litIn } from './feel';
import { CastUI, player, beckon, idle, fill, type Cast, type CastCopy, type Field, type Order, type Scene } from './cast';
import { SCRIPS, fmt, signed, type createSim, type createBoard } from './bharatterminal-sim';
import { engine } from './engine';

type Sim = ReturnType<typeof createSim>; type Board = ReturnType<typeof createBoard>;
type P = (p: number[]) => [number, number];
export type CopyBT = CastCopy & { slip: CastCopy['slip'] & { scrip: string; side: string; buy: string; sell: string; qty: string };
  /** prototype-feel: the close-up's words ({palm}, {fingers}, {side}, {qty}, {scrip}), the palm's two ways, the fingers' counts */
  panel?: { text: string; in: string; out: string; fingers: string[] } };
// HERO: the broker drawn as an illustrated figure (lib/broker; prototype-feel), front and centre in the ring
const ID = 'bharatterminal', TABLEAU = 12, HERO = 10, PIPE = typeof location !== 'undefined' && new URLSearchParams(location.search).get('cast') === 'placeholder';
/** The quantities on the slip, and the price step each moves (quarter rupees: 0.25 to 1.00, invented). */
const QTY = [50, 100, 500, 1000];

export function createCast({ sim, board, copy }: { sim: Sim; board: Board; copy: CopyBT }) {
  const rings = new Map<unknown, Ring>(), beams = new Map<unknown, Beam[]>(), run = player();
  let ring: Ring | null = null, painted = 0, lampId = -1, holdId = -1;
  /** the scene last started, for its still frames and the tests */
  let last: { b: number; row: number; side: 1 | -1; q: number; from: number | null; price: number | null; key: string | null } | null = null;
  const reduced = () => document.documentElement.classList.contains('rm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = () => engine.stages.find((x) => x.scene === ID);
  // prototype-feel: under the warm light a man turns his head a little toward it, and the one it rests on gets a warm edge
  // (everyone here can be given an order); nobody while a scene plays
  const attend = (p: Person, X: number, Y: number, h: number): Partial<Who> | null => {
    const L = litIn(ID); if (!L || run.busy || p.role !== 'broker') return null;
    const dx = L.x - X, d = Math.hypot(dx, L.y - (Y - h * 0.55)) / (150 / L.z), k = L.a * Math.max(0, 1 - d / 1.8); if (k <= 0) return null;
    return { look: Math.sign(dx) * Math.min(1, k * 1.6), rim: Math.max(0, (k - 0.55) * 2.2) };
  };
  const ringOf = (A: Record<string, unknown> | undefined) => { const geo = A?.ring as RingGeo | undefined; if (!A || !geo) return null; let r = rings.get(A);
    if (!r) { const drawers: Record<number, Drawer> = { [HERO]: broker };
      r = createRing(geo, { brokers: (A.brokers as number) ?? 24, drawers, attend, spread: (it) => figs?.separate(it.filter((a) => posed(a.p)).map((a) => ({ id: a.p.id, x: a.X, z: a.p.z, r: (half + 0.03) * a.h })), 0, 0.35) ?? new Map() });
      for (let i = 0; i < TABLEAU * 30; i++) r.step(1 / 30); rings.set(A, r); if (PIPE) pipe(r, drawers); } return r; };
  // The figure pipeline's test (CAST.md; ?cast=placeholder): everyone standing in the ring drawn from one placeholder type's pose
  // images (lib/figures), recoloured from his own dress, kept apart at his depth. Loaded only with the flag.
  let figs: typeof import('./figures') | null = null, half = 0.12; // (half: half the widest pose's body, as a share of the figure's height)
  const posed = (p: Person) => p.role !== 'clerk';
  function pipe(r: Ring, drawers: Record<number, Drawer>) {
    void import('./figures').then(async (F) => { const L = await F.loadType('placeholder'); if (!L) return; figs = F;
      half = Math.max(...Object.values(L.m.poses).map((a) => (a.body[1] - a.body[0]) / 2)) / L.m.ref; const last = new Map<number, number>();
      for (const p of r.people) { if (!posed(p)) continue;
        drawers[p.id] = (x, X, Y, h, w, at) => {
          const t = performance.now() / 1000, dt = reduced() ? 0 : Math.min(0.1, t - (last.get(p.id) ?? t)); last.set(p.id, t);
          const pose = w.pose === 'walk' ? ((w.phase ?? 0) % 1 < 0.5 ? 'walk-a' : 'walk-b') : (w.raise ?? 0) > 0.3 ? 'signal' : 'stand';
          const f = F.drawFigure(x, { id: `ring.${p.id}`, type: 'placeholder', pose, X, Y, h, face: w.face, t, dt, talk: Math.min(1, (w.mouth ?? 0) * 1.5), cue: Math.max(p.cue, w.rim ?? 0),
            look: { cloth: w.cloth, cloth2: w.dhoti ?? w.cloth2 } });
          if (!f) return person(x, X, Y, h, w);
          const log = (globalThis as { __figLog?: Map<string, Record<string, unknown>> }).__figLog; if (log && at) log.set(`ring.${p.id}`, { ...log.get(`ring.${p.id}`), depth: at.depth, wx: at.wx, wz: at.wz, hs: p.hs });
          return { near: f.near, far: f.far, papers: [] };
        };
      }
    });
  }
  // (the ring counts as drawn for a while after its last frame: a slow device's frames come far apart, and the crowd must not flap
  // between the live ring and the painted one, which rebuilds the brokers' buttons)
  // (never on the Still tier: there the order plays as still frames, whatever was last drawn)
  const drawing = () => document.documentElement.dataset.tier !== 'lite' && performance.now() - painted < 1500;

  const fields: Field[] = [
    { name: 'scrip', label: copy.slip.scrip, kind: 'select', options: SCRIPS.map((s, i) => [String(i), s.name]), value: '0' },
    { name: 'side', label: copy.slip.side, kind: 'radio', options: [['buy', copy.slip.buy], ['sell', copy.slip.sell]], value: 'buy' },
    { name: 'qty', label: copy.slip.qty, kind: 'radio', options: QTY.map((n) => [String(n), n.toLocaleString('en-IN')]), value: '100' },
  ];

  /** Where the brokers stand now: live from the crowd as drawn, or as painted (the Still tier, and before the crowd is first drawn). */
  function actors() {
    const s = stage(); if (!s?.map || s.map.w <= 1) return [];
    const r = rings.get(s.vr?.anchors); if (r && r === ring && drawing()) return r.people.filter((p) => p.role === 'broker' && p.sh).map((p) => ({ id: p.id, x: p.sx!, y: p.sy!, h: p.sh!, walking: p.walking }));
    return ((s.vr?.anchors.cast as number[][] | undefined) ?? []).map(([id, x, y, h]) => { const [X, Y] = s.map.p([x, y]); return { id, x: X, y: Y, h: h * s.map.k }; });
  }
  /** The slip open on him: he stops where he is and takes it, pad in hand. */
  function hold(id: number | null) {
    const r = ring ?? ringOf(stage()?.vr?.anchors); if (r && holdId >= 0 && !run.busy) r.people[holdId].act = null;
    holdId = id ?? -1; if (r && holdId >= 0) r.people[holdId].act = { face: r.people[holdId].face, pad: C.paper };
  }

  function scene(bid: number, o: Order): Scene {
    const r = ring ?? ringOf(stage()?.vr?.anchors), geo = stage()?.vr?.anchors.ring as RingGeo | undefined;
    const b: Person | null = r?.people[bid] ?? null, j = r && b ? r.people.find((p) => p.role === 'jobber' && p.jobber === Math.max(0, b.jobber)) ?? null : null, clerk = r?.people.find((p) => p.role === 'clerk') ?? null;
    const row = Math.max(0, Math.min(SCRIPS.length - 1, +o.scrip || 0)), side: 1 | -1 = o.side === 'sell' ? -1 : 1, qty = +o.qty || 100, q = Math.max(1, QTY.indexOf(qty) + 1), L = row * 4 + 1, CH = L + 1;
    const vars = { scrip: SCRIPS[row].name, side: side > 0 ? copy.slip.buy.toLowerCase() : copy.slip.sell.toLowerCase(), qty: qty.toLocaleString('en-IN') };
    const me = (last = { b: bid, row, side, q, from: null as number | null, price: null as number | null, key: null as string | null });
    // he steps up to his jobber (to within arm's reach), then back to his place after
    const x0 = b?.x ?? 0, z0 = b?.z ?? 0, dx = x0 - (j?.x ?? x0), dz = z0 - (j?.z ?? z0), d = Math.hypot(dx, dz), reach = 0.62;
    const x1 = j && d > reach + 0.08 ? j.x + (dx / d) * reach : x0, z1 = j && d > reach + 0.08 ? j.z + (dz / d) * reach : z0, walk = Math.hypot(x1 - x0, z1 - z0);
    const f = j ? Math.sign(j.x - x1) || 1 : 1, palm = side > 0 ? 'in' : 'out', F = q;
    const ha = { face: f, pose: 'stand', gait: 0, phase: 0 } as NonNullable<Person['act']>, ja = { face: -f } as typeof ha, ca = {} as typeof ha;
    if (b && j) { b.act = ha; j.act = ja; }
    const mid = geo ? (geo.x0 + geo.x1) / 2 : 0;
    const pc = copy.panel, skin = b?.dress.skin;
    return {
      vars,
      // prototype-feel: the close-up of his hand as he signals (the beat below, 1.4-2.2 s)
      panel: pc ? { at: 1.55, until: 2.25, draw: (x, w, h, t) => handPanel(x, w, h, { fingers: F, palm, skin, t }),
        label: fill(pc.text, { ...vars, palm: palm === 'in' ? pc.in : pc.out, fingers: pc.fingers[F - 1] ?? String(F) }) } : undefined,
      beats: [
        // he reads the slip, pad in hand
        [0, 0.6, () => Object.assign(ha, { pad: C.paper, scribble: 0, raise: 0, lean: 0.05 })],
        [0.6, 1.4, (e) => { if (!b || walk < 0.02) return; b.x = x0 + (x1 - x0) * e; b.z = z0 + (z1 - z0) * e; Object.assign(ha, { pose: e < 1 ? 'walk' : 'stand', gait: e < 1 ? 1 : 0, phase: (e * walk) / (STRIDE * (geo?.hm ?? 2.3)), pad: undefined }); }],
        // the order in his hand: palm in to buy, out to sell; fingers for the quantity; calling it out
        [1.4, 2.2, (e) => Object.assign(ha, { pad: undefined, raise: e, palm, fingers: F, mouth: 0.8 * e, lean: 0.15 })],
        // the jobber takes it: his hand up, the other way round, the same fingers
        [2.0, 2.6, (e) => Object.assign(ja, { raise: 0.9 * e, palm: side > 0 ? 'out' : 'in', fingers: F, mouth: 0.6 * e, lean: 0.1 * e })],
        [2.6, 2.9, (e) => { Object.assign(ha, { raise: 1 - e, mouth: 0.8 * (1 - e) }); Object.assign(ja, { raise: 0.9 * (1 - e), mouth: 0.6 * (1 - e) }); }],
        // the bench clerk looks up from his book
        [2.8, 3.6, () => { if (clerk) { clerk.act = ca; Object.assign(ca, { face: Math.sign(mid - clerk.x) || -1, scribble: 0, lean: 0.05 }); } }],
        // they shake on it
        [2.9, 3.7, (e) => { ha.meet = e < 1 ? j?.id : undefined; ja.meet = e < 1 ? b?.id : undefined; }],
        // and both write it down; the clerk enters it in his red book
        [3.7, 4.6, (e) => { Object.assign(ha, { pad: C.paper, scribble: e < 1 ? 1 : 0 }); Object.assign(ja, { pad: C.paper, scribble: e < 1 ? 1 : 0 }); }],
        [3.7, 5.0, (e) => Object.assign(ca, { scribble: e < 1 ? 1 : 0, lean: 0.25 * (1 - e) })],
      ],
      // the camera goes to him, then to the scrip's row as the deal is struck; the deal trades away from the price chalked up, so it shows
      cues: [[0, () => { board.aim(L); if (b && geo) { const [X, Y] = project(geo.cam, x0, geo.hm * 0.6, z0); engine.push(ID, [X, Y], 0.1); } }],
        [3.3, () => { const up = drawing() ? board.tiles[L].shown : sim.view().tiles[L].text;
          me.from = up ? +up.replace(/,/g, '') : sim.truth()[row]; me.price = sim.deal(row, side, q, up ? +up.replace(/,/g, '') : undefined); board.rush(L, CH);
          const t = (stage()?.vr?.anchors.tiles as number[][][] | undefined)?.[row * 6 + 3]; if (t) engine.push(ID, t[0], 0.1); }]],
      len: 5.2, max: 24, // (time for a slow device's clerk to reach the row; past it the caption says he has not yet)
      // the ending, named only once the board shows it (the board as drawn; on the Still tier, what the sim sends the terminal)
      caption: () => {
        if (me.price === null) return null;
        const v = sim.view(), live = drawing(), get = (i: number) => (live ? { s: board.tiles[i].shown, g: board.tiles[i].guessed, job: !!board.tiles[i].job } : { s: v.tiles[i].text, g: v.tiles[i].guessed, job: false });
        // (blank or guessed only when that is what the terminal holds too: not the moment between the clerk's duster and his chalk)
        const a = get(L), c = get(CH), t = v.tiles[L]; if (a.job || c.job) return null;
        const key = a.s === fmt(me.price) && !a.g ? (c.s === signed(me.price - SCRIPS[row].prev) ? (row ? (v.feed === 'live' ? 'sheet' : 'sheet-cut') : 'feed') : null)
          : a.g && t.guessed ? 'guess' : a.s === null && c.s === null && t.text === null ? (row ? 'refused' : 'blank') : null;
        return (me.key = key);
      },
      fallback: () => (me.key = row === 0 && sim.view().feed === 'cut' ? 'stale' : 'late'),
      reset: () => {
        if (b) { b.act = null; if (Math.hypot(b.x - b.tx, b.z - b.tz) > 0.02) b.walking = true; b.leaveAt = (r?.t ?? 0) + 6; }
        if (j) j.act = null; if (clerk) clerk.act = null; board.aim(-1); holdId = -1;
      },
    };
  }

  // the still frames (reduced motion, the Still tier): the order signalled, the deal shaken on and entered, the scrip's row on the board
  function frame(x: CanvasRenderingContext2D, i: number, w: number, hgt: number) {
    const H = hgt * 0.62, Y = hgt * 0.9, r = ring ?? ringOf(stage()?.vr?.anchors), o = last, b = o && r ? r.people[o.b] : null, j = b && r ? r.people.find((p) => p.role === 'jobber' && p.jobber === Math.max(0, b.jobber)) : null;
    x.fillStyle = '#B9C7AE'; x.fillRect(0, 0, w, hgt); x.fillStyle = '#9DAE98'; x.fillRect(0, Y, w, hgt - Y);
    const da: Who = { ...(b?.dress ?? { kind: 'shirt', cloth: C.paper, cloth2: '#3B4A44', hat: 'gandhi', skin: '#7A5236' }), face: 1, t: 0 },
      db: Who = { ...(j?.dress ?? { kind: 'jacket', cloth: '#2A2F2C', cloth2: '#1E2524', hat: 'parsi', skin: '#8A5E3C', badge: '#A9853F' }), face: -1, t: 0 };
    const F = o?.q ?? 2, palm = (o?.side ?? 1) > 0 ? 'in' : 'out';
    if (i < 2) {
      const L = w * (i ? 0.33 : 0.38), R = w * (i ? 0.57 : 0.62);
      if (i === 0) { person(x, L, Y, H, { ...da, raise: 1, palm, fingers: F, mouth: 0.8, lean: 0.2 }); person(x, R, Y, H, { ...db, raise: 0.9, palm: palm === 'in' ? 'out' : 'in', fingers: F, mouth: 0.5 }); }
      else { const g: [number, number] = [(L + R) / 2, Y - H * 0.55]; person(x, L, Y, H, { ...da, grip: g, lean: 0.15 }); person(x, R, Y, H, { ...db, grip: g, lean: 0.1 });
        // the bench clerk, seated, entering it in his red book
        person(x, w * 0.86, Y, H * 0.78, { kind: 'shirt', pose: 'sit', face: -1, cloth: C.paper, cloth2: '#2E3B37', skin: '#8A5E3C', badge: '#A9853F', pad: C.ox, scribble: 1, lean: 0.2, t: 0.5 }); }
      return;
    }
    // the board: the scrip's row as the terminal has it
    const row = o?.row ?? 0, v = sim.view(), last2 = v.tiles[row * 4 + 1], ch = v.tiles[row * 4 + 2], font = getComputedStyle(document.documentElement).getPropertyValue('--f-body').trim() || 'sans-serif';
    x.fillStyle = '#1F3A30'; x.fillRect(w * 0.08, hgt * 0.12, w * 0.84, hgt * 0.5); x.fillStyle = '#A9853F'; x.fillRect(w * 0.08, hgt * 0.6, w * 0.84, 3);
    x.font = `600 14px ${font}`; x.textBaseline = 'middle'; x.fillStyle = '#E3EADC'; x.fillText(SCRIPS[row].name, w * 0.12, hgt * 0.37);
    x.textAlign = 'right'; x.fillText(last2.text ?? '', w * 0.7, hgt * 0.37);
    x.fillStyle = ch.up === undefined ? '#E3EADC' : ch.up ? '#6FC58C' : '#E27A78'; x.fillText(ch.text ?? '', w * 0.89, hgt * 0.37); x.textAlign = 'left';
    if (last2.guessed) { x.fillStyle = C.ox; x.fillRect(w * 0.42, hgt * 0.46, w * 0.3, 14); x.fillStyle = C.paper; x.font = `600 11px ${font}`; x.fillText('GUESSED', w * 0.45, hgt * 0.46 + 7); }
    person(x, w * 0.2, Y, H * 0.8, { kind: 'shirt', face: 1, cloth: C.paper, cloth2: '#1F4B55', skin: '#7A5236', badge: '#A9853F', grip: [w * 0.45, hgt * 0.4], t: 0 });
  }
  /** A walking broker under the pointer or focus stops where he is until they leave (the ring leaves a man with an act alone). */
  let stopId = -1, stopAt = 0;
  function pause(id: number | null) {
    const r = ring ?? ringOf(stage()?.vr?.anchors); if (!r) return;
    if (stopId >= 0 && stopId !== holdId && !run.busy && r.people[stopId]) r.people[stopId].act = null; stopId = -1;
    const p = id === null ? null : r.people[id]; if (!p || !p.walking || p.act || run.busy) return;
    stopId = p.id; stopAt = performance.now() / 1000; p.act = { face: p.face, ...idle(0) };
  }
  /**
   * prototype-feel, the room living on its own: slips on the floor stirring in the fans' draught (one lifts, turns and settles now and
   * then), and the tea boy crossing along the back wall every half minute with his wire carrier of glasses (behind the crowd).
   */
  const slips = Array.from({ length: 7 }, (_, i) => ({ u: 0.08 + ((i * 0.37) % 1) * 0.84, v: ((i * 0.61) % 1), ph: i * 2.3, rot: i * 0.9 }));
  function life(x: CanvasRenderingContext2D, geo: RingGeo, P: P, k: number, now: number) {
    const far = project(geo.cam, 0, 0, geo.z0)[2] > project(geo.cam, 0, 0, geo.z1)[2] ? geo.z0 : geo.z1, near = far === geo.z0 ? geo.z1 : geo.z0;
    for (const s of slips) {
      const X = geo.x0 + (geo.x1 - geo.x0) * s.u, Z = near + (far - near) * s.v, [px, py] = P(project(geo.cam, X, 0, Z)), sc = (P(project(geo.cam, X, geo.hm, Z))[1] - py) * -0.05 * k;
      const c = ((now * 0.07 + s.ph / 6.3) % 1), lift = c < 0.12 ? Math.sin((c / 0.12) * Math.PI) : 0, turn = s.rot + (c < 0.12 ? (c / 0.12) * 1.6 : 1.6);
      x.save(); x.translate(px + lift * sc * 1.2, py - lift * sc * 1.6); x.rotate(turn); x.scale(1, 0.45 + 0.4 * lift);
      x.fillStyle = '#E4E8DA'; x.fillRect(-sc, -sc * 0.7, sc * 2, sc * 1.4); x.strokeStyle = 'rgba(22,32,28,.5)'; x.lineWidth = Math.max(0.6, sc * 0.08); x.strokeRect(-sc, -sc * 0.7, sc * 2, sc * 1.4); x.restore();
    }
    const T = 32, c = (now % T) / 13; if (c >= 1) return; // (13 s across, then the wall is empty for the rest of the half minute)
    const Z = far + (far - near) * 0.12, X = geo.x0 - 0.6 + (geo.x1 - geo.x0 + 1.2) * c, [fx, fy] = P(project(geo.cam, X, 0, Z)), h = (fy - P(project(geo.cam, X, geo.hm, Z))[1]) * 0.72;
    const d = person(x, fx, fy, h, { kind: 'shirt', cloth: '#D9DFCF', cloth2: '#5B6B5F', skin: '#6E4A30', child: true, pose: 'walk', gait: 1, phase: (X * 1.6) % 1, face: 1, t: now, seed: 41 });
    // his carrier: a wire frame, six glasses of tea
    const [hx, hy] = d.near, w = h * 0.16; x.strokeStyle = '#2B2F2A'; x.lineWidth = Math.max(1, h * 0.012); x.strokeRect(hx - w / 2, hy, w, w * 0.45); x.beginPath(); x.moveTo(hx, hy); x.lineTo(hx, hy - w * 0.25); x.stroke();
    for (let i = 0; i < 3; i++) { x.fillStyle = '#B5793A'; x.fillRect(hx - w / 2 + w * (0.08 + i * 0.31), hy + w * 0.06, w * 0.24, w * 0.34); }
  }
  const cast: Cast = { actors, lamp: (id) => { lampId = id ?? -1; }, hold, pause, fields, scene, frames: 3, frame, feel: true,
    // J01 / J03: the room's first action is the illustrated key broker at the rail, front centre (or, walked off, the cast's own pick)
    lead: (A) => (A.some((a) => a.id === HERO && !a.walking) ? HERO : null) };

  return {
    run, cast, get last() { return last; },
    /** Daylight first: the beams from the windows, the dust turning in them (before the painting's own people). */
    back(sx: CanvasRenderingContext2D, A: Record<string, unknown>, P: P, k: number, still: boolean, now: number, clockT: number) {
      let bm = beams.get(A); if (!bm) beams.set(A, (bm = ((A.shafts as { q: Pt[]; l: number[] }[] | undefined) ?? []).map((o) => beam(o))));
      bm.forEach((o, i) => drawBeam(sx, o, P, k, 1 + (still ? 0 : 0.2 * Math.sin(now * 0.21 + i * 1.7)), clockT + i * 7));
      const geo = A.ring as RingGeo | undefined; if (geo && !still) life(sx, geo, P, k, now);
    },
    /** The ring: the crowd and its low rail, stepped unless still (reduced motion: one tableau); a scene playing moves on with it. */
    front(sx: CanvasRenderingContext2D, A: Record<string, unknown>, P: P, k: number, dt: number, still: boolean, clockT: number) {
      const r = ringOf(A); if (!r) return;
      ring = r; painted = performance.now();
      if (!still) r.step(dt);
      run.tick(dt);
      // (a broker the visitor's pointer or focus stopped on his way: he waits where he is, a glance up, a hitch of his bag)
      if (stopId >= 0 && r.people[stopId]?.act && stopId !== holdId && !run.busy) Object.assign(r.people[stopId].act!, idle(performance.now() / 1000 - stopAt));
      for (const p of r.people) { p.cue = p.role === 'broker' && (p.id === lampId || p.id === holdId) ? 1 : 0; p.beck = p.role === 'broker' && !p.act ? beckon(cast.beck, p.id, p.face) : null; }
      r.draw(sx, P, k, clockT);
      (window as unknown as { __ring?: Ring }).__ring = r;
      // (the pipeline's test: where the floor is, stage px, at a point of the ring)
      if (PIPE) { const geo = A.ring as RingGeo; (window as unknown as { __ringFloor?: (x: number, z: number) => [number, number] }).__ringFloor = (x, z) => { const w = project(geo.cam, x, 0, z); return P([w[0], w[1]]); }; }
    },
    UI: () => <CastUI id={ID} copy={copy} cast={cast} run={run} live={() => !reduced() && drawing()} />,
  };
}
export type CastBT = ReturnType<typeof createCast>;
