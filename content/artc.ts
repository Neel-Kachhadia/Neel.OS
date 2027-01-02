// Scene copy for the intro and ARTC. Every figure goes through part()/fig().
import { fig, part } from './index';

export type Seg = string | ReturnType<typeof part>;
const num = (id: string, text: string) => parseFloat(part(id, text).text);

export const artcSimInput = {
  p50: num('artc.soak.p50', '1.123'), p95: num('artc.soak.p95', '1.529'), p99: num('artc.soak.p99', '1.732'),
  stallMs: num('artc.trial.unhedged', '154.111'), hedgeMs: num('artc.trial.hedge.delay', '5 ms'),
};

const unhedged = part('artc.trial.unhedged', '154.111 ms'), hedged = part('artc.trial.hedged', '9.063 ms'), p99 = part('artc.soak.p99', '1.732 ms'), hedgeDelay = part('artc.trial.hedge.delay', '5 ms');

const attempts = part('artc.attempts', 'at most two active attempts and three total attempts');

export const artc = {
  /** the painting's description (its alt text; [DRAFT] in COPY_REVIEW.md where new) */
  alt: 'Painted street at dusk in 1950s Bombay: the front of a brick telegraph office. Its big middle window, counter A2, has a striped shutter; a boy with a telegram leans on the counter. Counter A1 is beside it, and across a narrow lane stands the kiosk of counter A3. A slate over the lane counts how long a customer has waited, and two customers look on.',
  caseNo: 'Case No. 1',
  question: ['Who held up', 'request #4,812?'],
  sentence: 'When one server stalls, ARTC sends a backup request to another and keeps whichever answer arrives first.',
  caption: ['A healthy counter answers in the typical time of the one-hour run; the stalled one takes the time from the one exploratory trial. On the slate, one minute stands for one normal answer.'] as Seg[],
  // the case, closed: the final beat after the interaction
  verdict: ['Counter A2 held up request #4,812.', 'A copy sent to A3 answered first.'],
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
};
