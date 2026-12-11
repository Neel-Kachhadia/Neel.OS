'use client';
/**
 * Case 5's cast (lib/cast): the trading ring's crowd and the daylight beams, and the one broker a visitor can call on. Pressed, he
 * signals a bid to the middle jobber with his hand (palm in to buy, out to sell; two fingers), the jobber answers, they shake on it
 * and both write it down; meanwhile the board clerk makes for TISCO's row. The deal is a trade at an invented price (sim `deal`):
 * with the feed live it comes off the ticker at once and the clerk wipes and chalks TISCO's LAST and CHANGE by hand; with the feed
 * cut the deal still happens and the board stays blank (or shows a guess stamped GUESSED, if guessing is on): the terminal never
 * sees a price it was not sent. Loaded with lib/cast as the room approaches, never on first load.
 */
import { createRing, drawRail, beam, drawBeam, type Ring, type RingGeo, type Beam } from './ring';
import { person, C, type Pt, type Who } from './sprites';
import { CastUI, player, cued, type Cast, type CastCopy, type Scene } from './cast';
import type { createSim, createBoard } from './bharatterminal-sim';
import { engine } from './engine';

type Sim = ReturnType<typeof createSim>; type Board = ReturnType<typeof createBoard>;
type P = (p: number[]) => [number, number];
const ID = 'bharatterminal', TABLEAU = 12, LAST = 1, CHANGE = 2; // the ring's still moment (s); TISCO's LAST and CHANGE tiles on the board

export function createCast({ sim, board, copy }: { sim: Sim; board: Board; copy: CastCopy }) {
  const rings = new Map<unknown, Ring>(), beams = new Map<unknown, Beam[]>(), run = player();
  let ring: Ring | null = null, painted = 0, plays = 0;
  const reduced = () => document.documentElement.classList.contains('rm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = () => ring!.people.find((p) => p.role === 'broker' && p.leaveAt === Infinity)!, dealer = () => ring!.people.find((p) => p.role === 'jobber' && p.jobber === 1)!;

  function scene(): Scene {
    // (the Still tier never draws the ring: then only the cues and the still frames play)
    const h = ring ? hero() : null, j = ring ? dealer() : null, f = h && j ? Math.sign(j.x - h.x) || 1 : 1, dir: 1 | -1 = plays++ % 2 ? -1 : 1, palm = dir > 0 ? 'in' : 'out';
    const ha = { face: f, cue: 1 } as NonNullable<Ring['people'][number]['act']>, ja = { face: -f } as typeof ha; if (h && j) { h.act = ha; j.act = ja; }
    return {
      beats: [
        [0, 0.4, (e) => { ha.lean = 0.12 + 0.12 * e; }],
        // his bid: the arm up, palm in to buy (out to sell), two fingers, calling it out
        [0.3, 1.2, (e) => Object.assign(ha, { raise: e, palm, fingers: 2, mouth: 0.8 * e })],
        // the jobber takes it: his hand up, the other way round
        [1.0, 1.6, (e) => Object.assign(ja, { raise: 0.9 * e, palm: dir > 0 ? 'out' : 'in', fingers: 2, mouth: 0.6 * e, lean: 0.1 * e })],
        [1.6, 1.9, (e) => { Object.assign(ha, { raise: 1 - e, mouth: 0.8 * (1 - e) }); Object.assign(ja, { raise: 0.9 * (1 - e), mouth: 0.6 * (1 - e) }); }],
        // they shake on it
        [1.9, 2.8, (e) => { ha.meet = e < 1 ? j?.id : undefined; ja.meet = e < 1 ? h?.id : undefined; }],
        // and both write it down
        [2.8, 4.0, (e) => { Object.assign(ha, { pad: C.paper, scribble: e < 1 ? 1 : 0 }); Object.assign(ja, { pad: C.paper, scribble: e < 1 ? 1 : 0 }); }],
      ],
      // the camera goes to him, then to the board as the deal is struck; the deal trades away from the price chalked up, so it shows
      cues: [[0, () => { board.aim(LAST); engine.push(ID, 'cast', 0.1); }], [2.3, () => { const up = board.tiles[LAST].shown;
        sim.deal(dir, 2, up ? +up.replace(/,/g, '') : undefined); board.rush(LAST, CHANGE); const q = (engine.stages.find((x) => x.scene === ID)?.vr?.anchors.tiles as number[][][] | undefined)?.[3]; if (q) engine.push(ID, q[0], 0.1); }]],
      len: 4.2, max: 7.5, done: () => board.settled,
      reset: () => { if (h && j) { h.act = null; j.act = null; } board.aim(-1); },
    };
  }
  // the ending in the project's terms: the board moved with the feed; or the feed was cut and the board stayed blank (or guessed)
  const caption = () => { const v = sim.view(), t = v.tiles[LAST]; return v.feed === 'live' ? 'live' : t.text === null ? 'blank' : t.guessed ? 'guess' : 'stale'; };

  // the still frames (reduced motion, the Still tier): the bid, the handshake, the board
  function frame(x: CanvasRenderingContext2D, i: number, w: number, hgt: number) {
    const H = hgt * 0.62, Y = hgt * 0.9, a = ring ? hero() : null, b = ring ? dealer() : null;
    x.fillStyle = '#B9C7AE'; x.fillRect(0, 0, w, hgt); x.fillStyle = '#9DAE98'; x.fillRect(0, Y, w, hgt - Y);
    // with no live ring (the Still tier) they are dressed as painted: his brown coat, the dealer's black one and Parsi cap
    const da: Who = { ...(a?.dress ?? { kind: 'jacket', cloth: '#2A2F2C', cloth2: '#5A3424', hat: 'gandhi', skin: '#7A5236', pad: C.paper }), face: 1, t: 0 },
      db: Who = { ...(b?.dress ?? { kind: 'jacket', cloth: '#2A2F2C', cloth2: '#1E2524', hat: 'parsi', skin: '#8A5E3C', badge: '#A9853F', pad: C.paper }), face: -1, t: 0 };
    if (i < 2) {
      const L = w * 0.38, R = w * 0.62;
      if (i === 0) { person(x, L, Y, H, { ...da, raise: 1, palm: 'in', fingers: 2, mouth: 0.8, lean: 0.2 }); person(x, R, Y, H, { ...db, raise: 0.9, palm: 'out', fingers: 2, mouth: 0.5 }); }
      else { const g: [number, number] = [w / 2, Y - H * 0.55]; person(x, L, Y, H, { ...da, grip: g, lean: 0.15 }); person(x, R, Y, H, { ...db, grip: g, lean: 0.1 }); }
      return;
    }
    // the board: TISCO's row as the clerk leaves it
    const v = sim.view(), last = v.tiles[LAST], ch = v.tiles[CHANGE], font = getComputedStyle(document.documentElement).getPropertyValue('--f-body').trim() || 'sans-serif';
    x.fillStyle = '#1F3A30'; x.fillRect(w * 0.08, hgt * 0.12, w * 0.84, hgt * 0.5); x.fillStyle = '#A9853F'; x.fillRect(w * 0.08, hgt * 0.6, w * 0.84, 3);
    x.font = `600 15px ${font}`; x.textBaseline = 'middle'; x.fillStyle = '#E3EADC'; x.fillText('TISCO', w * 0.13, hgt * 0.37);
    x.textAlign = 'right'; x.fillText(last.text ?? '', w * 0.66, hgt * 0.37);
    x.fillStyle = ch.up === undefined ? '#E3EADC' : ch.up ? '#6FC58C' : '#E27A78'; x.fillText(ch.text ?? '', w * 0.88, hgt * 0.37); x.textAlign = 'left';
    if (last.guessed) { x.fillStyle = C.ox; x.fillRect(w * 0.42, hgt * 0.46, w * 0.3, 14); x.fillStyle = C.paper; x.font = `600 11px ${font}`; x.fillText('GUESSED', w * 0.45, hgt * 0.46 + 7); }
    person(x, w * 0.2, Y, H * 0.8, { kind: 'shirt', face: 1, cloth: C.paper, cloth2: '#1F4B55', skin: '#7A5236', badge: '#A9853F', grip: [w * 0.4, hgt * 0.4], t: 0 });
  }
  const cast: Cast = { scene, frames: 3, frame, caption };

  return {
    run, cast,
    /** Daylight first: the beams from the windows, the dust turning in them (before the painting's own people). */
    back(sx: CanvasRenderingContext2D, A: Record<string, unknown>, P: P, k: number, still: boolean, now: number, clockT: number) {
      let bm = beams.get(A); if (!bm) beams.set(A, (bm = ((A.shafts as { q: Pt[]; l: number[] }[] | undefined) ?? []).map((o) => beam(o))));
      bm.forEach((o, i) => drawBeam(sx, o, P, k, 1 + (still ? 0 : 0.2 * Math.sin(now * 0.21 + i * 1.7)), clockT + i * 7));
    },
    /** The ring: the rails and the crowd, stepped unless still (reduced motion: one tableau); a scene playing moves on with it. */
    front(sx: CanvasRenderingContext2D, A: Record<string, unknown>, P: P, k: number, dt: number, still: boolean, clockT: number) {
      const geo = A.ring as RingGeo | undefined; if (!geo) return;
      let r = rings.get(A); if (!r) { r = createRing(geo, { brokers: (A.brokers as number) ?? 24, hero: true }); for (let i = 0; i < TABLEAU * 30; i++) r.step(1 / 30); rings.set(A, r); }
      ring = r; painted = performance.now();
      if (!still) r.step(dt);
      run.tick(dt);
      const h = hero(); if (!run.busy) h.act = cued() ? { cue: 1, face: h.face } : null;
      drawRail(sx, geo, P, k, 'far'); r.draw(sx, P, k, clockT); drawRail(sx, geo, P, k, 'near');
      (window as unknown as { __ring?: Ring }).__ring = r;
    },
    UI: () => <CastUI id="bharatterminal" copy={copy} cast={cast} run={run} live={() => !reduced() && performance.now() - painted < 300} />,
  };
}
export type CastBT = ReturnType<typeof createCast>;
