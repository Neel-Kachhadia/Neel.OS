'use client';
import { useEffect, useRef, useState } from 'react';
import { engine, type Manifest, type Mapper } from '@/lib/engine';
import { withPeople } from '@/lib/person';
import { close, count, fewest, GUESTS, inspect, nextRoom, opening, type Lodge, type Verdict } from '@/lib/fleetright-lodge';
import { ROOMS } from '@/lib/fleetright-sim';
import { drawLodge, LODGE, roomBox } from '@/lib/lodge';
import type { fleetright as Content } from '@/content/fleetright';
import { Board, Says } from './Board';
import { beat, useBeats, Whole } from './Room';

const Bell = () => <svg className="fr-tool" viewBox="0 0 40 40" aria-hidden="true"><path d="M6 30C7 17 12 11 20 11s13 6 14 19z" fill="#D9C48F" /><path d="M20 11c8 0 13 6 14 19H22z" fill="#A9853F" /><path d="M3 30h34v5H3z" fill="#5A3A22" /><path d="M18 6h5v6h-5z" fill="#D9C48F" /></svg>;
const Pane = () => <svg className="fr-tool" viewBox="0 0 40 40" aria-hidden="true"><path d="M5 5h30v30H5z" fill="#E3C478" /><path d="M5 5h13v30H5z" fill="#0B1713" /><path d="M18 5h4v30h-4z" fill="#A9853F" /><path d="M2 35h36v3H2z" fill="#D5DFCE" /></svg>;
const Cap = () => <svg className="fr-tool" viewBox="0 0 40 40" aria-hidden="true"><path d="M5 14 20 7l15 7-3 8H8z" fill="#3E7A80" /><path d="M8 21h24v6H8z" fill="#1F4B55" /><path d="M6 27h28l-4 5H10z" fill="#D5DFCE" /><path d="M18 12h5v6h-5z" fill="#D9C48F" /></svg>;

export function FleetRightRoom({ m, c }: { m: Manifest; c: typeof Content & { name: string; who: string } }) {
  const [lodge, setLodge] = useState<Lodge>(opening), [verdict, setVerdict] = useState<Verdict | null>(null), at = useBeats(), live = useRef({ lodge, was: lodge, verdict });
  const set = (l: Lodge, v: Verdict | null, k: string) => { live.current = { lodge: l, was: k === 'inspect' ? l : live.current.lodge, verdict: v }; beat(at, k); if (k !== 'inspect') delete at.inspect; setLodge(l); setVerdict(v); engine.poke('fleetright'); };
  const shut = (i?: number) => set(close(live.current.lodge, i), null, 'close');
  useEffect(() => {
    return withPeople('fleetright', () => { engine.setPainter('fleetright', (x, map: Mapper, _dt, _A, now) => {
      const port = map.w < map.h, G = port ? LODGE.phone : LODGE.desktop, p = (a: number, b: number) => map.p([a, b]) as [number, number], L = live.current.lodge, r = drawLodge(x, G, (q) => map.p(q), map.k, now, { ...live.current, at });
      const aim = (n: string, q: number[]) => engine.aims.set(`fleetright:${n}`, q), lane = p(0, G.top[0] + G.h + (port ? 11 : 24))[1]; aim('house', [...p(port ? 5 : 70, G.top[3] + G.h / 2)]);
      const n = nextRoom(L.lit); if (n >= 0) { const [a, , b, d] = roomBox(G, n); aim('window', [...p((a + b) / 2, d - 2), lane]); } aim('handle', [...r.handle, lane]);
    });
    engine.poke('fleetright'); /* (its still picture, where nothing moves) */ }, () => engine.setPainter('fleetright', null));
  }, [at]);
  // any lit window goes dark when it is pressed itself (the same as the board "Close a room", which the keyboard has)
  const press = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect(), phone = matchMedia('(max-aspect-ratio: 1/1)').matches, G = phone ? LODGE.phone : LODGE.desktop, [w, h] = phone ? [390, 900] : [1440, 900], u = Math.max(r.width / w, r.height / h), X = (e.clientX - r.left - r.width / 2) / u + w / 2, Y = (e.clientY - r.top - (phone ? 0 : r.height / 2)) / u + (phone ? 0 : h / 2), pad = phone ? 4 : 10;
    for (let i = 0; i < ROOMS; i++) { const [a, b, c2, d] = roomBox(G, i); if (lodge.lit[i] && X > a - pad && X < c2 + pad && Y > b - pad && Y < d + pad) { shut(i); return; } }
  };

  const n = count(lodge.lit), people = (g: number) => `${g} ${g === 1 ? 'guest has' : 'guests have'} no bed`;
  const result = verdict ? (verdict.ok ? 'Passed. The inspector checked every rule again: every guest has a bed even if any one floor closes.' : verdict.homeless ? `Refused. If floor ${verdict.floor + 1} closes, ${people(verdict.homeless)}.` : 'Refused. Every room is in one wing, so losing that wing would leave no room at all.')
    : lodge.plan === 'all' ? `Each room is one server, with three beds. All ${ROOMS} are lit for ${GUESTS} guests, far more than they need.` : lodge.plan === 'fewest' ? `${n} rooms are enough for ${GUESTS} guests, with some spare in case a floor closes.` : `You closed a room. ${n} ${n === 1 ? 'is' : 'are'} left. Will the inspector agree?`;
  const states: [string, string][] = [['Rooms kept', `${n} of ${ROOMS}`], ['Guests', String(GUESTS)], ['Plan', verdict ? (verdict.ok ? 'passed' : 'refused') : 'not checked']];
  return (
    <Whole id="fleetright" m={m} alt={c.alt} c={c as never}>
      <div className="fr-front" aria-hidden="true" onClick={press} />
      <h2 id="fleetright-h" className="room-name">{c.name}</h2>
      <p className="room-who">{c.who}</p>
      <p className="lede">{c.sentence}</p>
      <dl className="states fr-tower">{states.map(([k, v]) => <div key={k} className="state"><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <div className="fr-bells side" role="group" aria-label={`${c.name}: the simulation's controls`}>
        <Board to="fleetright:house" says="The desk puts out every room it can do without." onClick={() => set(fewest(), null, 'find')}><Bell />Find the fewest rooms</Board>
        <Board to="fleetright:window" says="Puts out one more room. You can also press any lit window." off={n ? undefined : 'Every room is dark already.'} onClick={() => shut()}><Pane />Close a room</Board>
        <Board event to="fleetright:handle" via={3} says="The inspector darkens a whole floor to test the plan." onClick={() => set(lodge, inspect(lodge), 'inspect')}><Cap />Inspect the plan</Board>
      </div>
      <div className="fr-notice">
        <Says />
        <p className="result" role="status" aria-live="polite">{result}</p>
        <p className="stub"><span className="sim">A simulation</span><a href="#fleetright-how" data-how="">How it works</a></p>
      </div>
    </Whole>
  );
}
