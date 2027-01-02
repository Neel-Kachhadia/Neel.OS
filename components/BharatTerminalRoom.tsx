'use client';
import { useEffect, useRef, useState } from 'react';
import { engine, type Manifest, type Mapper } from '@/lib/engine';
import { withPeople } from '@/lib/person';
import { createSim, createBoard, type Mode } from '@/lib/bharatterminal-sim';
import type { bharatterminal as Content, BtState } from '@/content/bharatterminal';
import { drawHall, feetOf, HALL, runTape, type Tape } from '@/lib/exchange';
import { chalkBudget, loadChalk } from '@/lib/chalk';
import type { Pt } from '@/lib/sprites';
import { Board, Choice, Says } from './Board';
import { Segs } from './Segs';
import { Whole } from './Room';

/** The feed's knife switch: closed while ticks come in, thrown open when the feed is cut. */
const Knife = () => <svg className="knife" viewBox="0 0 44 76" aria-hidden="true"><path d="M3 2 42 1l1 73-41 1z" fill="#5B2A1E" stroke="#0D1914" strokeWidth="2" /><path d="M14 14h16v9H14zM14 53h16v10H14z" fill="#A9853F" stroke="#0D1914" strokeWidth="1.5" /><g className="knife-arm"><path d="M19 20h6v38h-6z" fill="#D9C48F" stroke="#0D1914" strokeWidth="1.5" /><path d="M16 8h12v13H16z" fill="#13231C" stroke="#A9853F" strokeWidth="1.5" /></g><path d="M18 55h8v6h-8z" fill="#D9C48F" stroke="#0D1914" strokeWidth="1.2" /></svg>;
const Duster = () => <svg className="bt-tool" viewBox="0 0 64 34" aria-hidden="true"><path d="M4 13 60 11v17L5 30z" fill="#CDAE62" /><path d="M2 5 62 4v10L3 15z" fill="#5A3A22" /><path d="M5 30 60 28v3L6 33z" fill="#F2F4EA" /></svg>;
const ChalkStick = () => <svg className="bt-tool" viewBox="0 0 64 34" aria-hidden="true"><path d="M8 22 50 6l5 9-43 16z" fill="#F2F4EA" /><path d="M10 27 53 11l2 4-43 16z" fill="#A9B8A6" /><path d="M8 22l4 9-6-2z" fill="#D5DFCE" /></svg>;

export function BharatTerminalRoom({ m, c }: { m: Manifest; c: typeof Content }) {
  const [mode, setMode] = useState<Mode>('blank'), [cut, setCut] = useState(false);
  const [view, setView] = useState<{ state: BtState; refused: boolean }>({ state: 'live', refused: false });
  // warmed up before it is seen: the board is full when the iris opens
  const sim = useRef((() => { const x = createSim(c.simInput); x.advance(6); return x; })());
  // one wall clock for the simulation, stepped by the painter (WebGL) and by the live-line timer (Still, reduced motion); a long gap is skipped
  const clock = useRef({ base: 0, last: 0, drawn: 0 });
  const tick = () => { const k = clock.current, now = engine.now; if (!k.last) k.base = now - sim.current.t; else if (now - k.last > 2) k.base += now - k.last; k.last = now; sim.current.advance(Math.max(sim.current.t, now - k.base)); };
  const guessedAtRestore = useRef(false), boardR = useRef<ReturnType<typeof createBoard> | null>(null);
  useEffect(() => { sim.current.set({ mode }); }, [mode]);
  useEffect(() => { const s = sim.current; if (!cut) guessedAtRestore.current = s.view().guesses > 0 && s.view().feed === 'cut'; s.set({ feed: cut ? 'cut' : 'live' }); }, [cut]);
  // the sentence and the tags follow the simulation, on change only, and always together: both are read here, at a press too
  const owed = useRef(false);
  const look = () => {
      const v = sim.current.view(), guess = v.mode === 'guess';
      // the text never runs ahead of the board: while the board is being drawn, the row is called blank (or guessed) only once the clerk has done it
      const live = performance.now() - clock.current.drawn < 400, late = live && !!boardR.current && v.tiles.some((t, i) => t.row === 0 && ((t.text === null && boardR.current!.tiles[i].shown !== null) || (t.guessed && !boardR.current!.tiles[i].guessed)));
      // after a refusal the note speaks of the blanks until the clerk has chalked the last of them in again
      const B = live ? boardR.current : null, gaps = !!B && ((B.clerk.sweep?.row ?? 0) > 0 || v.tiles.some((t, i) => t.row > 0 && (B.tiles[i].shown === null || B.tiles[i].guessed))); owed.current = v.refused || (owed.current && gaps);
      const state: BtState = v.refused ? (v.feed === 'cut' ? (guess ? 'both-guess' : 'both-blank') : guess ? 'limited-guess' : 'limited-blank')
        : v.feed === 'cut' ? (!v.spotExpired || late ? 'cut-wait' : guess ? 'cut-guess' : 'cut-blank')
        : owed.current ? (guess ? 'refilled-guess' : 'refilled') : v.sinceBack < 4 ? (guessedAtRestore.current ? 'back-guess' : 'back') : guess ? 'live-guess' : 'live';
      setView((o) => (o.state === state && o.refused === v.refused ? o : { state, refused: v.refused }));
  };
  useEffect(() => { const id = setInterval(() => { tick(); look(); }, 250); return () => clearInterval(id); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // the board's chalk font: fetched in idle time on a WebGL tier (or by the painter on a switch from Still, whose prices are baked)
  useEffect(() => { const go = () => { engine.whenGpu(loadChalk); }; const id = 'requestIdleCallback' in window ? requestIdleCallback(go) : setTimeout(go, 500); return () => { if ('cancelIdleCallback' in window) cancelIdleCallback(id as number); else clearTimeout(id as unknown as number); }; }, []);
  useEffect(() => {
    const board = createBoard(sim.current.view().tiles, false, feetOf(HALL.desktop)), sprites: (HTMLCanvasElement | null)[] = []; boardR.current = board;
    Object.assign(window, { __btBoard: board, __btSim: sim.current });
    const reduced = () => document.documentElement.classList.contains('rm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
    let chalk = false, hush = 0; const tape: Tape = { run: 0, at: [] }; const open = [0, 0, 0, 0, 0, 0];
    return withPeople('bharatterminal', () => { engine.setPainter('bharatterminal', (x, map: Mapper, dt, _A, now) => {
      if (!chalk) { chalk = true; loadChalk(); }
      const s = sim.current, still = dt === 9, calm = still || reduced(); tick(); clock.current.drawn = performance.now(); const v = s.view(), G = map.w < map.h ? HALL.phone : HALL.desktop, live = v.feed === 'live';
      // (a still picture has no clerk at work: what he would have done by now stands on the board)
      if (still) { v.tiles.forEach((t, i) => { const b = board.tiles[i]; if (t.text === null && b.shown !== null) b.wiped = s.t; Object.assign(b, { shown: t.text, guessed: t.guessed, up: t.up, until: t.until, job: null }); }); chalkBudget(99); } else { board.step(v.tiles, s.t, calm, v.refused); chalkBudget(8); }
      const up = (r: number) => v.tiles.some((t, i) => t.row === r && t.col === 3 && (board.tiles[i].shown !== null || board.tiles[i].job?.kind === 'chalk')), gap = [0, 1, 2, 3, 4, 5].find((r) => !up(r)), q = gap ?? 0;
      hush = still ? +(gap !== undefined) : Math.max(0, Math.min(1, hush + (gap !== undefined ? dt / 0.7 : -dt / 0.9))); runTape(tape, G === HALL.desktop, board.tiles[v.tiles.findIndex((t) => t.row === 0 && t.col === 3)], v.tape.map((k) => k.price), dt, live && !calm ? dt * (G === HALL.phone ? 26 : 52) : 0, calm); (window as unknown as { __btTape: Tape }).__btTape = tape;
      for (let r = 0; r < 6; r++) { const none = v.tiles.filter((t, i) => t.row === r && t.col > 2 && board.tiles[i].shown === null).length > 1 || board.clerk.sweep?.row === r; open[r] = still || none ? +none : Math.max(0, open[r] - dt / 0.5); }
      const left = v.tiles.find((t) => t.row === 0 && t.col === 3)!.left, band = [(G.cols[3][0] + G.cols[5][1]) / 2, (G.rows[q] + G.rows[q + 1]) / 2] as [number, number];
      drawHall(x, G, (p) => map.p(p as Pt), map.k, calm ? 12 : now, { tiles: v.tiles, board: board.tiles, clerk: board.clerk, tape, live, left: v.spotExpired ? 0 : left, hush, gaze: band, gap: open }, sprites);
      // what the boards point at: the top row's last price, the time of its last tick, the rows that come off the exchange's sheet
      const aim = (n: string, p: Pt, lane: number) => engine.aims.set(`bharatterminal:${n}`, [...(map.p(p) as number[]), lane]), P = G === HALL.phone, ledge = (map.p([0, G.foot + (P ? 25 : 2)]) as number[])[1]; aim('price', [P ? 119 : 578, G.rows[1] - (P ? 4 : 10)], ledge); aim('feed', [P ? 5 : 62, G.rows[1] - (P ? 20 : 40)], ledge); aim('sheet', [P ? 121 : 833, G.rows[6] - (P ? 8 : 12)], P ? ledge : (map.p([0, 593]) as number[])[1]); // (its line turns under the plate that says the prices are invented, never through it)
    });
    engine.poke('bharatterminal'); }, () => engine.setPainter('bharatterminal', null));
  }, []);
  useEffect(() => { engine.poke('bharatterminal'); }, [view, mode, cut]); // (its still picture, where nothing moves)
  const C = c as unknown as Parameters<typeof Whole>[0]['c'];
  return (
    <Whole id="bharatterminal" m={m} alt={c.alt} c={C}>
      <h2 id="bharatterminal-h" className="room-name">{C.name}</h2>
      <p className="room-who">{C.who}</p>
      <p className="lede">{c.sentence}</p>
      <dl className="states bt-s1"><div className="state"><dt>Feed</dt><dd>{cut ? 'cut' : 'live'}</dd></div></dl>
      <div className="bt-feed"><Board event to="bharatterminal:feed" stop={!cut} className={cut ? 'open' : ''} says={cut ? 'The ticks come back and real prices fill the row.' : 'No new ticks: the top row’s prices run out.'} onClick={() => setCut(!cut)}><Knife />{cut ? c.controls.restore : c.controls.cut}</Board></div>
      <p className="bt-when" aria-hidden="true">{c.controls.mode}</p>
      <div className="bt-mode"><Choice label={c.controls.mode} value={mode} onChange={setMode} options={[{ v: 'blank', name: 'Leave it blank', icon: <Duster />, to: 'bharatterminal:price', says: 'A price that runs out is wiped off. This is what BharatTerminal does.' }, { v: 'guess', name: 'Guess a price', icon: <ChalkStick />, to: 'bharatterminal:price', says: 'A price that runs out is replaced by a guess, stamped so.' }]} /></div>
      <dl className="states bt-s2"><div className="state"><dt>Other prices</dt><dd>{view.refused ? 'refused' : 'fetched'}</dd></div></dl>
      <div className="bt-refuse"><Board to="bharatterminal:sheet" says="The exchange refuses the next fetches: the other rows run out." off={view.refused ? 'The exchange is refusing already.' : undefined} onClick={() => { sim.current.rateLimit(); look(); }}>Refuse the next fetch</Board></div>
      <div className="bt-slip">
        <Says />
        <p className="result" role="status" aria-live="polite"><Segs s={c.live[view.state]} /></p>
        <p className="stub"><span className="sim">A simulation</span><a href="#bharatterminal-how" data-how="">How it works</a></p>
      </div>
    </Whole>
  );
}
