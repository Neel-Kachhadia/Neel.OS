// The Ledger (/ledger, the quick read) and the Stock Register (the film, after Case No. 6): one source for both.
// Tools: only what the six repos prove at their pinned commits (content/evidence.json, class "stack": a README line or a
// dependency manifest). Neel's tiers (2026-12-06): Core first, then Also used; FAISS, Weaviate, TensorFlow and MongoDB left out
// (dependency files only). KavachPay is a team project: its tools here are Neel's layer; the team's own are listed apart.
import evidence from './evidence.json';
import { fig, PROJECTS, type Figure } from './index';
import { CASES } from './site';
import { resume } from './resume';
import { artc } from './artc';
import { inferscale } from './inferscale';
import { fleetright } from './fleetright';
import { kavachpay } from './kavachpay';
import { bharatterminal } from './bharatterminal';
import { neurofin } from './neurofin';

export type Tool = { name: string; ids: string[] };
export type Group = { name: string; core: Tool[]; also: Tool[] };

const t = (name: string, ...ids: string[]): Tool => ({ name, ids });

export const TOOLKIT: Group[] = [
  { name: 'Languages',
    core: [t('C++', 'st.cpp.artc', 'st.cpp.is', 'st.cpp.fr'), t('Python', 'st.py.fr', 'st.py.bt', 'st.py.nf'), t('TypeScript', 'st.ts.kp', 'st.ts.bt'), t('Rust', 'st.rust.bt')],
    also: [t('JavaScript', 'st.js.nf')] },
  { name: 'Backend and data',
    core: [t('gRPC / Protobuf', 'st.grpc.artc', 'st.proto.fr'), t('FastAPI', 'st.fastapi.fr', 'st.fastapi.bt'), t('PostgreSQL', 'st.pg.fr'), t('Redis', 'st.redis.bt', 'st.redis.nf')],
    also: [t('Node.js and Express', 'st.express.nf'), t('Flask', 'st.flask.nf'), t('DuckDB', 'st.duckdb.bt'), t('SQLite', 'st.sqlite.bt'), t('WebSocket', 'st.ws.bt'), t('Boost', 'st.boost.is')] },
  { name: 'AI and agents',
    core: [t('LangGraph', 'st.langgraph.nf'), t('llama.cpp / CUDA', 'st.llama.is', 'st.cuda.is')],
    also: [t('Gemini and Groq Whisper (voice-to-mandate)', 'st.voice.kp'), t('OpenAI API', 'st.openai.nf'), t('scikit-learn', 'st.sklearn.bt'), t('XGBoost', 'st.xgboost.bt'), t('LightGBM', 'st.lightgbm.bt')] },
  { name: 'Frontend and graphics',
    core: [t('React', 'st.react.kp', 'st.react.bt', 'st.react.nf'), t('Next.js', 'st.next.kp')],
    also: [t('Three.js / React Three Fiber', 'st.three.kp', 'st.r3f.kp'), t('GSAP', 'st.gsap.kp', 'st.gsap.nf'), t('Tailwind CSS', 'st.tw.kp', 'st.tw.nf'), t('Vite', 'st.vite.bt', 'st.vite.nf'), t('Tauri', 'st.tauri.bt'), t('Recharts', 'st.recharts.nf'), t('Plotly', 'st.plotly.bt')] },
  { name: 'Infra',
    core: [t('Docker', 'st.docker.artc', 'st.docker.fr'), t('Kubernetes', 'st.k8s.fr')],
    also: [t('CMake', 'st.cmake.artc', 'st.cmake.is', 'st.cmake.fr'), t('Linux', 'st.linux.artc'), t('GoogleTest', 'st.gtest.fr', 'st.gtest.is'), t('pytest', 'st.pytest.fr', 'st.pytest.bt')] },
];
/** KavachPay's other layers, built by the rest of the team (credits: content/index.ts); never listed as Neel's. */
export const TEAM: Tool[] = [t('AWS (Lambda, KMS, Cognito, CDK)', 'st.aws.kp'), t('DynamoDB', 'st.dynamo.kp'), t('Razorpay', 'st.razorpay.kp')];

const ORDER = CASES.map((c) => c.project.repo);
/** A tool's proofs, one per case in case order (the first proof of each repo); each is a stack entry with its source link. */
export function proofs(tool: Tool): (Figure & { slug: string })[] {
  const fs = tool.ids.map((id) => { const f = fig(id); if (f.class !== 'stack') throw new Error(`ledger: ${id} is not a stack entry`); return f; });
  const seen = new Set<string>();
  return fs.filter((f) => !seen.has(f.repo) && seen.add(f.repo)).sort((a, b) => ORDER.indexOf(a.repo) - ORDER.indexOf(b.repo))
    .map((f) => ({ ...f, slug: PROJECTS.find((p) => p.repo === f.repo)!.slug }));
}
/** Where a proof sits, as readers name it: "README line 3" or "package.json line 84"; short: "README L3". */
const fname = (f: Figure) => ('file' in f && f.file ? String(f.file).split('/').pop()! : 'README');
export const where = (f: Figure) => `${fname(f)} line ${f.line}`;
export const short = (f: Figure) => `${fname(f)} L${f.line}`;

const ROOMS = { artc, inferscale, fleetright, kavachpay, bharatterminal, neurofin } as Record<string, { headline: string; sentence: string }>;
/** One card per case: the room's plain line and its strongest sourced figure, labelled with its class (CONTENT_SOURCES.md). */
const CARD: Record<string, { f: Figure; label: string; cls: string }> = {
  artc: { f: fig('artc.soak.ok'), label: 'in the one-hour healthy soak', cls: 'Measured · one-hour soak' },
  inferscale: { f: fig('is.ttft'), label: 'wait for the first word, slowest 1 in 100 chat requests, chat first versus in order', cls: 'Development · small sample · a trade-off: fewer finished, in order stays the default' },
  fleetright: { f: fig('fr.planner.p95'), label: 'planner response time, slowest 1 in 20, for 1,000 workloads on 500 nodes', cls: 'Measured · the plans\' costs are simulated' },
  kavachpay: { f: fig('kp.bounded'), label: 'a runner can never hold more than its parent agent', cls: 'Design guarantee · the README gives no load-test figure' },
  bharatterminal: { f: fig('bt.failclosed'), label: 'when the feed is missing, the gap stays empty', cls: 'Design rule · no measured figures' },
  neurofin: { f: fig('nf.tax'), label: 'every expense sorted into its kind', cls: 'Feature, as the README lists it' },
};
export const PROJECT_CARDS = CASES.map((c) => ({
  slug: c.slug, repo: c.project.repo, caseNo: c.caseNo, headline: ROOMS[c.slug].headline, sentence: ROOMS[c.slug].sentence,
  credits: c.project.credits, repoHref: `https://github.com/${evidence.owner}/${c.project.repo}`, ...CARD[c.slug],
}));

/** Achievements, quoted from the résumé. Add an entry here to list another (Neel chose only the Amazon line, 2026-12-06). */
export const ACHIEVEMENTS: string[] = [resume.achievements.find((a) => a.startsWith('Amazon 10,000 AI Ideas Challenge'))!];
export const EDUCATION = resume.education;
export const PLACE = resume.place;
