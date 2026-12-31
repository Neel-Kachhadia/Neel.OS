// Who Neel is, once: the open ledger on the first page, /ledger and /resume all read from here (Neel's own facts, 2026-12-31).
// The two numbers come from content/evidence.json; nothing else here is a figure of the projects.
import { part, PROJECTS } from './index';
import { links } from './site';

export const NAME = 'Neel Kachhadia', ROLE = 'Backend and AI engineer, Mumbai', PROMISE = 'Builds backends that stay correct under load.';
export const ABOUT = 'B.Tech student in Mumbai, backend and AI engineer. I build backends that stay correct under load.';

export const EXPERIENCE = { what: 'Software Development Intern', where: 'Infotech Financials', when: 'June to August 2026' };
export const EDUCATION = { what: 'B.Tech, Electronics and Telecommunication', where: 'Dwarkadas J. Sanghvi College of Engineering, Mumbai', when: '2024 to 2028' };
export const ACHIEVEMENTS = [
  { what: 'Top 300 of 10,000+ entries from 115 countries', where: 'Amazon 10,000 AI Ideas Challenge, as a team with NeuroFin' },
  { what: 'Shipped a full-stack AI product among 3,000+ participants', where: 'Mumbai Hacks 2024' },
];

const ok = part('artc.soak.ok', '900,000 of 900,000'), p99 = part('artc.soak.p99', '1.732 ms'), refused = part('fr.mutations', '360/360');
/** The two proven numbers: the figure in words, what it says, and the README line it comes from. */
export const PROOF = [
  { big: ok.text, f: ok, also: p99, project: 'ARTC', slug: 'artc', over: 'Requests ARTC answered in a one-hour run. Slowest 1 in 100: 1.732 ms.', say: 'requests answered in a one-hour run. Slowest 1 in 100: 1.732 ms.' },
  { big: '360 of 360', f: refused, also: null, project: 'FleetRight', slug: 'fleetright', over: 'Corrupted plans that FleetRight’s own checker refused.', say: 'corrupted plans refused by FleetRight’s own checker.' },
];

/** What each project does, in plain words (the menu's boards and the ledger's lines). */
const DOES: Record<string, string> = {
  artc: 'Sends a slow request to a second server and keeps the first answer.',
  inferscale: 'Decides which AI request the graphics card serves next.',
  fleetright: 'Finds the fewest servers that are enough, and checks the plan twice.',
  kavachpay: 'Lets AI agents pay, but never past a signed limit.',
  bharatterminal: 'Shows Indian market data, and leaves a gap when data is missing.',
  neurofin: 'Sorts spending, savings and goals, and suggests what to do next.',
};
/** The same in a few words, for the menu's narrow boards. */
const SHORT: Record<string, string> = {
  artc: 'routes around a slow server', inferscale: 'picks the next AI request', fleetright: 'plans just enough servers',
  kavachpay: 'keeps AI payments inside a limit', bharatterminal: 'shows missing data as missing', neurofin: 'sorts money and plans ahead',
};
/** Solo, or whose work it is: said the same way everywhere. */
export const WHO: Record<string, string> = {
  artc: 'Solo project', inferscale: 'Solo project', fleetright: 'Solo project', bharatterminal: 'Solo project',
  kavachpay: 'Built by a team of four', neurofin: 'Team entry, Amazon 10,000 AI Ideas Challenge',
};
export const PROJECT_LINES = PROJECTS.map((p) => ({ slug: p.slug, name: p.repo, does: DOES[p.slug], short: SHORT[p.slug], who: WHO[p.slug], href: `/#${p.slug}`, repo: `${links.github}/${p.repo}` }));

export const LANGUAGES = ['Python', 'C++', 'C', 'TypeScript', 'JavaScript', 'Java', 'Rust', 'SQL'];
export const SKILLS = ['FastAPI', 'Node.js', 'gRPC', 'React', 'CUDA', 'PostgreSQL', 'DynamoDB', 'ClickHouse', 'DuckDB', 'Redis', 'AWS', 'Docker', 'Kubernetes', 'CI/CD', 'LangGraph', 'Amazon Bedrock', 'fuzzing', 'mutation testing', 'sanitizers', 'soak and fault-injection tests'];
export const CONTACT = [
  { label: 'Email', text: links.email.replace('mailto:', ''), href: links.email },
  { label: 'LinkedIn', text: 'linkedin.com/in/neelkachhadia', href: links.linkedin },
  { label: 'GitHub', text: 'github.com/Neel-Kachhadia', href: links.github },
];

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://neelkachhadia.vercel.app';
/** "Copy this page as text": the whole ledger, plain, for an email or an applicant system. */
export const asText = () => [
  NAME, ROLE, PROMISE, '',
  'EXPERIENCE', `${EXPERIENCE.what}, ${EXPERIENCE.where}, ${EXPERIENCE.when}`, '',
  'EDUCATION', `${EDUCATION.what}, ${EDUCATION.where}, ${EDUCATION.when}`, '',
  'ACHIEVEMENTS', ...ACHIEVEMENTS.map((a) => `- ${a.what}, ${a.where}`), '',
  'PROVEN NUMBERS', ...PROOF.map((p) => `- ${p.project}: ${p.big} ${p.say} Source: ${p.f.href}`), '',
  'PROJECTS', ...PROJECT_LINES.map((p) => `- ${p.name}: ${p.does} ${p.who}. ${p.repo}`), '',
  `LANGUAGES: ${LANGUAGES.join(', ')}`, `SKILLS: ${SKILLS.join(', ')}`, '',
  'CONTACT', ...CONTACT.map((c) => `${c.label}: ${c.href.replace('mailto:', '')}`), `Résumé: ${SITE}/resume`,
].join('\n');
