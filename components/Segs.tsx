import type { Seg } from '@/content/artc';

/** Text with figures; each figure keeps its evidence id so tests can check it against the quote. */
export const Segs = ({ s }: { s: Seg[] }) => <>{s.map((x, i) => (typeof x === 'string' ? x : <span key={i} data-fig={x.id}>{x.text}</span>))}</>;

/** "Source ↗": opens the pinned README line in a new tab. */
export const Source = ({ f }: { f: { href: string; line: number; repo: string } }) => (
  <span className="source"><a href={f.href} target="_blank" rel="noopener noreferrer">{f.repo} README, line {f.line}<span aria-hidden="true"> &#8599;</span><span className="sr"> (opens in a new tab)</span></a></span>
);
