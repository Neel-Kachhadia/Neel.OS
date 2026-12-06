// Scene copy for BharatTerminal. The README gives no measured figure: every card and tag is a design statement, a typical
// cache time, or a stated limit, labelled so. Every price on the board is invented and says so. Drafts are marked and must be rewritten by Neel.
import { fig, part } from './index';
import type { Seg } from './artc';
import { seconds, SPEED } from '@/lib/bharatterminal-sim';

const TICK = part('bt.tick.ttl', '15–60 s'), CHAIN = part('bt.chain.ttl', '15 s'), RULE = part('bt.failclosed', 'must not become plausible-looking values');
const DPAPI = part('bt.dpapi', 'Windows Credential Manager / DPAPI'), LIMIT = part('bt.ratelimit', 'may rate-limit');
const TTL = 'Design statement · a typical cache time, not a measurement';

export type BtState = 'live' | 'live-guess' | 'cut-wait' | 'cut-blank' | 'cut-guess' | 'limited-blank' | 'limited-guess' | 'back' | 'back-guess';

export const bharatterminal = {
  caseNo: 'Case No. 5',
  question: ['The vanishing', 'data'], questionDraft: true,
  headline: 'Missing data stays missing', headlineDraft: true,
  sentence: 'BharatTerminal is a desktop research terminal for Indian markets that keeps your data and keys on your own machine.', sentenceDraft: true,
  // no measured results exist: the house line says the prices are invented and what is below
  sim: 'A simulation of how BharatTerminal works. Every price is invented, not market data; what the README states is below.',
  role: 'Solo project',
  // the sim reads both times from the README cells: a tick is kept for the longest of its range, the chain for its 15 s
  simInput: { tickTtl: seconds(fig('bt.tick.ttl').quote)[1], chainTtl: seconds(fig('bt.chain.ttl').quote)[0] },
  caption: [`Time on screen runs ${SPEED} times faster, and every price on the board is invented. The README keeps the latest NIFTY tick for `, TICK, ' (here, the longest of that) and a fetched option chain for ', CHAIN, '. ', part('bt.scope', 'BharatTerminal does not place live broker orders and is not financial advice.'), ' ', part('bt.delayed', 'Market data may be delayed, incomplete, unavailable, or affected by upstream providers.')] as Seg[], captionDraft: true,
  controls: { mode: 'When a price runs out', cut: 'Cut the feed', restore: 'Restore the feed', limit: 'Exchange rate-limits' },
  modes: { blank: 'Leave it blank (BharatTerminal)', guess: 'Guess a price' },
  live: {
    live: ['The feed is live. Each NIFTY price is chalked up as its tick arrives, and the option rows are fetched again as their time runs out. Every price here is invented.'] as Seg[],
    'live-guess': ['Guessing is on, but nothing has run out yet: every price on the board still came from a source.'] as Seg[],
    'cut-wait': ['The feed is cut. The last NIFTY prices stay up only until their time runs out; then they are wiped.'] as Seg[],
    'cut-blank': ['The feed is cut and its last prices have run out, so the NIFTY row is blank. Nothing is guessed in their place.'] as Seg[],
    'cut-guess': ['The feed is cut and its last prices have run out. The board now shows guesses that look like prices, each stamped GUESSED. This is what BharatTerminal\'s rule forbids.'] as Seg[],
    'limited-blank': ['The exchange is refusing option-chain requests. The option rows ran out and stay blank until a request succeeds.'] as Seg[],
    'limited-guess': ['The exchange is refusing option-chain requests. The option rows ran out, and the board fills them with guesses, each stamped GUESSED.'] as Seg[],
    back: ['The feed is back. Real prices fill the blanks.'] as Seg[],
    'back-guess': ['The feed is back. Real prices replace the guesses, which had drifted from them.'] as Seg[],
  } satisfies Record<BtState, Seg[]>,
  verdict: ['When the feed went quiet, the board went blank: no price was guessed.', 'Missing data stayed missing, and the keys never left the machine.'], verdictDraft: true,
  // written for this room; Neel rewrites them (COPY_REVIEW.md, Case No. 5)
  tagsDraft: true, cardsDraft: true, howDraft: true, objectsDraft: true,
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
