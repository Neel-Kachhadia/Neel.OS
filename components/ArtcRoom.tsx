'use client';
import { useEffect, useRef, useState } from 'react';
import { engine, type Manifest, type Mapper } from '@/lib/engine';
import { withPeople } from '@/lib/person';
import { stall, type Plan } from '@/lib/artc-stall';
import { drawOffice, OFFICE } from '@/lib/telegraph';
import type { artc as Artc, artcSimInput as ArtcInput } from '@/content/artc';
import { Board, Choice, Says } from './Board';
import { beat, useBeats, Whole } from './Room';

const Copy = () => <svg className="at-tool" viewBox="0 0 44 34" aria-hidden="true"><path d="M4 4h25v17H4z" fill="#8FA9A6" /><path d="M13 12h27v18H13z" fill="#F2F4EA" /><path d="M17 17h18v2H17zM17 22h12v2H17z" fill="#7B1F24" /></svg>;
const Glass = () => <svg className="at-tool" viewBox="0 0 44 34" aria-hidden="true"><path d="M12 2h20v3H12zM12 29h20v3H12z" fill="#A9853F" /><path d="M14 5h16l-6 12 6 12H14l6-12z" fill="#8FA9A6" /><path d="M17 29l5-9 5 9z" fill="#7B1F24" /></svg>;
const Catch = () => <svg className="at-tool" viewBox="0 0 44 34" aria-hidden="true"><path d="M4 9h24v16H4z" fill="#A9853F" /><path d="M8 13h16v8H8z" fill="#13231C" /><path d="M20 14h16v6H20z" fill="#D9C48F" /><path d="M35 9h5v16h-5z" fill="#D9C48F" /></svg>;

/** content arrives as props, resolved on the server (content/evidence.json stays off the client) */
export function ArtcRoom({ m, c, input }: { m: Manifest; c: typeof Artc & { name: string; who: string }; input: typeof ArtcInput }) {
  const [plan, setPlan] = useState<Plan>('copy'), [ran, setRan] = useState<Plan | null>(null), at = useBeats(), live = useRef<{ ran: Plan | null }>({ ran });
  const choose = (p: Plan) => { live.current = { ran: null }; setPlan(p); setRan(null); engine.poke('artc'); };
  const go = () => { live.current = { ran: plan }; beat(at, 'stall'); setRan(plan); engine.poke('artc'); };
  useEffect(() => {
    return withPeople('artc', () => { engine.setPainter('artc', (x, map: Mapper, _dt, _A, now) => {
      const port = map.w < map.h, { ran: R } = live.current, r = drawOffice(x, port ? OFFICE.phone : OFFICE.desktop, (q) => map.p(q), map.k, now, { ran: R, out: R ? stall(R, input) : null, t: at.stall }), lane = map.p([0, port ? 489 : 440])[1];
      engine.aims.set('artc:pad', [...r.pad, lane]); engine.aims.set('artc:shutter', port ? [...r.shutter, map.p([0, 131])[1]] : r.shutter);
    });
    engine.poke('artc'); /* (its still picture, where nothing moves) */ }, () => engine.setPainter('artc', null));
  }, [at, input]);

  const out = ran ? stall(ran, input) : null, states: [string, string][] = [['Counter A2', ran ? 'stalled' : 'working'], ['Answered by', out ? out.by : 'nobody yet']];
  const result = ran === 'copy' ? 'A3 answered first. A2 was asked to stop. Only one reply went out.' : ran === 'wait' ? 'Nobody else was asked. The customer waited until A2 came unstuck.' : plan === 'copy' ? 'If A2 is slow, the boy will take a copy to A3.' : 'If A2 is slow, the customer simply waits.';
  return (
    <Whole id="artc" m={m} alt={c.alt} c={c as never}>
      <h2 id="artc-h" className="room-name">{c.name}</h2>
      <p className="room-who">{c.who}</p>
      <p className="lede">{c.sentence}</p>
      <div className="at-catch side"><Board event stop to="artc:shutter" says="The shutter sticks and A2 stops answering." via={1} onClick={go}><Catch />Stall counter A2</Board></div>
      <div className="at-desk" role="group" aria-label={`${c.name}: the simulation's controls`}>
        <p className="at-q" aria-hidden="true">When a counter is slow</p>
        <Choice label="When a counter is slow" value={plan} onChange={choose} options={[{ v: 'copy', name: 'Send a backup', icon: <Copy />, to: 'artc:pad', says: 'After a short wait, a copy goes to another counter.' }, { v: 'wait', name: 'Just wait', icon: <Glass />, to: 'artc:pad', says: 'No copy. The customer waits for A2.' }]} />
      </div>
      <div className="at-slip">
        <dl className="states">{states.map(([k, v]) => <div key={k} className="state"><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <Says />
        <p className="result" role="status" aria-live="polite">{result}</p>
        <p className="stub"><span className="sim">A simulation</span><a href="#artc-how" data-how="">How it works</a></p>
      </div>
    </Whole>
  );
}
