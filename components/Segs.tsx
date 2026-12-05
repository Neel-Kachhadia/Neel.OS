import type { Seg } from '@/content/artc';
import { plain } from '@/content/index';

/** Text with figures; each figure keeps its evidence id so tests can check it against the quote. */
export const Segs = ({ s }: { s: Seg[] }) => <>{s.map((x, i) => (typeof x === 'string' ? x : <span key={i} data-fig={x.id}>{x.text}</span>))}</>;

/** "Source ↗": opens the pinned README line in a new tab; hover or focus shows the line itself. */
export const Source = ({ f }: { f: { href: string; line: number; quote: string; repo: string; cols?: { line: number; quote: string } } }) => (
  <span className="source">
    <a href={f.href} target="_blank" rel="noopener noreferrer">Source<span aria-hidden="true"> &#8599;</span><span className="sr"> (opens {f.repo} README line {f.line} in a new tab)</span></a>
    <span className="srcline" aria-hidden="true"><b>{f.repo} README, line {f.line}</b>{f.cols && <i>{plain(f.cols.quote)} (column heading, line {f.cols.line})</i>}{plain(f.quote)}</span>
  </span>
);
