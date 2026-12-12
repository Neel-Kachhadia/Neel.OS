// Scene copy for the intro and ARTC. Every figure goes through part()/fig().
import { fig, part } from './index';

export type Seg = string | ReturnType<typeof part>;
const num = (id: string, text: string) => parseFloat(part(id, text).text);

export const artcSimInput = {
  p50: num('artc.soak.p50', '1.123'), p95: num('artc.soak.p95', '1.529'), p99: num('artc.soak.p99', '1.732'),
  stallMs: num('artc.trial.unhedged', '154.111'), hedgeMs: num('artc.trial.hedge.delay', '5 ms'),
};

export const intro = {
  ticker: [part('artc.soak.ok', '900,000 of 900,000'), part('artc.soak.p99', '1.732 ms'), part('artc.soak.zero', 'zero rejections')],
  billing: {
    by: 'Written, directed and built by', name: 'Neel Kachhadia',
    cast: ['ARTC', 'InferScale', 'FleetRight', 'KavachPay', 'BharatTerminal', 'NeuroFin'],
    with: 'KavachPay with Arnav Bhandari, NASHG80 and Kalp Rambhia',
    tag: 'Six cases where milliseconds and money matter',
  },
  objects: { clock: { label: 'Exchange clock', text: 'Inside the clock: a gear train turns the hands, regulated by a pendulum.' } },
};

const unhedged = part('artc.trial.unhedged', '154.111 ms'), hedged = part('artc.trial.hedged', '9.063 ms'), p99 = part('artc.soak.p99', '1.732 ms'), hedgeDelay = part('artc.trial.hedge.delay', '5 ms');

const attempts = part('artc.attempts', 'at most two active attempts and three total attempts');

export const artc = {
  /** the painting's description (its alt text; [DRAFT] in COPY_REVIEW.md where new) */
  alt: 'Painted street scene: the Central Telegraph Exchange, its rooftop hoarding reading “Telegrams · Trunk calls · Day & night”, with three counters, A1, A2 and A3, under striped awnings. A queue waits at A2 and runs out across the pavement; a news stand, a lamp post and a bicycle stand in the foreground.',
  caseNo: 'Case No. 1',
  question: ['Who held up', 'request #4,812?'],
  headline: 'Traffic that routes around trouble',
  sentence: 'When one server stalls, ARTC sends a backup request to another and keeps whichever answer arrives first.',
  sim: 'A simulation of how ARTC works. Real results below.',
  caption: ['Time on screen is compressed so that 1 ms and 154 ms both fit. Healthy counters answer on the timing of the one-hour run; the stalled counter replays the one exploratory trial.'] as Seg[],
  // live region, by state: what the simulation is doing (the figures live once, on the cards)
  live: {
    stalledCopies: ['A2 stalled. A slip that waits too long is copied down the tube to another counter; the first answer back is used.'] as Seg[],
    stalledNoCopies: ['A2 stalled, no copies. Every slip sent to A2 waits in the pile.'] as Seg[],
    healthy: ['All three counters healthy. Slips are answered as they arrive.'] as Seg[],
  },
  // the people in A2's queue a visitor can call on (lib/cast-artc): the group's and each button's name, the one-time hint, what each
  // still frame shows for each outcome, and the ending in the project's terms with a link to the case below; {n} {total}: the
  // person's place in the queue. No figures here: they live on the cards
  cast: {
    group: 'The queue at counter A2: pick someone to hand in a telegram form',
    label: 'Person {n} of {total} in the queue: hand in a form',
    hint: 'try one',
    start: 'A form is handed in at counter A2.',
    frames: ['{f0}', '{f1}', '{f2}'],
    lines: {
      healthy: ['The form goes on A2’s sill.', 'A2’s clerk takes it and sends it at once.', 'Sent: the next in the queue steps up.'],
      hedged: ['The form goes on A2’s sill, but A2 is stalled.', 'The routing boy makes a carbon copy and runs it to A3.', 'A3 sends it first; A2’s copy goes on the spike.'],
      waits: ['The form goes on A2’s sill, but A2 is stalled.', 'Copies are off, so nobody takes it anywhere else.', 'It waits in A2’s pile until A2 recovers.'],
    } as Record<'healthy' | 'hedged' | 'waits', [string, string, string]>,
    captions: {
      healthy: 'All three counters are healthy: A2 sent the form as soon as it came in.',
      hedged: 'A2 was stalled, so a copy went to A3, which sent it first; A2’s copy was cancelled on the spike. That is hedging.',
      waits: 'A2 is stalled and copies are off: the form waits in A2’s pile. Turn copies on to see it routed round.',
    } as Record<string, string>,
    link: { href: '#artc-how', text: 'How it works ↓' },
  },
  // the room's two switches as period controls in the scene, by the counters (the same state as the plates below): a brass lever
  // that stalls A2, a tick box on a card for the carbon copies. [DRAFT]
  switches: { group: 'The exchange’s switches', stall: 'A2 stalled', copies: 'Carbon copies' },
  // the case, closed: the final beat after the interaction
  verdict: ['Counter A2 held up request #4,812.', 'A copy sent to A3 answered first.'],
  // hand-lettered tags in the X-ray, placed at the painting's attachment points; `for` is the object that reveals them
  tags: {
    pile: { anchor: 'tag.pile', for: 'a2', kind: 'tag' as const, show: 'stalled', lines: [unhedged, 'without copies', 'slowest 1 in 100', 'one exploratory trial'] as Seg[] },
    copy: { anchor: 'tag.copy', for: 'a3', kind: 'tag' as const, show: 'stalledCopies', lines: [['a copy after ', hedgeDelay] as Seg[]] },
    stamp: { anchor: 'stamp', for: 'a3', kind: 'stamp' as const, show: 'stalledCopies', lines: [hedged, 'with copies', 'one exploratory trial'] as Seg[] },
    healthy: { anchor: 'router', for: 'desk', kind: 'stamp' as const, show: 'healthy', lines: [p99, 'slowest 1 in 100', 'one-hour run'] as Seg[] },
  },
  // one figure per card, each shown once
  cards: [
    { big: part('artc.soak.ok', '900,000 of 900,000'), label: ['requests succeeded ', part('artc.soak.rate', 'at 250 requests/s')] as Seg[], cls: 'Measured · one-hour run' },
    { big: p99, label: ['the slowest 1 in 100, all counters healthy'] as Seg[], tech: 'p99 latency', cls: 'Measured · one-hour run' },
    { big: unhedged, label: ['the slowest 1 in 100 with one counter stalled, no copies'] as Seg[], tech: 'p99, unhedged', cls: 'Measured · one exploratory trial' },
    { big: hedged, label: ['the same, with a copy after ', hedgeDelay] as Seg[], tech: 'p99, hedged', cls: 'Measured · one exploratory trial' },
  ],
  // one plain-English line per technical term, with the README line it comes from
  how: [
    { term: 'gRPC traffic layer', plain: 'The program that sits between callers and a set of identical servers and decides which server gets each request.', f: fig('artc.what') },
    { term: 'Hedging', plain: 'Sending a backup copy of a slow request to a second server and using whichever answer comes back first.', f: fig('artc.mechanisms') },
    { term: 'p99', plain: 'The time within which 99 in 100 requests finish; the slowest 1 in 100 take longer.', f: fig('artc.soak.p99') },
    { term: 'Attempt limits', plain: ['Copies are capped: ', attempts, ' per request, so backups cannot flood the servers.'] as Seg[], f: fig('artc.attempts') },
    { term: 'Best-effort cancellation', plain: 'Once one answer arrives, the other copies are told to stop, but some may finish their work anyway.', f: fig('artc.besteffort') },
    { term: 'Exploratory trial', plain: 'A single run to try an idea, not a repeated measurement; its result is not a headline estimate.', f: fig('artc.trial.notheadline') },
  ],
  objects: {
    a1: { label: 'Counter A1', text: 'Counter A1, X-rayed: its clerk is free and slips are answered as they drop from the tube.' },
    a2: { label: 'Counter A2', text: 'Counter A2, X-rayed: the clerk has stalled and is buried under a growing pile of waiting slips.' },
    a3: { label: 'Counter A3', text: `Counter A3, X-rayed: when a slip has waited ${hedgeDelay.text} at A2, a copy shoots down the tube to A3, and whichever answer comes back first is used.` },
    desk: { label: 'Routing desk', text: 'The routing desk upstairs, X-rayed: telegrams arrive by wire and the ARTC clerk drops each one down a pneumatic tube to a counter.' },
  },
};
