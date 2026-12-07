import evidence from './evidence.json';

export type Figure = (typeof evidence.figures)[number] & { href: string };

const href = (repo: string, line: number, file?: string) => {
  const pin = evidence.repos[repo as keyof typeof evidence.repos];
  return `https://github.com/${evidence.owner}/${repo}/blob/${pin.sha}/${file ?? pin.file}?plain=1#L${line}`;
};

/** A README line as readers see it: no markdown emphasis, code ticks, link syntax or table pipes. */
export const plain = (md: string) => md
  .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/(\*\*|__)(.+?)\1/g, '$2').replace(/`([^`]*)`/g, '$1')
  .replace(/^\s*\|\s*|\s*\|\s*$/g, '').replace(/\s*\|\s*/g, ' · ');

/** Every figure on the site goes through this; an unknown id fails the build. */
export function fig(id: string): Figure {
  const f = evidence.figures.find((x) => x.id === id);
  if (!f) throw new Error(`content: unknown figure "${id}"`);
  return { ...f, href: href(f.repo, f.line, 'file' in f ? (f.file as string) : undefined) };
}

/** A figure shown in part: the text must appear verbatim in the quote as read (markdown stripped) (fails the build otherwise). */
export function part(id: string, text: string) {
  const f = fig(id);
  if (!plain(f.quote).includes(text)) throw new Error(`content: "${text}" is not in the quote of "${id}"`);
  return { ...f, text };
}

/** Source: `git shortlog -sne HEAD` and per-author file history at each pinned commit (checked 2026-11-04). */
export type Credit = { name: string; part: string };

export const PROJECTS = [
  { slug: 'artc', repo: 'ARTC', what: fig('artc.what'), credits: [] as Credit[] },
  { slug: 'inferscale', repo: 'InferScale', what: fig('is.what'), credits: [] as Credit[] },
  { slug: 'fleetright', repo: 'FleetRight', what: fig('fr.what'), credits: [] as Credit[] },
  {
    slug: 'kavachpay', repo: 'KavachPay', what: fig('kp.what'),
    credits: [
      { name: 'Neel Kachhadia', part: 'interface and experience layer; voice-to-mandate extraction service' },
      { name: 'Arnav Bhandari', part: 'authorization core, Attack Lab scenario isolation, child mandates' },
      { name: 'NASHG80', part: 'Razorpay payments layer' },
      { name: 'Kalp Rambhia', part: 'dashboard, Mandate Studio, Attack Lab page' },
    ],
  },
  { slug: 'bharatterminal', repo: 'BharatTerminal', what: fig('bt.what'), credits: [] as Credit[] },
  { slug: 'neurofin', repo: 'NeuroFin', what: fig('nf.what'), credits: [] as Credit[] },
];
