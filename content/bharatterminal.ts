// Scene copy for BharatTerminal. The README gives no measured figure: every card and tag is a design statement, a typical
// cache time, or a stated limit, labelled so. Every price on the board is invented and says so.
import { fig, part } from './index';
import type { Seg } from './artc';
import { seconds, SPEED } from '@/lib/bharatterminal-sim';

const TICK = part('bt.tick.ttl', '15–60 s'), CHAIN = part('bt.chain.ttl', '15 s'), RULE = part('bt.failclosed', 'must not become plausible-looking values');
const DPAPI = part('bt.dpapi', 'Windows Credential Manager / DPAPI');
const TTL = 'Design statement · a typical cache time, not a measurement';

export type BtState = 'live' | 'live-guess' | 'cut-wait' | 'cut-blank' | 'cut-guess' | 'limited-blank' | 'limited-guess' | 'both-blank' | 'both-guess' | 'refilled' | 'refilled-guess' | 'back' | 'back-guess';

export const bharatterminal = {
  /** the painting's description (its alt text; [DRAFT] in COPY_REVIEW.md where new) */
  alt: 'Painted hall of a Bombay share bazaar in the 1950s, seen from the floor. The whole back wall is one slate quote board. It lists six Bombay scrips by their old short names (TISCO, Bom. Dyeing, A.C.C., Tata Power, Bom. Burmah, Mahindra) with their last price, the change and the time, chalked by hand. The ticker\'s paper tape runs along the top. One clerk works from a ladder that rolls along the board. A brass plate on the chalk ledge says the prices are invented and not market data. In front, seen from behind, brokers in Gandhi caps, black topis and turbans look up at the prices.',
  caseNo: 'Case No. 5',
  question: ['The vanishing', 'data'],
  sentence: 'BharatTerminal shows Indian market data, and leaves a gap when data is missing.',
  // the sim reads both times from the README cells: a tick is kept for the shortest of its range, the chain for its 15 s
  simInput: { tickTtl: seconds(fig('bt.tick.ttl').quote)[0], chainTtl: seconds(fig('bt.chain.ttl').quote)[0] },
  caption: [`Time runs ${SPEED} times faster and every price is invented. The README keeps the latest NIFTY tick for `, TICK, ' (here, the shortest) and an option chain for ', CHAIN, '. ', part('bt.scope', 'BharatTerminal does not place live broker orders and is not financial advice.')] as Seg[],
  controls: { mode: 'When a price runs out', cut: 'Cut the feed', restore: 'Restore the feed', limit: 'Exchange rate-limits' },
  live: {
    live: ['The feed is live and the top row is kept by hand. Every price is invented.'] as Seg[],
    'live-guess': ['Guessing is on, but nothing has run out yet: every price still came from a source.'] as Seg[],
    'cut-wait': ['The feed is cut. The top row’s last prices stay up only until their time runs out.'] as Seg[],
    'cut-blank': ['The last prices ran out, so the clerk wiped the top row. Nothing is guessed.'] as Seg[],
    'cut-guess': ['The top row now shows guesses that look like prices. BharatTerminal\'s rule forbids this.'] as Seg[],
    'limited-blank': ['The exchange refuses the fetches. The other rows run out and stay blank until one succeeds.'] as Seg[],
    'limited-guess': ['The exchange refuses the fetches. The other rows run out and are filled with guesses, stamped so.'] as Seg[],
    'both-blank': ['The feed is cut and the exchange refuses the fetches. Every row runs out and stays blank.'] as Seg[],
    'both-guess': ['The feed is cut and the exchange refuses the fetches. Every row runs out and is filled with guesses, stamped so.'] as Seg[],
    refilled: ['A fetch succeeded. The clerk chalks the prices back in.'] as Seg[],
    'refilled-guess': ['A fetch succeeded. The clerk replaces the guesses with real prices.'] as Seg[],
    back: ['The feed is back. Real prices fill the blanks.'] as Seg[],
    'back-guess': ['The feed is back. Real prices replace the guesses, which had drifted from them.'] as Seg[],
  } satisfies Record<BtState, Seg[]>,
  verdict: ['When the feed went quiet, the board went blank: no price was guessed.', 'Missing data stayed missing, and the keys never left the machine.'],
  // design statements only, each labelled so
  cards: [
    { say: 'Left blank, not guessed', big: RULE, label: ['when a price runs out and no new one comes, the board shows nothing rather than a price that looks right'] as Seg[], cls: 'Design rule · no measured figures' },
    { big: TICK, label: ['how long the latest NIFTY tick is kept before it is dropped'] as Seg[], cls: TTL },
    { big: CHAIN, label: ['how long a fetched option chain is kept before it is fetched again'] as Seg[], cls: TTL },
    { say: 'Keys stay on your machine', big: DPAPI, label: ['broker and API keys are kept in the operating system\'s own store, ', part('bt.creds.not', 'not intended to be'), ' passed through the interface'] as Seg[], cls: 'Design statement' },
  ],
  how: [
    { term: 'The feed', plain: 'Live NIFTY prices arrive over one connection into a short-lived local cache. Here, the paper tape over the board.', f: fig('bt.feed') },
    { term: 'Tick cache', plain: ['The latest NIFTY tick is kept for ', TICK, ', then dropped; it is never shown again as if it were new.'] as Seg[], f: fig('bt.tick.ttl') },
    { term: 'Option chain', plain: ['The option chain is fetched from the exchange and kept for ', CHAIN, '. If the next fetch fails, the rows run out and go blank. Here, the other five rows.'] as Seg[], f: fig('bt.chain.ttl') },
    { term: 'Fail closed', plain: 'Missing or unverified data is shown as missing, never filled with a value that looks right. Here, the quote board.', f: fig('bt.failclosed') },
    { term: 'Rate limits', plain: 'The exchange may refuse requests for a while; the rows then run out instead of showing old prices.', f: fig('bt.ratelimit') },
    { term: 'Local-first', plain: 'Market data, analysis, credentials and saved state stay on your own machine.', f: fig('bt.localfirst') },
    { term: 'Credentials', plain: 'Broker keys go into the operating system\'s credential store, not into files, the interface or messages between the parts.', f: fig('bt.creds') },
    { term: 'Loopback only', plain: 'The terminal\'s own services listen only on the machine itself.', f: fig('bt.loopback') },
    { term: 'History and alerts', plain: 'A history database keeps past prices; a small local store keeps alerts.', f: fig('bt.duckdb') },
    { term: 'Scope', plain: 'A research terminal: it does not place orders and is not financial advice.', f: fig('bt.scope') },
  ],
};
