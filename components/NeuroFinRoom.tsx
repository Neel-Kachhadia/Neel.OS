'use client';
import { useEffect, useRef, useState } from 'react';
import { engine, type Manifest, type Mapper } from '@/lib/engine';
import { BOOK, drawBook } from '@/lib/accounts';
import { MONTHLY, NEED, short, total } from '@/lib/neurofin-plan';
import { nextFestival } from '@/lib/festivals';
import type { neurofin as Content } from '@/content/neurofin';
import { Board, Says } from './Board';
import { beat, useBeats, Whole } from './Room';

const Stamp = () => <svg className="at-tool" viewBox="0 0 44 34" aria-hidden="true"><path d="M17 2h10l-2 12h-6z" fill="#A9853F" /><path d="M9 14h26v8H9z" fill="#8A5A2C" /><path d="M7 22h30v5H7z" fill="#7B1F24" /><path d="M5 30h34v2H5z" fill="#CDAE62" /></svg>;

export function NeuroFinRoom({ m, c }: { m: Manifest; c: typeof Content & { name: string; who: string } }) {
  const [st, setSt] = useState({ sorted: false, put: 0, day: false }), at = useBeats(), live = useRef(st), [fest, setFest] = useState('the festival');
  useEffect(() => { setFest(nextFestival().name); }, []);
  const set = (o: Partial<typeof st>, k: string) => { live.current = { ...live.current, ...o }; beat(at, k); setSt(live.current); engine.poke('neurofin'); };
  useEffect(() => {
    engine.setPainter('neurofin', (x, map: Mapper, _dt, _A, now) => {
      const port = map.w < map.h, r = drawBook(x, port ? BOOK.phone : BOOK.desktop, (q) => map.p(q), map.k, now, { ...live.current, festival: nextFestival().name, at }), aim = (n: string, p: number[], lane: number) => engine.aims.set(`neurofin:${n}`, [...p, map.p([0, lane])[1]]);
      aim('ledger', r.heap, port ? 480 : 670); aim('lid', r.jar, port ? 480 : 540); aim('calendar', r.leaf, port ? 480 : 384);
    });
    engine.poke('neurofin'); // (its still picture, where nothing moves)
    return () => engine.setPainter('neurofin', null);
  }, [at]);

  const done = st.put >= NEED, left = short(st.put) / MONTHLY, more = `${['', 'One more month', 'Two more months', 'Three months'][left]} of Rs. ${MONTHLY} would cover it.`;
  const result = st.day ? (done ? `It is ${fest}. The plan had put the whole amount by.` : st.put ? `It is ${fest}. Rs. ${st.put} was put by, so the list is Rs. ${short(st.put)} short. ${more}` : `It is ${fest}, and nothing was put by for it. ${more}`)
    : st.put ? `The plan sets aside festival money separately from everyday spending and savings. Rs. ${st.put} of Rs. ${NEED} so far.` : st.sorted ? `Every expense has its kind: Rs. ${total('spending').toLocaleString('en-IN')} spent, Rs. ${total('savings')} saved, Rs. ${total('goals')} for goals.` : 'A month of expenses lies in one heap.';
  const states: [string, string][] = [['Expenses', st.sorted ? 'sorted' : 'one heap'], ['Put by', `Rs. ${st.put} of ${NEED}`]];
  return (
    <Whole id="neurofin" m={m} alt={c.alt} c={c as never}>
      <h2 id="neurofin-h" className="room-name">{c.name}</h2>
      <p className="room-who">{c.who}</p>
      <p className="lede">{c.sentence}</p>
      <div className="nf-sort"><Board event to="neurofin:ledger" says="Each expense goes under its own kind." off={st.sorted ? 'The expenses are sorted already.' : undefined} onClick={() => set({ sorted: true }, 'sort')}><Stamp />Sort the expenses</Board></div>
      <div className="nf-plan"><Board to="neurofin:lid" says={`One month’s Rs. ${MONTHLY} goes into the goals jar.`} off={done ? 'The whole amount is put by.' : st.day ? 'The festival is here. Start again first.' : undefined} onClick={() => set({ put: st.put + MONTHLY, day: false }, 'plan')}>Plan for the festival</Board></div>
      <div className="nf-day"><Board to="neurofin:calendar" via={2} says={st.day ? 'Back to this month, with an empty jar.' : `The calendar turns to ${fest}.`} onClick={() => (st.day ? set({ day: false, put: 0 }, 'back') : set({ day: true }, 'day'))}>{st.day ? 'Start again' : 'See the festival day'}</Board></div>
      <div className="nf-slip">
        <dl className="states">{states.map(([k, v]) => <div key={k} className="state"><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <Says />
        <p className="result" role="status" aria-live="polite">{result}</p>
        <p className="stub"><span className="sim">A simulation</span><a href="#neurofin-how" data-how="">How it works</a></p>
      </div>
    </Whole>
  );
}
