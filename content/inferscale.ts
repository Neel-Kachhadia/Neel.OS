// Scene copy for InferScale. Every figure goes through part()/fig().
// The README presents this as a trade-off on small-sample development evidence, and FIFO stays the recommended default.
import { fig, part } from './index';
import type { Seg } from './artc';

const num = (id: string, text: string) => parseFloat(part(id, text).text.replace(/,/g, ''));

const ttftS = part('is.ttft', '442 ms'), ttftF = part('is.ttft', '471 ms');
const tputF = part('is.throughput', '258.23'), tputS = part('is.throughput', '218.07 tokens/s');
const gpF = part('is.goodput', '6.48'), gpS = part('is.goodput', '5.35 requests/s');
const rjF = part('is.rejections', '25'), rjTo = part('is.rejections', '43'), offers = part('is.rejections', '240 offers');
const setup = part('is.setup', 'TinyLlama-1.1B Chat Q4_K_M and an RTX 4060 Laptop GPU');
const DEV = 'Development · small sample';

export const isSimInput = {
  reject: { fifo: num('is.rejections', '25') / num('is.rejections', '240'), sawds: num('is.rejections', '43') / num('is.rejections', '240') },
  print: { fifo: num('is.throughput', '258.23'), sawds: num('is.throughput', '218.07') },
};

export const inferscale = {
  /** the painting's description (its alt text; [DRAFT] in COPY_REVIEW.md where new) */
  alt: 'Painted pressroom in 1950s Bombay: a cast-iron rotary press fills the right, a pressman at its handwheel. Six people queue across the floor, some with a short card marked CHAT, some with a long folded job. At the left hangs the front page it prints, its headline still empty.',
  caseNo: 'Case No. 2',
  question: ['The case of the', 'late first word'],
  sentence: 'InferScale decides which AI request the GPU serves next; one policy starts answers sooner but finishes fewer of them.',
  caption: ['Each policy orders the queue by its own rule. The share turned away and the length of the printed roll follow the measured pair below; the first word’s ticket shows the order only, not milliseconds. Measured on ', setup, '.'] as Seg[],
  verdict: ['Putting chat first got the first word out sooner.', 'The price: less printed, more turned away. Serving in order stays the default.'],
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
};
