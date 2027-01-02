'use client';
import { useEffect, useRef, useState } from 'react';
import { engine, type Manifest, type Mapper } from '@/lib/engine';
import { withPeople } from '@/lib/person';
import { ARRIVED, CAME, firstChat, printed, served, turned, type Order } from '@/lib/inferscale-queue';
import { drawPress, ORD, PRESS } from '@/lib/pressroom';
import type { inferscale as IS, isSimInput as ISInput } from '@/content/inferscale';
import { go, WALK } from '@/lib/pace';
import { Board, Choice, Says } from './Board';
import { beat, useBeats, Whole } from './Room';

const Line = () => <svg className="at-tool" viewBox="0 0 44 34" aria-hidden="true"><path d="M3 12h9v18H3zM17 12h9v18h-9zM31 12h9v18h-9z" fill="#CDAE62" /><path d="M4 3h7v7H4zM18 3h7v7h-7zM32 3h7v7h-7z" fill="#8A5A2C" /></svg>;
const Jump = () => <svg className="at-tool" viewBox="0 0 44 34" aria-hidden="true"><path d="M3 16h9v15H3zM17 16h9v15h-9z" fill="#CDAE62" /><path d="M31 12h9v19h-9z" fill="#1B6B43" /><path d="M8 9C14 1 24 1 30 6l3-4 2 11-11-1 3-3C22 6 15 6 11 11z" fill="#7B1F24" /></svg>;

export function InferScaleRoom({ m, c, input }: { m: Manifest; c: typeof IS & { name: string; who: string }; input: typeof ISInput }) {
  const [order, setOrder] = useState<Order>('fifo'), [ran, setRan] = useState(false), at = useBeats(), live = useRef({ order, ran });
  const choose = (o: Order) => { live.current = { order: o, ran: false }; setOrder(o); setRan(false); engine.poke('inferscale'); };
  const run = () => { live.current = { order, ran: true }; beat(at, 'run'); setRan(true); engine.poke('inferscale'); };
  useEffect(() => {
    const place = CAME.map((_, i) => ({ x: i, v: 0 }));
    return withPeople('inferscale', () => { engine.setPainter('inferscale', (x, map: Mapper, dt, _A, now) => {
      const { order: O, ran: R } = live.current, rank = served(O), port = map.w < map.h;
      const G = port ? PRESS.phone : PRESS.desktop, h = G.queue[3] / G.queue[1]; // (a body height, in places of the queue)
      rank.forEach((id, r) => { const sp = place[id]; if (dt === 9) { sp.x = r; sp.v = 0; } else go(sp, r, WALK * h, 2.4 * h, 2.4 * h, dt); });
      const r = drawPress(x, G, (q) => map.p(q), map.k, now, { order: O, ran: R, t: at.run, pos: place.map((s) => s.x), vel: place.map((s) => s.v), rank, chat: firstChat(O), out: turned(O, input), printed: printed(O, input) });
      engine.aims.set('inferscale:hand', [...r.hand, map.p([0, port ? 494 : 462])[1]]); engine.aims.set('inferscale:carriage', port ? [...r.wheel, map.p([0, 494])[1]] : r.wheel);
    });
    engine.poke('inferscale'); /* (its still picture, where nothing moves) */ }, () => engine.setPainter('inferscale', null));
  }, [at, input]);

  const n = turned(order, input), full = printed(order, input) >= 1;
  const result = !ran ? (order === 'fifo' ? 'Whoever came first is served first. The first short question is third in the queue.' : 'People with a short question have moved ahead of the long jobs.')
    : order === 'sawds' ? 'Chat started sooner. The machine printed less overall and turned away a few more requests.' : 'The chat request waited behind two long jobs. The machine printed the full roll.';
  const states: [string, string, string?][] = [['First chat served', ORD[firstChat(order) - 1], ran ? (order === 'sawds' ? 'good' : 'bad') : ''], ['Printed', ran ? (full ? 'the full roll' : 'less') : 'nothing yet', ran ? (full ? 'good' : 'bad') : ''], ['Turned away', ran ? `${n} of ${ARRIVED}` : 'nobody yet', ran && n > 1 ? 'bad' : '']];
  return (
    <Whole id="inferscale" m={m} alt={c.alt} c={c as never}>
      <h2 id="inferscale-h" className="room-name">{c.name}</h2>
      <p className="room-who">{c.who}</p>
      <p className="lede">{c.sentence}</p>
      <dl className="states is-rows">{states.map(([k, v, t]) => <div key={k} className="state" data-tone={t}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <div className="is-note">
        <Says />
        <p className="result" role="status" aria-live="polite">{result}</p>
        <p className="stub"><span className="sim">A simulation</span><a href="#inferscale-how" data-how="">How it works</a></p>
      </div>
      <div className="is-rail" role="group" aria-label={`${c.name}: the simulation's controls`}>
        <p className="at-q" aria-hidden="true">Who is served next</p>
        <Choice label="Who is served next" value={order} onChange={choose} options={[{ v: 'fifo', name: 'In order', icon: <Line />, to: 'inferscale:hand', says: 'The operator takes whoever came first.' }, { v: 'sawds', name: 'Chat first', icon: <Jump />, to: 'inferscale:hand', says: 'The operator takes short chat questions before long jobs.' }]} />
      </div>
      <div className="is-run left"><Board event to="inferscale:carriage" says="The machine starts printing for the queue." onClick={run}>Run the queue</Board></div>
    </Whole>
  );
}
