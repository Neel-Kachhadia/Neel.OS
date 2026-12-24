// Site-wide copy and links.
import { PROJECTS, fig } from './index';

// carried over from Neel's earlier site (main branch, neel-os CommandTerminal) — confirm before launch
export const links = {
  email: 'mailto:neel1234kachhadia@gmail.com',
  resume: '/resume', // the web résumé (no phone number)
  // the PDF is withheld until Neel supplies one without the phone number; set the path (e.g. '/resume.pdf') to show the Download PDF button
  resumePdf: '' as string,
  github: 'https://github.com/Neel-Kachhadia',
  linkedin: 'https://linkedin.com/in/neelkachhadia', // confirmed by Neel 2026-12-06 (the June 2026 résumé PDF links /in/neel-kachhadia)
};

/** The navbar on every screen (the film, /ledger, /resume): Cases ▾ · Ledger · Résumé · Contact, plus Effects in the film. */
export const NAV = [
  { key: 'ledger', label: 'Ledger', href: '/ledger' },
  { key: 'resume', label: 'Résumé', href: '/resume', wide: true },
  { key: 'contact', label: 'Contact', href: '/#contact', wide: true },
] as const;
export type NavAt = 'film' | 'ledger' | 'resume';

/** The two tickets on the poster: the film (the tram to Case No. 1) or the quick read (/ledger). Wording: Neel (2026-12-06). */
export const tickets = {
  ride: { big: 'Ride the tram', small: 'six cases', href: '/#artc' },
  ledger: { big: 'Open the ledger', small: 'the quick read', href: '/ledger' },
};

export const hero = {
  summary: 'Neel Kachhadia, a B.Tech student in Mumbai (2024–2028), builds backends that stay correct under load: schedulers, payment limits, market data. Every figure links to its source.',
};

/** Case order and numbers; ARTC is Case No. 1. */
// role is shown only where it differs from the billing ("Written, directed and built by Neel Kachhadia"), so it is never repeated
// Solo project: GitHub's contributor list for the repo has only Neel (checked 2026-11-05); KavachPay has four contributors.
// closed: the case's last line until its room is built. KavachPay, BharatTerminal and NeuroFin have no measured figures: they close on a design statement, labelled so.
export const CASES = [
  { slug: 'artc', no: 1, question: ['Who held up', 'request #4,812?'], sentence: '' },
  { slug: 'inferscale', no: 2, question: ['The case of the', 'late first word'], sentence: 'InferScale decides which AI request the GPU serves next; one policy starts answers sooner but finishes fewer of them.' },
  { slug: 'fleetright', no: 3, question: ['How many rooms', 'is just enough?'], sentence: 'FleetRight plans how many servers a service needs, and a separate checker refuses any plan that breaks the rules.' },
  { slug: 'kavachpay', no: 4, question: ['The overspending', 'agent'], sentence: 'KavachPay lets AI agents spend only inside signed limits, and every decision comes with a signed receipt.', role: 'A team project', closed: { f: fig('kp.bounded'), cls: 'Design guarantee · the README gives no load-test figure' } },
  { slug: 'bharatterminal', no: 5, question: ['The vanishing', 'data'], sentence: 'BharatTerminal is a desktop research terminal for Indian markets that keeps your data and keys on your own machine.', role: 'Solo project', closed: { f: fig('bt.failclosed'), cls: 'Design rule · no measured figures' } },
  { slug: 'neurofin', no: 6, question: ['Follow the', 'money'], sentence: 'NeuroFin sorts your spending, savings and goals and suggests what to do next.', role: 'Solo project',
    // "Follow the money": the README's answer is the behaviour of classifying each expense; the plain sentence says what follows from it in its own terms (lines 8-9)
    closed: { f: fig('nf.tax'), cls: 'Mechanism, as the README lists it · no measured figures', say: 'NeuroFin follows the money by sorting each expense into its kind, and builds its budgeting, saving and goal advice on that.' } },
].map((c) => ({ role: '', closed: undefined as { f: ReturnType<typeof fig>; cls: string; say?: string } | undefined, ...c, caseNo: `Case No. ${c.no}`, project: PROJECTS.find((p) => p.slug === c.slug)! }));

export const ending = { title: 'Case closed', deva: 'समाप्‍त' /* प्‍त with a zero-width joiner: Rozha One's own प्त ligature reads as ब at this size; the half form is the standard reading */, note: 'Thank you for investigating.' };
/** Neel's rule of 2026-12-19 (CLAUDE.md): the exact credit line for the people illustrations, on the credits and the /ledger colophon */
export const AI_CREDIT = 'Illustrations made with AI tools, art-directed by Neel Kachhadia';
// the end credits (C3): Neel on every case, KavachPay's team by part (git shortlog / GitHub contributors: only KavachPay has others)
export const roll = {
  /** J20: at the end of the ride, what the Stock Register is and why open it [DRAFT] */
  register: { say: 'The Stock Register lists every tool Neel used, each with the case and the README line that prove it.', link: 'Open the Stock Register' },
  lines: [
    "Every figure quoted from the projects' READMEs at pinned commits",
    'Lettering: Rozha One and Kalam (Indian Type Foundry), Mukta and Mukta Vaani (Ek Type), all SIL Open Font License 1.1',
    'Paintings: placeholders drawn in code',
    AI_CREDIT,
    // the opening film's recorded movement: both sources ask for these words (art/film-second/MOTION.md)
    'Movement in the opening film: the data used in this project was obtained from mocap.cs.cmu.edu; the database was created with funding from NSF EIA-0196217 · The 100STYLE Dataset - Ian Mason, CC BY 4.0',
    'Built with Next.js · WebGL · TypeScript',
  ],
  by: 'Written, directed and built by Neel Kachhadia',
};

// J08 / J09: the page that is not there (app/not-found.tsx): a lost tram ticket. [DRAFT] (COPY_REVIEW.md)
export const lost = {
  no: 'No. 404 · Dalal Street Tramways',
  title: 'Lost ticket',
  say: 'This ticket is punched for a stop the tram never makes. Take one of these instead.',
  go: [
    { href: '/', big: 'Back to the start', small: 'the film, from the poster' },
    { href: '/ledger', big: 'Open the ledger', small: 'every case on one page' },
    { href: '/contact', big: 'Contact', small: 'case closed: write to Neel' },
  ],
};
