// The Stock Register: every tool the cases used, each with the line that proves it (content/evidence.json, class "stack"). KavachPay's
// tools are the whole team's.
import { fig, PROJECTS, type Figure } from './index';
import { CASES } from './site';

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
