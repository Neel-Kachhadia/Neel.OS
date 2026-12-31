// Who Neel is, once: the open ledger on the first page, /ledger and /resume all read from here (Neel's own facts, 2026-12-31).
// The two numbers come from content/evidence.json; nothing else here is a figure of the projects.
import { fig, part, PROJECTS } from './index';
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

const soak = part('is.soak', '2,462 offers'), clean = part('is.soak', 'zero invariant or hard-capacity violations');
/** The résumé's three lines per project: what is hard about it (in plain words, `f`: the README line that says so), what it is built
 *  with (`from`: the README or manifest lines that name each part) and its strongest measured number. KavachPay, BharatTerminal and
 *  NeuroFin publish no measured figure, so they show none. */
const H = (hard: string, f: string, built: string, from: string[], proof?: { big: string; f: { id: string; href: string }; say: string }) => ({ hard, f: fig(f), built, from: from.map((id) => fig(id)), proof });
export const DETAIL: Record<string, ReturnType<typeof H>> = {
  artc: H('Asking a second server without flooding it: at most two tries at once and three in all.', 'artc.attempts', 'C++23, gRPC, CMake, Docker Compose', ['st.cpp.artc', 'st.grpc.artc', 'st.cmake.artc', 'st.docker.artc'], PROOF[0]),
  inferscale: H('Letting short chats go first on one graphics card without leaving the long jobs waiting forever.', 'is.sawds', 'C++20, CUDA 13, llama.cpp, CMake', ['st.cpp.is', 'st.cuda.is', 'st.llama.is'], { big: '2,462 requests', f: soak, say: `offered in a 20.26-minute run, with ${clean.text}.` }),
  fleetright: H('Keeping every service up when a machine fails, at a lower cost, and having a second, separately written checker agree.', 'fr.plans', 'C++20, Python, FastAPI, PostgreSQL, Kubernetes, Docker', ['st.cpp.fr', 'st.py.fr', 'st.fastapi.fr', 'st.pg.fr', 'st.k8s.fr', 'st.docker.fr'], PROOF[1]),
  kavachpay: H('Stopping agents that pay at the same moment from spending the same money twice.', 'kp.doublespend', 'Next.js 15, React 19, TypeScript, DynamoDB, KMS, Razorpay', ['st.next.kp', 'st.react.kp', 'st.ts.kp', 'st.aws.kp', 'st.razorpay.kp']),
  bharatterminal: H('Never letting a missing price turn into one that looks real.', 'bt.failclosed', 'Rust, Tauri v2, React 18, TypeScript, Python, FastAPI, Redis, DuckDB', ['st.rust.bt', 'bt.shell', 'st.react.bt', 'st.fastapi.bt', 'st.redis.bt', 'st.duckdb.bt']),
  neurofin: H('Bringing several AI agents, each with its own role, together in one plan for budget, savings and goals.', 'nf.agents', 'React, Express, Python, LangGraph, Redis', ['st.react.nf', 'st.express.nf', 'st.py.nf', 'st.langgraph.nf', 'st.redis.nf']),
};
/** Neel's own part of a team project, where the README or git history says it. */
export const MINE: Record<string, string> = { kavachpay: 'interface and experience layer, voice-to-mandate extraction service' };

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
  'PROJECTS', ...PROJECT_LINES.map((p) => `- ${p.name}: ${p.does} ${p.who}. ${p.repo}\n  What is hard: ${DETAIL[p.slug].hard}\n  Built with: ${DETAIL[p.slug].built}`), '',
  `LANGUAGES: ${LANGUAGES.join(', ')}`, `SKILLS: ${SKILLS.join(', ')}`, '',
  'CONTACT', ...CONTACT.map((c) => `${c.label}: ${c.href.replace('mailto:', '')}`), `Résumé: ${SITE}/resume`,
].join('\n');
