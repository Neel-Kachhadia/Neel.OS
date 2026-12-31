'use client';
import { useEffect, useRef, useState } from 'react';
import { engine, type Manifest, type Mapper } from '@/lib/engine';
import { close, count, beds, fewest, GUESTS, inspect, nextRoom, opening, type Lodge, type Verdict } from '@/lib/fleetright-lodge';
import { floorOf, ROOMS, WINGS, PER_WING } from '@/lib/fleetright-sim';
import type { fleetright as Content } from '@/content/fleetright';
import { C, figure, crowd, birds, hash, SKIN, type Pt, type Anchor, type Figs } from '@/lib/sprites';
import { actor, cut, dark, ease, land, letter, mix, part, type Dress, type Pose, type XY } from '@/lib/actor';
import { Board } from './Board';
import { beat, Room, useBeats } from './Room';

const LIT = '#CDAE62', DRILL: Dress = { skin: SKIN[1], coat: '#D8CBA0', legs: '#D8CBA0', shoe: '#13231C', hat: 'peaked', hatCol: '#1F4B55', belt: '#5A2A1C', tash: true, buttons: '#A9853F', hem: 0.43, girth: 1, epaulette: '#1F4B55', stand: '#1F4B55' } /* (standing collar, belt, brass, cap badge as on a hotel's porters: SOURCES.md 8) */;
// where the event stands in each picture (image px): the inspector's feet and height, his switch post, the verdict's board
const AT = { desktop: { man: [1306, 846, 404], post: [1226, 846], ps: 1, sign: [622, 650, 548, 128] }, phone: { man: [350, 607, 150], post: [309, 607], ps: 0.36, sign: [16, 474, 250, 60] } };
const STAND: Pose = { near: [0.2, 0.62], far: [0.2, 0.66], gripF: 1, gripN: 1, footN: [-0.06, 0], footF: [0.09, 0] };
const THROW: Pose = { ...STAND, lean: 0.17, hip: [-0.012, 0.487], footF: [0.125, 0], footN: [-0.085, 0], head: 0.06, far: [0.1, 0.5] }, WRITE: Pose = { ...STAND, lean: 0.06, head: 0.2, near: [0.18, 0.68], far: [0.17, 0.63] };

export function FleetRightRoom({ m, c }: { m: Manifest; c: typeof Content }) {
  const [lodge, setLodge] = useState<Lodge>(opening), [verdict, setVerdict] = useState<Verdict | null>(null), at = useBeats(), live = useRef({ lodge, was: lodge, verdict });
  const set = (l: Lodge, v: Verdict | null, k: string) => { live.current = { lodge: l, was: k === 'inspect' ? l : live.current.lodge, verdict: v }; beat(at, k); if (k !== 'inspect') delete at.inspect; setLodge(l); setVerdict(v); engine.poke('fleetright'); };
  useEffect(() => {
    engine.look('fleetright', [0, 272, 390, 336]);
    engine.setPainter('fleetright', (x, map: Mapper, _dt, A, now) => {
      const { lodge: L, was, verdict: V } = live.current, k = map.k, P = (p: Pt) => map.p(p), port = map.w < map.h, G = port ? AT.phone : AT.desktop, aim = (n: string, p: XY) => engine.aims.set(`fleetright:${n}`, p);
      birds(x, now, map.w, map.h * 0.04, map.h * 0.2, k);
      crowd(x, A.people as Anchor[], P, k, now, undefined, A.figures as Figs);
      const rooms = (A.rooms as number[][]).map((r) => [0, 1, 2, 3].map((i) => P([r[i * 2], r[i * 2 + 1]])) as XY[]), T = at.inspect, thrown = part(now, T, 220, 480), again = part(now, T, 900, 1600), out = V ? V.floor : -1;
      // the lit windows and who sleeps in them: under the plan; then, once the floor has gone dark, as the inspector works it out again
      const before = beds(L.lit), after = V ? beds(L.lit, out) : before; let filled = 0; const total = after.reduce((a, b) => a + b, 0);
      for (let i = 0; i < ROOMS; i++) {
        const q = rooms[i], gone = was.lit[i] && !L.lit[i] ? part(now, L.plan === 'yours' ? at.close : at.find, 220 + (L.plan === 'fewest' ? (i % 7) * 60 : 0), 330 + (L.plan === 'fewest' ? (i % 7) * 60 : 0)) : 1, dead = i >= 0 && floorOf(i) === out && thrown > (i % 6) / 6;
        const on = L.lit[i] ? !dead : gone < 1; if (!on) continue;
        x.globalAlpha = L.lit[i] || hash(Math.floor(gone * 9), i) > gone ? 1 : 0.3; cut(x, q, LIT); x.globalAlpha = 1;
        const n = V && again > 0 ? Math.min(after[i], Math.max(before[i], Math.round(total * again) - filled)) : before[i]; filled += after[i];
        const h = (q[3][1] - q[0][1]) * 0.68, w = q[1][0] - q[0][0]; for (let b = 0; b < n; b++) figure(x, A.figures as Figs, undefined, q[3][0] + w * (0.24 + b * 0.26), q[3][1], h * (0.92 + hash(i * 3 + b) * 0.1), { kind: (['kurta', 'shirt', 'sari', 'jacket'] as const)[(i + b) % 4], pose: 'stand', face: b % 2 ? 1 : -1, t: now, seed: i * 3 + b, mono: C.ink });
      }
      // the dark floor: one band across both wings; its guests come out onto the stair between them with their cases
      if (V && thrown > 0) {
        const a = rooms[out * WINGS * PER_WING], b = rooms[(out + 1) * WINGS * PER_WING - 1], m0 = rooms[out * WINGS * PER_WING + PER_WING - 1], m1 = rooms[out * WINGS * PER_WING + PER_WING], g = 11 * k * (port ? 0.8 : 1), e = ease(thrown);
        x.globalAlpha = 0.72; cut(x, [[a[0][0] - g, a[0][1] - g], [a[0][0] - g + (b[1][0] + g * 2 - a[0][0]) * e, a[0][1] - g + (b[1][1] - a[0][1]) * e], [a[0][0] - g + (b[2][0] + g * 2 - a[0][0]) * e, a[3][1] + g + (b[2][1] - a[3][1]) * e], [a[3][0] - g, a[3][1] + g]], '#0F1D1C'); x.globalAlpha = 1;
        const moved = before.reduce((s, n, i) => s + (floorOf(i) === out ? n : 0), 0), left = Math.min(9, Math.round(moved + (V.homeless - moved) * again)), come = part(now, T, 480, 760), xm = (m0[1][0] + m1[0][0]) / 2, hw = Math.min((m1[0][0] - m0[1][0]) * 1.5, left * 17 * k * (port ? 0.6 : 1) + 12 * k), x0 = xm - hw, x1 = xm + hw, y = (m0[2][1] + m1[3][1]) / 2 + g * 0.6, h = (m0[2][1] - m0[1][1]) * 1.42;
        if (come > 0) for (let i = 0; i < left; i++) { const u = (i + 0.5) / Math.max(1, left), X = x0 + (x1 - x0) * u; x.globalAlpha = come; cut(x, [[X + h * 0.1, y - h * 0.2], [X + h * 0.32, y - h * 0.2], [X + h * 0.32, y], [X + h * 0.1, y]], i % 2 ? '#7B1F24' : '#A9853F'); actor(x, X, y, h, { skin: SKIN[i % 4], coat: ['#D5DFCE', '#CDAE62', '#7B1F24', '#8FA9A6'][i % 4], legs: '#13231C', hat: i % 3 ? undefined : 'cap', hatCol: '#D5DFCE' }, { near: [0.2, 0.36], gripN: 1, head: V.homeless && again >= 1 ? 0.14 : 0 }, { face: i % 2 ? -1 : 1, t: now + i, shadow: false }); x.globalAlpha = 1; }
      }
      // the inspector and his switch: a post with four floor handles; he throws the one whose loss hurts most
      const s = G.ps * k, [px, py] = P(G.post), f = out < 0 ? 1 : out, hy = (i: number) => py - (300 - i * 0) * s + (3 - i) * 44 * s, swing = V ? land(thrown) : 0;
      cut(x, [[px - 7 * s, py], [px + 7 * s, py], [px + 6 * s, py - 160 * s], [px - 6 * s, py - 160 * s]], '#3A2A1F'); cut(x, [[px - 26 * s, py], [px + 26 * s, py - 1 * s], [px + 22 * s, py - 13 * s], [px - 22 * s, py - 12 * s]], '#3A2A1F');
      cut(x, [[px - 45 * s, py - 334 * s], [px + 44 * s, py - 336 * s], [px + 46 * s, py - 140 * s], [px - 46 * s, py - 139 * s]], '#A9853F'); cut(x, [[px - 41 * s, py - 330 * s], [px + 40 * s, py - 331 * s], [px + 42 * s, py - 144 * s], [px - 42 * s, py - 143 * s]], '#13231C');
      let grip: XY = [px, py];
      for (let i = 3; i >= 0; i--) { const y = hy(i) - 4 * s, a = i === f ? -0.95 + swing * 1.9 : -0.95, X0 = px - 2 * s, X1 = X0 + Math.cos(a) * 32 * s, Y1 = y + Math.sin(a) * 26 * s; if (!port) letter(x, String(i + 1), px - 28 * s, y, 22 * s, '#D5DFCE');
        cut(x, [[X0 - 9 * s, y - 8 * s], [X0 + 5 * s, y - 8 * s], [X0 + 5 * s, y + 8 * s], [X0 - 9 * s, y + 8 * s]], '#A9853F'); const nx = -Math.sin(a) * 3.4 * s, ny = Math.cos(a) * 3.4 * s; cut(x, [[X0 + nx, y + ny], [X1 + nx, Y1 + ny], [X1 - nx, Y1 - ny], [X0 - nx, y - ny]], '#D9C48F'); cut(x, Array.from({ length: 10 }, (_, j): XY => [X1 + Math.cos(j / 10 * 6.283) * 7 * s, Y1 + Math.sin(j / 10 * 6.283) * 7 * s]), i === f ? '#7B1F24' : '#D5DFCE'); if (i === f) grip = [X1, Y1]; }
      { const [, sy, , sh] = G.sign, lane = port ? Math.max(grip[1], P([0, sy + sh + 8])[1]) : Math.min(grip[1], P([0, sy - 16])[1]); engine.aims.set('fleetright:handle', [grip[0], grip[1], lane]); } // (the line keeps clear of the verdict's board)
      const [mx, my] = P(G.man), H = G.man[2] * k, go = V ? ease(part(now, T, 60, 230)) * (1 - ease(part(now, T, 640, 900))) : 0, wr = V ? ease(part(now, T, 820, 960)) * (1 - ease(part(now, T, 1620, 1800))) : 0, pose = mix(mix(STAND, WRITE, V && T !== undefined && now - T > 1.6 ? 0 : Math.max(wr, 0.35)), THROW, go);
      actor(x, mx, my, H, DRILL, { ...pose, near: wr > 0.5 ? [0.185 + Math.sin(now * 22) * 0.012, 0.69 + Math.sin(now * 13) * 0.008] : pose.near }, { face: -1, t: now, near: go > 0.02 ? [mx + (grip[0] - mx) * go + (1 - go) * -0.2 * H, my - 0.62 * H + (grip[1] - my + 0.62 * H) * go] : undefined,
        behind: ({ far }) => { const w = H * 0.115, h = H * 0.15, [a, b] = [far[0] - w * 0.55, far[1] - h * 0.72]; cut(x, [[a, b], [a + w, b - h * 0.05], [a + w * 1.02, b + h], [a + w * 0.02, b + h * 1.04]], '#5A2A1C'); cut(x, [[a + w * 0.07, b + h * 0.07], [a + w * 0.93, b + h * 0.03], [a + w * 0.94, b + h * 0.94], [a + w * 0.08, b + h * 0.97]], '#E9ECE0');
          for (let i = 0; i < 4; i++) { if (V && again * 4 < i) break; cut(x, [[a + w * 0.18, b + h * (0.22 + i * 0.18)], [a + w * 0.8, b + h * (0.2 + i * 0.18)], [a + w * 0.8, b + h * (0.23 + i * 0.18)], [a + w * 0.18, b + h * (0.25 + i * 0.18)]], C.ink, false); } } });
      // the verdict: one big board swung down across the ground floor, its reason under the word
      if (V) { const d = part(now, T, 1600, 1950); if (d > 0) { const [sx, sy, sw, sh] = G.sign, [X, Y] = P([sx, sy]), W = sw * k, Hh = sh * k, y = Y - (1 - land(d)) * Hh * 1.3, col = V.ok ? '#175C39' : '#7B1F24'; x.save(); x.beginPath(); x.rect(X - 9 * k, Y - 8 * k, W + 18 * k, Hh + 20 * k); x.clip();
        cut(x, [[X - 3 * k, y - 2 * k], [X + W + 2 * k, y - 5 * k], [X + W + 4 * k, y + Hh], [X - 2 * k, y + Hh + 3 * k]], '#D5DFCE'); cut(x, [[X + 3 * k, y + 4 * k], [X + W - 4 * k, y + 1 * k], [X + W - 3 * k, y + Hh - 5 * k], [X + 3 * k, y + Hh - 3 * k]], col);
        const why = V.ok ? 'any one floor can close' : V.homeless ? `${V.homeless} ${V.homeless === 1 ? 'guest' : 'guests'} with no bed` : 'every room in one wing'; letter(x, V.ok ? 'PASSED' : 'REFUSED', X + W / 2, y + Hh * 0.4, Hh * (port ? 0.56 : 0.6), '#D5DFCE', W * 0.9); letter(x, why, X + W / 2, y + Hh * 0.81, Hh * (port ? 0.26 : 0.2), dark('#E2CD8E', 0), W * 0.9); x.restore(); } }
      const keys = A.keys as number[], [ka, kb] = [P([keys[0], keys[1]]), P([keys[4], keys[5]])]; aim('switchboard', [(ka[0] + kb[0]) / 2, (ka[1] + kb[1]) / 2]);
      const nx = nextRoom(L.lit); if (nx >= 0) { const q = rooms[nx]; aim('window', [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2]); }
    });
    engine.poke('fleetright'); // (its still picture, where nothing moves)
    return () => engine.setPainter('fleetright', null);
  }, [at]);

  const n = count(lodge.lit), people = (g: number) => `${g} ${g === 1 ? 'guest has' : 'guests have'} no bed`;
  const result = verdict ? (verdict.ok ? 'Passed. The inspector checked every rule again: every guest has a bed even if any one floor closes.' : verdict.homeless ? `Refused. If floor ${verdict.floor + 1} closes, ${people(verdict.homeless)}.` : 'Refused. Every room is in one wing, so losing that wing would leave no room at all.')
    : lodge.plan === 'all' ? `Every room is lit for ${GUESTS} guests. That is far more than they need.` : lodge.plan === 'fewest' ? `${n} rooms are enough for ${GUESTS} guests, with some spare in case a floor closes.` : `You closed a room. ${n} ${n === 1 ? 'is' : 'are'} left. Will the inspector agree?`;
  return (
    <Room id="fleetright" m={m} alt={c.alt} c={c as never} result={result} state={[['Rooms lit', `${n} of ${ROOMS}`], ['Guests', String(GUESTS)], ['Plan', verdict ? (verdict.ok ? 'passed' : 'refused') : 'not checked']]} controls={<>
      <Board to="fleetright:switchboard" says="The desk puts out every room it can do without." onClick={() => set(fewest(), null, 'find')}>Find the fewest rooms</Board>
      <Board to="fleetright:window" says="Puts out one more room, on your own judgement." off={n ? undefined : 'Every room is dark already.'} onClick={() => set(close(lodge), null, 'close')}>Close a room</Board>
      <Board to="fleetright:handle" says="The inspector darkens a whole floor to test the plan." onClick={() => set(lodge, inspect(lodge), 'inspect')}>Inspect the plan</Board>
    </>} />
  );
}
