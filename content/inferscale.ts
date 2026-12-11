// Scene copy for InferScale. Every figure goes through part()/fig().
// The README presents this as a trade-off on small-sample development evidence, and FIFO stays the recommended default.
import { fig, part } from './index';
import type { Seg } from './artc';

const num = (id: string, text: string) => parseFloat(part(id, text).text.replace(/,/g, ''));

const ttftS = part('is.ttft', '442 ms'), ttftF = part('is.ttft', '471 ms');
const tputF = part('is.throughput', '258.23'), tputS = part('is.throughput', '218.07 tokens/s');
const gpF = part('is.goodput', '6.48'), gpS = part('is.goodput', '5.35 requests/s');
const rjF = part('is.rejections', '25'), rjTo = part('is.rejections', '43'), rjS = part('is.rejections', '43 per 240 offers'), offers = part('is.rejections', '240 offers');
const setup = part('is.setup', 'TinyLlama-1.1B Chat Q4_K_M and an RTX 4060 Laptop GPU');
const DEV = 'Development · small sample';

export const isSimInput = {
  reject: { fifo: num('is.rejections', '25') / num('is.rejections', '240'), sawds: num('is.rejections', '43') / num('is.rejections', '240') },
};

export const inferscale = {
  /** the painting's description (its alt text; [DRAFT] in COPY_REVIEW.md where new) */
  alt: 'Painted newsroom: a copy desk with a rack marked CHAT and BATCH, a teleprinter printing four lines of copy at once, a "held over" basket, and an edition board with a clock on the back wall. In the foreground, the night editor\'s desk with a typewriter and a spike.',
  caseNo: 'Case No. 2',
  question: ['The case of the', 'late first word'],
  headline: 'First word sooner, at a cost',
  sentence: 'InferScale decides which AI request the GPU serves next; one policy starts answers sooner but finishes fewer of them.',
  sim: 'A simulation of how InferScale works. Real results below.',
  caption: ['Time on screen is compressed. Each policy orders the queue by its own rule and turns away its measured share of requests. Print speed is the same in both, so the measured drop in output shows only in the figures. Measured on ', setup, '.'] as Seg[],
  // the two policies, as the segmented control names them, and SA-WDS in plain words beside it
  policies: { fifo: ['In order', 'FIFO'] as [string, string], sawds: ['Chat first', 'SA-WDS scheduler'] as [string, string] },
  note: 'Chat first gives chat requests more turns at the teleprinter than long batch jobs. A batch job that has waited long enough moves up, so it is never stuck forever, and a request close to its deadline is hurried along.',
  live: {
    fifo: ['In order. Every request waits its turn, so a chat request can sit behind a long batch job.'] as Seg[],
    sawds: ['Chat first. Chat requests go ahead of batch jobs in the queue, and more requests are turned away.'] as Seg[],
  },
  verdict: ['Putting chat first got the first word out sooner.', 'The price: less printed, more turned away. Serving in order stays the default.'],
  // tags in the X-ray, by policy; `for` is the object that reveals them
  tags: {
    ttftF: { anchor: 'tag.ttft', for: 'rack', kind: 'stamp' as const, show: 'fifo', lines: [ttftF, 'slowest 1 in 100 chat requests', 'wait for the first word', 'development, small sample'] as Seg[] },
    ttftS: { anchor: 'tag.ttft', for: 'rack', kind: 'stamp' as const, show: 'sawds', lines: [ttftS, 'slowest 1 in 100 chat requests', 'wait for the first word', 'development, small sample'] as Seg[] },
    tputF: { anchor: 'tag.tput', for: 'press', kind: 'tag' as const, show: 'fifo', lines: [[tputF, ' tokens/s'] as Seg[], 'printed, in order'] as (Seg | Seg[])[] },
    tputS: { anchor: 'tag.tput', for: 'press', kind: 'tag' as const, show: 'sawds', lines: [tputS, 'printed, chat first'] as Seg[] },
    rejF: { anchor: 'tag.reject', for: 'tray', kind: 'tag' as const, show: 'fifo', lines: [rjF, ['turned away per ', offers] as Seg[]] as (Seg | Seg[])[] },
    rejS: { anchor: 'tag.reject', for: 'tray', kind: 'tag' as const, show: 'sawds', lines: [rjS, 'turned away'] as Seg[] },
    paper: { anchor: 'tag.paper', for: 'board', kind: 'stamp' as const, show: 'any', lines: [part('is.default', 'FIFO remains'), part('is.default', 'the recommended default.'), 'InferScale README, line 18'] as Seg[] },
  },
  // one pair per card: in order -> chat first, on the same README line
  pair: ['In order', 'Chat first'] as [string, string],
  cards: [
    { from: ttftF, big: ttftS, label: ['wait for the first word, slowest 1 in 100 chat requests'] as Seg[], tech: 'mean p99 time to first token (TTFT)', cls: DEV },
    { from: tputF, big: tputS, label: ['printed, all requests'] as Seg[], tech: 'throughput', cls: DEV },
    { from: gpF, big: gpS, label: ['finished within their deadline, on average'] as Seg[], tech: 'goodput (mean)', cls: DEV },
    { from: rjF, big: rjTo, label: ['turned away per ', offers] as Seg[], tech: 'admission rejections', cls: DEV },
  ],
  how: [
    { term: 'Inference runtime', plain: 'The program that takes requests for an AI model and decides how the one GPU spends its time on them.', f: fig('is.what') },
    { term: 'FIFO', plain: 'First in, first out: requests are served in the order they arrive.', f: fig('is.fifo') },
    { term: 'SA-WDS', plain: 'A scheduler that gives chat requests more turns than batch jobs, lets waiting work move up over time, and hurries requests near their deadline.', f: fig('is.sawds') },
    { term: 'Time to first token (TTFT)', plain: 'How long until the first word of an answer appears; p99 is the wait the slowest 1 in 100 requests exceed.', f: fig('is.ttft') },
    { term: 'Goodput', plain: 'Requests finished within their deadline, per second.', f: fig('is.goodput') },
    { term: 'Chunked prefill', plain: 'A long prompt is read in slices, so the scheduler can step in between slices.', f: fig('is.chunked') },
    { term: 'Development evidence', plain: 'Small-sample measurements on one laptop GPU, not release-grade estimates.', f: fig('is.tradeoff') },
  ],
  objects: {
    press: { label: 'Teleprinter', text: 'The teleprinter, X-rayed: one print head on one carriage serves all four lines, as one GPU serves every request.' },
    rack: { label: 'Copy desk', text: 'The copy desk, X-rayed: requests wait in two rows, chat and batch, and the scale beside the rack weighs whose turn comes next.' },
    tray: { label: 'Held-over basket', text: 'The held-over basket: requests turned away when the room is full.' },
    board: { label: 'Edition board', text: 'The edition board and the day\'s front page: under the lamp the front page shows the README\'s own line on which policy to use.' },
  },
};
