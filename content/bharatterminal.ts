// Scene copy for BharatTerminal. The README gives no measured figure: every card and tag is a design statement, a typical
// cache time, or a stated limit, labelled so. Every price on the board is invented and says so.
import { fig, part } from './index';
import type { Seg } from './artc';
import { seconds, SPEED } from '@/lib/bharatterminal-sim';

const TICK = part('bt.tick.ttl', '15–60 s'), CHAIN = part('bt.chain.ttl', '15 s'), RULE = part('bt.failclosed', 'must not become plausible-looking values');
const DPAPI = part('bt.dpapi', 'Windows Credential Manager / DPAPI'), LIMIT = part('bt.ratelimit', 'may rate-limit');
const TTL = 'Design statement · a typical cache time, not a measurement';

export type BtState = 'live' | 'live-guess' | 'cut-wait' | 'cut-blank' | 'cut-guess' | 'limited-blank' | 'limited-guess' | 'back' | 'back-guess';

export const bharatterminal = {
  /** the painting's description (its alt text; [DRAFT] in COPY_REVIEW.md where new) */
  alt: 'Painted trading hall of a Bombay share bazaar by day, seen from a gallery: tall windows letting in shafts of daylight, slow ceiling fans, dust in the light. On the far wall a slate quote board in three panels lists six Bombay scrips by their old short names (TISCO, Bom. Dyeing, A.C.C., Tata Power, Bom. Burmah, Mahindra) with columns Prev, Last, Change and At, the prices chalked by hand; a hanging sign reads Bhav, Quotations, in rupees, and a brass plate under the middle panel says the prices are invented and not market data. One clerk on a ladder chalks a figure now and then. Below the board, inside a wooden rail, a crowd of brokers in white shirts, dhotis and Gandhi caps, a few in dark coats and caps, each with a small exchange badge, gather around three jobbers with their arms raised, signalling with their palms and fingers and calling out bids; after a deal they scribble on small pads, and torn slips litter the floor. Two clerks on a bench at the edge copy deals into small red books. Three traders talk quietly by the door. A brass-rimmed wall clock, a steel cupboard marked Records with a printed Bhav Copy pinned beside it (its prices invented and labelled so), and the feed\'s ticker machine under a glass dome on a pedestal. In the foreground, the gallery\'s desk with a folded paper and a coil of ticker tape.',
  caseNo: 'Case No. 5',
  question: ['The vanishing', 'data'],
  headline: 'Missing data stays missing',
  sentence: 'BharatTerminal is a desktop research terminal for Indian markets that keeps your data and keys on your own machine.',
  // no measured results exist: the house line says the prices are invented and what is below
  sim: 'A simulation of how BharatTerminal works. Every price is invented, not market data; what the README states is below.',
  role: 'Solo project',
  // the sim reads both times from the README cells: a tick is kept for the shortest of its range, the chain for its 15 s
  simInput: { tickTtl: seconds(fig('bt.tick.ttl').quote)[0], chainTtl: seconds(fig('bt.chain.ttl').quote)[0] },
  caption: [`Time runs ${SPEED} times faster and every price is invented. The README keeps the latest NIFTY tick for `, TICK, ' (here, the shortest) and an option chain for ', CHAIN, '. ', part('bt.scope', 'BharatTerminal does not place live broker orders and is not financial advice.')] as Seg[],
  // the brokers a visitor can call on (lib/cast-bt): the group's and each button's name, the sauda slip (an order
  // form), what each still frame shows, and the ending in the project's terms with a link to the case below. {scrip} {side} {qty}: the
  // visitor's order; {n} {total}: the broker's place along the ring
  cast: {
    group: 'Brokers in the ring: pick one to give him an order',
    label: 'Broker {n} of {total}: give him an order',
    slip: { title: 'Sauda slip', head: 'SAUDA', no: 'No.', scrip: 'Scrip', side: 'Buy or sell', buy: 'Buy', sell: 'Sell', qty: 'Quantity (shares)', give: 'Give the order', close: 'Close the slip', note: 'For show: prices invented, nothing is traded.' },
    start: 'The broker reads your slip: {side} {qty} {scrip}.',
    frames: ['He signals your order to the jobber: {side} {qty} {scrip}.', 'They shake on it, and the bench clerk enters it in his red book.', 'The board clerk chalks what the terminal is sent for {scrip}.'],
    captions: {
      feed: 'Your {side} of {qty} {scrip} came through the feed, so the board moved (prices invented).',
      sheet: 'Your {side} of {qty} {scrip} came in on the exchange’s sheet at its next fetch, so the board moved (prices invented).',
      'sheet-cut': 'The feed is cut, but {scrip} comes off the exchange’s sheet, which still arrives: your {side} of {qty} moved the board (prices invented).',
      blank: 'Your {side} of {qty} {scrip} was struck, but the feed is cut: the terminal never saw it, so the row stays blank.',
      guess: 'Your {side} of {qty} {scrip} was struck with the feed cut: the board shows only a guess, stamped GUESSED.',
      stale: 'Your {side} of {qty} {scrip} was struck, but the feed is cut: the board keeps its last price only until that price runs out.',
      refused: 'Your {side} of {qty} {scrip} was struck, but the exchange is refusing fetches: the row stays blank until one succeeds.',
      late: 'Your {side} of {qty} {scrip} was struck; the board clerk has not reached its row yet.',
    } as Record<string, string>,
    link: { href: '#bharatterminal-how', text: 'How it works ↓' },
    // [DRAFT] prototype-feel: the close-up of the broker's hand (COPY_REVIEW.md)
    panel: { text: 'The hand says it all: {palm} to {side}, {fingers} for {qty} {scrip}.', in: 'palm in', out: 'palm out', fingers: ['one finger', 'two fingers', 'three fingers', 'four fingers'] },
  },
  controls: { mode: 'When a price runs out', cut: 'Cut the feed', restore: 'Restore the feed', limit: 'Exchange rate-limits' },
  modes: { blank: 'Leave it blank (BharatTerminal)', guess: 'Guess a price' },
  live: {
    live: ['The feed is live. The top row is chalked up by hand from the ticks, and the other rows are fetched again before their time runs out. Every price here is invented.'] as Seg[],
    'live-guess': ['Guessing is on, but nothing has run out yet: every price on the board still came from a source.'] as Seg[],
    'cut-wait': ['The feed is cut. The top row’s last prices stay up only until their time runs out; then the clerk wipes them off.'] as Seg[],
    'cut-blank': ['The feed is cut and its last prices have run out, so the top row is blank. Nothing is guessed in their place.'] as Seg[],
    'cut-guess': ['The feed is cut and its last prices have run out. The board now shows guesses that look like prices, each stamped GUESSED. This is what BharatTerminal\'s rule forbids.'] as Seg[],
    'limited-blank': ['The exchange is refusing option-chain requests. The board’s other rows ran out and stay blank until a request succeeds.'] as Seg[],
    'limited-guess': ['The exchange is refusing option-chain requests. The board’s other rows ran out, and the board fills them with guesses, each stamped GUESSED.'] as Seg[],
    back: ['The feed is back. Real prices fill the blanks.'] as Seg[],
    'back-guess': ['The feed is back. Real prices replace the guesses, which had drifted from them.'] as Seg[],
  } satisfies Record<BtState, Seg[]>,
  verdict: ['When the feed went quiet, the board went blank: no price was guessed.', 'Missing data stayed missing, and the keys never left the machine.'],

  tags: {
    rule: { anchor: 'tag.board', for: 'quotes', kind: 'tag' as const, show: 'calm', lines: [RULE, 'a price that has run out', 'is left blank'] as Seg[] },
    blank: { anchor: 'tag.board', for: 'quotes', kind: 'stamp' as const, show: 'blank', lines: ['Left blank', 'the price ran out', 'not guessed'] as Seg[] },
    guessed: { anchor: 'tag.board', for: 'quotes', kind: 'stamp' as const, show: 'guessed', lines: ['Guessed', 'plausible-looking values', 'what the rule forbids'] as Seg[] },
    tick: { anchor: 'tag.ticker', for: 'ticker', kind: 'tag' as const, show: 'feed-live', lines: [TICK, 'each NIFTY tick is kept,', 'then dropped, not reprinted'] as Seg[] },
    cut: { anchor: 'tag.ticker', for: 'ticker', kind: 'stamp' as const, show: 'feed-cut', lines: ['Feed cut', 'no new ticks', [TICK, ', then gone']] as (Seg | Seg[])[] },
    chain: { anchor: 'tag.clock', for: 'wallclock', kind: 'tag' as const, show: 'chain-ok', lines: [CHAIN, 'the option chain is kept,', 'then fetched again'] as Seg[] },
    limited: { anchor: 'tag.clock', for: 'wallclock', kind: 'stamp' as const, show: 'chain-limited', lines: ['Refused', ['the exchange ', LIMIT], 'rows run out'] as (Seg | Seg[])[] },
    keys: { anchor: 'tag.almirah', for: 'almirah', kind: 'tag' as const, show: 'any', lines: [part('bt.localfirst', 'remain on the user\'s machine'), 'keys locked in', DPAPI] as Seg[] },
  },
  // design statements only, each labelled so
  cards: [
    { say: 'Left blank, not guessed', big: RULE, label: ['when a price runs out and no new one comes, the board shows nothing rather than a price that looks right'] as Seg[], cls: 'Design rule · no measured figures' },
    { big: TICK, label: ['how long the latest NIFTY tick is kept before it is dropped'] as Seg[], cls: TTL },
    { big: CHAIN, label: ['how long a fetched option chain is kept before it is fetched again'] as Seg[], cls: TTL },
    { say: 'Keys stay on your machine', big: DPAPI, label: ['broker and API keys are kept in the operating system\'s own store, ', part('bt.creds.not', 'not intended to be'), ' passed through the interface'] as Seg[], cls: 'Design statement' },
  ],
  how: [
    { term: 'The feed', plain: 'Live NIFTY prices arrive over one connection into a short-lived local cache. Here, the ticker machine.', f: fig('bt.feed') },
    { term: 'Tick cache', plain: ['The latest NIFTY tick is kept for ', TICK, ', then dropped; it is never shown again as if it were new.'] as Seg[], f: fig('bt.tick.ttl') },
    { term: 'Option chain', plain: ['The option chain is fetched from the exchange and kept for ', CHAIN, '. If the next fetch fails, the rows run out and go blank. Here, the clock.'] as Seg[], f: fig('bt.chain.ttl') },
    { term: 'Fail closed', plain: 'Missing or unverified data is shown as missing, never filled with a value that looks right. Here, the quote board.', f: fig('bt.failclosed') },
    { term: 'Rate limits', plain: 'The exchange may refuse requests for a while; the rows then run out instead of showing old prices.', f: fig('bt.ratelimit') },
    { term: 'Local-first', plain: 'Market data, analysis, credentials and saved state stay on your own machine. Here, the steel cupboard.', f: fig('bt.localfirst') },
    { term: 'Credentials', plain: 'Broker keys go into the operating system\'s credential store, not into files, the interface or messages between the parts.', f: fig('bt.creds') },
    { term: 'Loopback only', plain: 'The terminal\'s own services listen only on the machine itself.', f: fig('bt.loopback') },
    { term: 'History and alerts', plain: 'A history database keeps past prices; a small local store keeps alerts.', f: fig('bt.duckdb') },
    { term: 'Scope', plain: 'A research terminal: it does not place orders and is not financial advice.', f: fig('bt.scope') },
  ],
  objects: {
    quotes: { label: 'Quote board', text: 'The quote board, X-rayed: the back office behind it. One slot per price, each slip marked with how long it may be kept. When a slip runs out and no new one comes, its slot stays empty and the board shows nothing. Under "Guess a price", empty slots get a made-up slip, stamped GUESSED.' },
    ticker: { label: 'Ticker machine', text: 'The ticker machine, opened: its type wheel prints each NIFTY tick onto the tape, and each tick is marked with how long it may be kept. A tick past its time is torn off, never printed again.' },
    wallclock: { label: 'Exchange clock', text: 'The clock\'s movement: a wheel that turns once for each option-chain fetch. When the exchange refuses a fetch, the wheel runs down and the option rows go blank.' },
    almirah: { label: 'Steel cupboard', text: 'The steel cupboard, X-rayed: three drawers for the three local stores (live prices, history, alerts) and a locked box for the broker keys. Nothing in it leaves the room.' },
  },
};
