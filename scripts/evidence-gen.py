# Source of content/evidence.json (run: python3 -I scripts/evidence-gen.py; `--check` compares instead of writing). Re-run after `npm run readmes -- --head`: finds each quote's line in the pinned README so evidence.json never has a hand-typed line number.
import json, sys
import pathlib; ROOT = str(pathlib.Path(__file__).resolve().parent.parent) + '/'
ev = json.load(open(ROOT + 'content/evidence.json', encoding='utf-8'))
lines = {r: open(f'{ROOT}research/readmes/{r}.md', encoding='utf-8').read().split('\n') for r in ev['repos']}

def find(repo, q, near=None):
    hits = [i + 1 for i, l in enumerate(lines[repo]) if q in l]
    if not hits: sys.exit(f'NOT FOUND {repo}: {q}')
    if len(hits) > 1:
        if near is None: sys.exit(f'AMBIGUOUS {repo}: {q} {hits}')
        return min(hits, key=lambda h: abs(h - near))
    return hits[0]

# class basis: the README's own words that justify the class
B = {
 'artc.soak': ('ARTC', 'The one-hour healthy soak measured'),
 'artc.fault': ('ARTC', 'The bounded faulted soak ran for 20 minutes'),
 'artc.single': ('ARTC', 'Short policy rows are single trials'),
 'artc.neg': ('ARTC', 'Additional negative results are retained'),
 'artc.design': ('ARTC', 'Runtime limits are at most two active attempts'),
 'artc.phase4': ('ARTC', 'Configuration is validated before serving.'),
 'artc.lab': ('ARTC', 'The final 120-row reconciliation contains'),
 'artc.gate': ('ARTC', 'The updated code-only runner passed'),
 'artc.seed': ('ARTC', 'it is deterministic state-sequence testing'),
 'artc.what': ('ARTC', 'ARTC is a C++23 unary gRPC traffic layer'),
 'is.dev': ('InferScale', 'These small-sample measurements remain development evidence, not release-grade estimates.'),
 'is.what': ('InferScale', 'InferScale is a C++20 single-GPU inference runtime'),
 'is.campaign': ('InferScale', 'The final Prompt-3 campaign indexed 156 planned treatment arms'),
 'is.soak': ('InferScale', 'The dedicated FIFO resource soak ran for 20.26 minutes'),
 'is.prof': ('InferScale', 'Prompt-2 profiling found backend CUDA execution and synchronization dominate'),
 'is.repro': ('InferScale', 'This is reproduction evidence only, not performance evidence.'),
 'is.scope': ('InferScale', 'Validation covers one RTX 4060 Laptop GPU'),
 'fr.measured': ('FleetRight', '| measured, Release |'),
 'fr.real': ('FleetRight', '| real planner |'),
 'fr.sim': ('FleetRight', '(15 simulated scenarios)'),
 'fr.live': ('FleetRight', '| live, one lab |'),
 'fr.what': ('FleetRight', 'FleetRight is an SLO-constrained capacity optimizer.'),
 'fr.status': ('FleetRight', 'It has never run in production and its cost figures are synthetic.'),
 'fr.tests': ('FleetRight', '| Tests | C++ 52/52'),
 'kp.what': ('KavachPay', 'KavachPay is an enterprise control plane'),
 'kp.inv': ('KavachPay', '| Invariant | Implementation Mechanism | Failure Mode |'),
 'kp.cap': ('KavachPay', '## Core Capabilities'),
 'bt.what': ('BharatTerminal', 'BharatTerminal is a native desktop research terminal'),
 'bt.scope': ('BharatTerminal', '**Scope:** research and analytical workflows.'),
 'bt.cache': ('BharatTerminal', 'Representative short-lived keys:'),
 'bt.rules': ('BharatTerminal', '**Fail closed on unavailable data.**'),
 'bt.hl': ('BharatTerminal', '## Highlights'),
 'bt.sec': ('BharatTerminal', 'BharatTerminal is designed around explicit local trust boundaries.'),
 'bt.store': ('BharatTerminal', '## Local Storage'),
 'nf.what': ('NeuroFin', 'NeuroFin is an AI-powered financial planning platform'),
 'nf.feat': ('NeuroFin', ' # Features'),
}

F = []
# cols: a table row's column heading (e.g. 'p50 / p95 / p99'), found nearest the row; shown with the figure and checked by the source check
def f(id, repo, quote, cls, basis, label, scope, near=None, cols=None):
    br, bq = B[basis]; assert br == repo, id
    ln = find(repo, quote, near)
    F.append(dict(id=id, repo=repo, line=ln, quote=quote, **({'cols': dict(line=find(repo, cols, ln), quote=cols)} if cols else {}), **{'class': cls},
                  basis=dict(line=find(repo, bq, ln), quote=bq), label=label, scope=scope))

A='ARTC'
f('artc.title', A, 'Adaptive RPC Tail Controller', 'design', 'artc.what', 'name', 'README title')
f('artc.what', A, 'ARTC is a C++23 unary gRPC traffic layer that routes requests across a static replica pool.', 'design', 'artc.what', 'what it is', 'README description')
f('artc.mechanisms', A, 'deadline-aware admission, replica-health selection, adaptive concurrency, bounded hedging, and idempotency-aware retries', 'design', 'artc.what', 'mechanisms', 'README description')
f('artc.soak.ok', A, '900,000 of 900,000 scheduled requests succeeded', 'measured', 'artc.soak', 'healthy soak: requests succeeded', 'one-hour soak, single-host Compose environment')
f('artc.soak.rate', A, 'at 250 requests/s', 'measured', 'artc.soak', 'offered rate', 'same one-hour soak')
f('artc.soak.zero', A, 'zero rejections, zero deadline misses', 'measured', 'artc.soak', 'rejections and deadline misses', 'same one-hour soak')
f('artc.soak.amp', A, 'attempt amplification of 1.00', 'measured', 'artc.soak', 'attempt amplification', 'single-attempt policy; hedging and retries disabled in the soak')
f('artc.soak.p50', A, 'p50 1.123 ms', 'measured', 'artc.soak', 'healthy soak p50', 'same one-hour soak; scheduled arrival to completion')
f('artc.soak.p95', A, 'p95 1.529 ms', 'measured', 'artc.soak', 'healthy soak p95', 'same one-hour soak')
f('artc.soak.p99', A, 'p99 1.732 ms', 'measured', 'artc.soak', 'healthy soak p99', 'same one-hour soak')
f('artc.soak.drift', A, 'no monotonic drift across 325 samples', 'measured', 'artc.soak', 'resource drift', 'same one-hour soak')
f('artc.disposition', A, 'Phase 4 disposition: PASS WITH LIMITATION.', 'disclosure', 'artc.soak', 'disposition', 'README verdict')
f('artc.scope.fleet', A, 'This does not establish readiness for every production fleet or deployment environment.', 'disclosure', 'artc.soak', 'scope limit', 'README limit')
f('artc.fault.duration', A, 'ran for 20 minutes at the same offered rate while A2 had 75 ms egress delay for 60 seconds', 'measured', 'artc.fault', 'faulted soak setup', 'bounded faulted soak')
f('artc.fault.ok', A, 'All 300,000 requests succeeded with amplification 1.00', 'measured', 'artc.fault', 'faulted soak: requests succeeded', 'same faulted soak')
f('artc.fault.probes', A, '200 recovery probes succeeded', 'measured', 'artc.fault', 'recovery probes', 'same faulted soak')
f('artc.fault.rss', A, 'RSS rose by 2,360 KiB between analyzer medians', 'measured', 'artc.fault', 'memory change', 'same faulted soak; 108 samples')
f('artc.fault.counts', A, 'FD/thread/socket/process counts stayed at 12/21/5/22', 'measured', 'artc.fault', 'resource counts', 'same faulted soak')
f('artc.soak.policy', A, 'the soak resource result applies to the single-attempt policy', 'disclosure', 'artc.soak', 'soak scope', 'README limit')
f('artc.soak.notrepeated', A, 'the long soaks were not repeated', 'disclosure', 'artc.soak', 'repetition', 'README limit')
f('artc.scope', A, 'The project does not claim universal production readiness or a stable p999 result.', 'disclosure', 'artc.soak', 'scope limit', 'README limit')
f('artc.p999', A, 'The histogram code now withholds p999 until 1,000,000 observations', 'design', 'artc.soak', 'p999 policy', 'README statement')
f('artc.attempts', A, 'Runtime limits are at most two active attempts and three total attempts per logical request.', 'design', 'artc.design', 'attempt limits', 'design statement')
f('artc.besteffort', A, 'Cancellation is best effort.', 'disclosure', 'artc.design', 'cancellation', 'README limit')
f('artc.config', A, 'Phase 4 rejected 31 malformed configurations', 'measured', 'artc.phase4', 'config validation', 'Phase 4')
f('artc.startstop', A, '20 start/stop cycles', 'measured', 'artc.phase4', 'startup matrix', 'Phase 4')
f('artc.lab.pairs', A, '13 risk-selected pairwise interactions', 'design', 'artc.lab', 'fault-lab pairs', 'catalog design')
f('artc.lab.rows', A, '41 `PASS`, 28 `PASS WITH LIMITATION`, 39 `NOT RUN`, and 12 `NOT APPLICABLE`', 'measured', 'artc.lab', 'fault-lab reconciliation (120 rows)', 'NOT RUN is not counted as coverage')
f('artc.lab.notrun', A, 'An explicit `NOT RUN` is not counted as coverage.', 'disclosure', 'artc.lab', 'coverage rule', 'README limit')
f('artc.trial.unhedged.load', A, '| A2 straggler, unhedged | 150 RPS / 450 |', 'measured', 'artc.single', 'straggler trial load', 'one exploratory trial')
f('artc.trial.unhedged', A, '1.093 / 153.983 / 154.111 ms', 'measured', 'artc.single', 'A2 straggler, unhedged p50 / p95 / p99', 'one exploratory trial, 450 requests', cols='p50 / p95 / p99')
f('artc.trial.hedged', A, '1.126 / 8.919 / 9.063 ms', 'measured', 'artc.single', 'A2 straggler, 5 ms hedge p50 / p95 / p99', 'one exploratory trial; not a repeated headline estimate', cols='p50 / p95 / p99')
f('artc.trial.hedged.amp', A, '| 450 / 0 | 1.33 |', 'measured', 'artc.single', 'goodput / rejected, amplification with 5 ms hedge', 'same trial')
f('artc.trial.hedge.delay', A, '| A2 straggler, 5 ms hedge |', 'measured', 'artc.single', 'hedge delay used in the trial', 'one exploratory trial')
f('artc.trial.hedges', A, '150 hedge attempts', 'measured', 'artc.single', 'hedge attempts', 'same trial')
f('artc.trial.notheadline', A, 'The observed p99 delta is not a repeated headline estimate.', 'disclosure', 'artc.single', 'trial caveat', 'README limit')
f('artc.trial.full', A, '2.089 / 2.685 / 24.639 ms', 'measured', 'artc.single', 'full policy under one A2 straggler p50 / p95 / p99', 'one run, 200 RPS / 4,000', cols='p50 / p95 / p99')
f('artc.trial.full.amp', A, '| 4,000 / 0 | 1.022 | 88 hedge attempts; one run. |', 'measured', 'artc.single', 'full policy goodput / amplification', 'one run')
f('artc.shed.lat', A, '0.394 / 53.567 / 56.703 ms', 'measured', 'artc.single', 'Service B 50 ms slowdown at 2,000 RPS p50 / p95 / p99', 'percentiles pool successes and fast rejections')
f('artc.shed.goodput', A, '3,378 (168.9/s) / 36,622', 'measured', 'artc.single', 'goodput / rejected', 'demonstrates load shedding, not protection versus an unbounded baseline')
f('artc.infeasible', A, '| 0.862 / 1.143 / 1.258 ms | 0 / 4,000 | No attempts admitted |', 'measured', 'artc.single', 'all replicas slowed: latency, goodput / rejected', 'deadline-infeasibility shedding')
f('artc.infeasible.setup', A, 'Each replica had 150 ms egress delay and the caller deadline was 100 ms', 'measured', 'artc.single', 'all-replicas-slowed setup', 'same run')
f('artc.infeasible.longer', A, 'admitted 50/50 calls with 1.10 amplification', 'measured', 'artc.single', '120 ms / 5 s clean-checkout case', 'separate case')
f('artc.fault.lat', A, '| 1.234 / 2.339 / 2.683 ms |', 'measured', 'artc.fault', 'faulted soak p50 / p95 / p99', '20 minutes; A2 delay applied and removed')
f('artc.fault.slow', A, '934 observations exceeded 100 ms', 'measured', 'artc.fault', 'faulted soak slow observations', 'same faulted soak')
f('artc.micro', A, 'Its selector mean was 2.221 µs, compared with a 0.416 µs clock-pair baseline', 'measured', 'artc.neg', 'selector microbenchmark', 'not end-to-end healthy-request overhead')
f('artc.micro.rest', A, 'admission, snapshot read, and controller update means were 1.494 µs, 0.588 µs, and 26.198 µs', 'measured', 'artc.neg', 'control-path microbenchmarks', 'focused timings, 100,000 observations per operation')
f('artc.cancel.hedges', A, 'both dispatched 67 hedges (1.335x attempts)', 'measured', 'artc.neg', 'cancellation runs: hedges', '200-call runs')
f('artc.cancel', A, '532 us of post-cancel work when honoring cancellation and 9,389,720 us when ignoring it', 'measured', 'artc.neg', 'backend work after cancel', '200-call runs; why amplification alone does not measure waste')
f('artc.hedge.sweep', A, '20 ms and 50 ms hedge delays had worse p99 than 5 ms', 'measured', 'artc.neg', 'hedge-delay sweep', 'a single sweep, not a universal hedge setting')
f('artc.hedge.sweep.caveat', A, 'This is a single sweep, not a universal hedge setting.', 'disclosure', 'artc.neg', 'sweep caveat', 'README limit')
f('artc.gate.neg', A, 'recorded 90,652 successes with the gate off and 71,842 with it on', 'measured', 'artc.neg', 'deadline gate at 8,000 RPS / 300 ms', 'one workload-specific negative result')
f('artc.aimd', A, "reached its 512 cap by the second high wave", 'measured', 'artc.neg', 'AIMD concurrency limit', 'three repeated 1x/5x load cycles')
f('artc.retry.storm', A, 'Retries contain extra work but cannot create backend capacity.', 'disclosure', 'artc.neg', 'retry storms', 'four 50-call runs')
f('artc.sanitizers', A, '47 focused ASan/UBSan/LSan tests, and 49 targeted TSan tests', 'measured', 'artc.gate', 'sanitizer tests', 'fresh isolated checkout')
f('artc.seeds', A, 'replays 32 fixed seeds through five event types', 'measured', 'artc.seed', 'seeded state-machine campaign', 'deterministic, not exhaustive')
f('artc.notimpl', A, 'streaming RPCs; dynamic discovery; distributed controller state', 'disclosure', 'artc.design', 'not implemented', 'README support boundary')

I='InferScale'
f('is.what', I, 'InferScale is a C++20 single-GPU inference runtime for decoder LLMs.', 'design', 'is.what', 'what it is', 'README description')
f('is.owns', I, 'It owns request lifecycle, admission, scheduling, cancellation, and SSE backpressure.', 'design', 'is.what', 'what it owns', 'README description')
f('is.fifo', I, 'FIFO is the conservative default and same-runtime control.', 'design', 'is.what', 'default scheduler', 'design statement')
f('is.sawds', I, 'SA-WDS adds interactive/batch weighted service credits, bounded aging, deadline urgency, and decode protection.', 'design', 'is.what', 'SA-WDS mechanism', 'design statement')
f('is.chunked', I, 'Chunked prefill lets the scheduler reconsider long prompts between exact, contiguous token ranges.', 'design', 'is.what', 'chunked prefill', 'design statement')
f('is.kv', I, 'this is not PagedAttention or physical page allocation', 'disclosure', 'is.what', 'KV accounting scope', 'README limit')
f('is.default', I, 'FIFO remains the recommended default.', 'design', 'is.dev', 'recommendation', 'README statement')
f('is.tradeoff', I, 'showed a tradeoff', 'development', 'is.dev', 'framing', 'small-sample development evidence')
f('is.setup', I, 'TinyLlama-1.1B Chat Q4_K_M and an RTX 4060 Laptop GPU', 'development', 'is.dev', 'model and GPU', 'Prompt-2 development measurements', near=18)
f('is.ttft', I, "442 ms versus FIFO's 471 ms", 'development', 'is.dev', 'interactive TTFT p99, SA-WDS C3 vs FIFO', 'small-sample development evidence')
f('is.goodput', I, '6.48 to 5.35 requests/s', 'development', 'is.dev', 'SLO goodput, FIFO to SA-WDS', 'the cost of the lower p99')
f('is.throughput', I, '258.23 to 218.07 tokens/s', 'development', 'is.dev', 'output throughput, FIFO to SA-WDS', 'same')
f('is.rejections', I, 'rejections from 25 to 43 per 240 offers', 'development', 'is.dev', 'rejections, FIFO to SA-WDS', 'same')
f('is.c4', I, 'Adaptive C4 had a lower development p99 than static C3, with lower goodput and more rejections.', 'development', 'is.dev', 'adaptive C4', 'same')
f('is.arms', I, '151 remain `INVALID_THERMAL`', 'measured', 'is.campaign', 'of 156 planned treatment arms', 'Prompt-3 campaign')
f('is.thermal', I, 'started at 47/61/59 C, a 14 C span above the frozen 5 C pair limit', 'measured', 'is.campaign', 'thermal mismatch', 'trial-1 arms')
f('is.noeffect', I, 'No Prompt-3 p99, goodput, throughput, or rejection effect is estimated.', 'disclosure', 'is.campaign', 'no estimate', 'README limit')
f('is.notestablish', I, 'the evidence does not establish that it outperforms the other policies', 'disclosure', 'is.campaign', 'FIFO is not proven better', 'README limit')
f('is.soak', I, '20.26 minutes with 2,462 offers, zero invariant or hard-capacity violations', 'measured', 'is.soak', 'FIFO resource soak', 'tested workload')
f('is.rss', I, 'an RSS plateau or absence of slow growth is not established', 'disclosure', 'is.soak', 'memory caveat', 'README limit')
f('is.planshare', I, 'about 0.036% of the backend execution range', 'measured', 'is.prof', 'batch-plan construction share', 'Prompt-2 profiling')
f('is.nospeedup', I, 'no custom CUDA optimization or speedup claim was retained', 'disclosure', 'is.prof', 'no speedup claim', 'README limit')
f('is.smoke', I, 'completed 8/8 requests at 62 C start, 68 C peak, and 2.295 ms maximum sender lateness', 'measured', 'is.repro', 'clean-build smoke', 'reproduction evidence only, not performance evidence')
f('is.vram', I, 'one RTX 4060 Laptop GPU with 8,188 MiB VRAM', 'design', 'is.scope', 'validation hardware', 'scope statement')
f('is.itl', I, 'SSE-piece intervals are not exact token-level ITL.', 'disclosure', 'is.scope', 'timing caveat', 'README limit')
f('is.notimpl', I, 'it does not implement physical PagedAttention, multi-GPU or distributed serving, training, or fine-tuning', 'disclosure', 'is.scope', 'not implemented', 'README limit')

R='FleetRight'
f('fr.what', R, 'FleetRight is an SLO-constrained capacity optimizer.', 'design', 'fr.what', 'what it is', 'README description')
f('fr.measures', R, 'It measures how much load a service shape can carry', 'design', 'fr.what', 'what it does', 'README description')
f('fr.plans', R, 'placement plans under hard availability, N-1, topology and resource constraints', 'design', 'fr.what', 'constraints', 'README description')
f('fr.verifier', R, 'Plans are checked by a', 'design', 'fr.what', 'separate verifier', 'README description')
f('fr.status', R, 'research-grade, portfolio-scale system', 'disclosure', 'fr.status', 'status', 'README limit')
f('fr.synthetic', R, 'It has never run in production and its cost figures are synthetic.', 'disclosure', 'fr.status', 'disclosure', 'README limit')
f('fr.hpa', R, 'startup, readiness and node activation take tens of seconds', 'design', 'fr.what', 'why reactive scaling lags', 'README reasoning, not a measurement')
f('fr.honest', R, 'reactive baselines it is often cheaper but frequently by taking more SLO-violation windows', 'disclosure', 'fr.status', 'what the evidence shows', 'README limit')
f('fr.forecast.note', R, 'not help in the simulated model', 'disclosure', 'fr.sim', 'forecasting', 'README limit')
f('fr.mode', R, 'Default mode is `RECOMMEND`.', 'design', 'fr.what', 'default mode', 'design statement')
f('fr.planner.p95', R, '**196.9 ms** (target 250 ms)', 'measured', 'fr.measured', 'planner API p95, 1000 workloads / 500 nodes', 'Release build, this host')
f('fr.planner.scale', R, 'Planner API p95, 1000 workloads / 500 nodes', 'measured', 'fr.measured', 'what the planner timing measured', 'Release build, this host')
f('fr.verifier.p95', R, '**20.7 ms** (target 25 ms)', 'measured', 'fr.measured', 'verifier API p95', 'Release build, this host')
f('fr.agreement', R, '60/60 (was 49/60 before fixes)', 'measured', 'fr.real', 'planner/verifier agreement on 60 random instances', 'real planner')
f('fr.mutations', R, '360/360', 'measured', 'fr.real', 'mutated plans rejected by the verifier', 'real planner')
f('fr.scenarios', R, '(15 simulated scenarios)', 'simulated', 'fr.sim', 'how many simulated scenarios', 'cost figures are synthetic')
f('fr.cost', R, 'median cost -8.6%', 'simulated', 'fr.sim', 'reactive FleetRight vs HPA-like', '15 simulated scenarios; cost figures are synthetic')
f('fr.outcomes', R, '6 better / 3 worse / 6 trade-off', 'simulated', 'fr.sim', 'scenario outcomes vs HPA-like', 'same simulation')
f('fr.violations', R, 'hard-violation-free in 11/15 scenarios (HPA-like 10/15, static peak 15/15)', 'simulated', 'fr.sim', 'hard-violation-free scenarios', 'same simulation')
f('fr.predictive', R, '0 better, 5 worse, 10 trade-off', 'simulated', 'fr.sim', 'predictive vs reactive FleetRight', 'forecasting did not help in the simulated model')
f('fr.kind', R, '15 live tests + 3 Docker E2E passed', 'measured', 'fr.live', 'live Kind qualification', 'live, one lab')
f('fr.tests', R, 'C++ 52/52, Python 499 passed / 20 live-gated skips', 'measured', 'fr.tests', 'tests', 'live suites run separately')

K='KavachPay'
f('kp.motto', K, 'Authority is not access. It is a bound contract.', 'design', 'kp.what', 'motto', 'README statement')
f('kp.what', K, 'KavachPay is an enterprise control plane and guardrail infrastructure for autonomous AI agent payments.', 'design', 'kp.what', 'what it is', 'README description')
f('kp.velocity', K, 'Rolling limits configured per `TRANSACTION`, `DAILY`, `WEEKLY`, or `MONTHLY` intervals.', 'design', 'kp.cap', 'time-windowed limits', 'design statement')
f('kp.blacklist', K, 'evaluated prior to payment authorization', 'design', 'kp.cap', 'blocked categories', 'design statement')
f('kp.stepup', K, 'Distinguishes between automatic approvals (under cap) and step-up approvals requiring interactive human confirmation.', 'design', 'kp.cap', 'step-up', 'design statement')
f('kp.doublespend', K, 'Solves the multi-agent double-spend vulnerability', 'design', 'kp.cap', 'double-spend', 'design statement; no load-test figure in README')
f('kp.twophase', K, 'Employs a two-phase reservation protocol backed by DynamoDB `TransactWrite` conditional expressions.', 'design', 'kp.cap', 'two-phase reservation', 'design statement')
f('kp.nooverdraft.claim', K, 'Guarantees zero overdrafts and strict invariant safety under heavy concurrent load.', 'design', 'kp.cap', 'design guarantee', 'design statement; the README gives no load-test figure')
f('kp.bounded', K, 'Sub-agent capacity is bounded by the parent grant.', 'design', 'kp.cap', 'delegation bound', 'design statement')
f('kp.revoke', K, 'Revoking a root mandate triggers instant cascading revocation across all downstream delegations and pending reservations.', 'design', 'kp.cap', 'cascading revocation', 'design statement')
f('kp.decisions', K, 'Every authorization decision (`ALLOW`, `STEP_UP`, `DENY`) generates an immutable receipt.', 'design', 'kp.cap', 'decision receipts', 'design statement')
f('kp.receipt', K, 'RSASSA-PSS-SHA-256', 'design', 'kp.cap', 'receipt signature', 'design statement', near=59)
f('kp.voice', K, '(`CREATE_MANDATE` → `CREATE_DELEGATION` → `START_AGENT` → `CREATE_ORDER`)', 'design', 'kp.cap', 'voice-to-workflow graph', 'design statement')
f('kp.attack', K, 'Rapid parallel burst attacks attempting balance exhaustion.', 'design', 'kp.cap', 'Attack Lab scenario', 'design statement')
f('kp.overdraft', K, 'Request fails atomically (`LIMIT_EXCEEDED`), 0 exposure', 'design', 'kp.inv', 'no-overdraft failure mode', 'design statement; no load-test figure in README')
f('kp.revoked', K, 'Subsequent intent evaluations rejected immediately (`GRANT_REVOKED`)', 'design', 'kp.inv', 'revocation failure mode', 'design statement')
f('kp.blind', K, 'Execution blocked until explicit user authorization', 'design', 'kp.inv', 'zero blind execution', 'design statement')

T='BharatTerminal'
f('bt.tagline', T, 'Local-first market intelligence and analytics for Indian equities and derivatives.', 'design', 'bt.what', 'tagline', 'README statement')
f('bt.what', T, 'BharatTerminal is a native desktop research terminal for the Indian equity and F&O markets.', 'design', 'bt.what', 'what it is', 'README description')
f('bt.localfirst', T, "market data, analytical compute, credentials, and persistent state remain on the user's machine wherever possible", 'design', 'bt.what', 'local-first', 'design statement')
f('bt.scope', T, 'BharatTerminal does not place live broker orders and is not financial advice.', 'disclosure', 'bt.scope', 'scope', 'README limit')
f('bt.shell', T, 'Native Windows desktop application built with **Tauri v2**', 'design', 'bt.hl', 'desktop shell', 'design statement')
f('bt.feed', T, 'Live NIFTY market-data ingestion through **Angel One SmartAPI**', 'design', 'bt.hl', 'live feed', 'design statement')
f('bt.indicators', T, 'Technical indicators: **EMA, SMA, RSI, MACD, Bollinger Bands**', 'design', 'bt.hl', 'indicators', 'design statement')
f('bt.options', T, 'Options analytics: **Greeks, IV, IV surface, skew, term structure**', 'design', 'bt.hl', 'options analytics', 'design statement')
f('bt.honest', T, 'Unavailable or insufficient data is intended to be represented honestly rather than replaced with fabricated values.', 'design', 'bt.what', 'honest gaps', 'design statement')
f('bt.tick.ttl', T, '| `tick:NIFTY` | Latest NIFTY tick | 15–60 s |', 'design', 'bt.cache', 'tick cache TTL', 'typical TTL, design statement')
f('bt.chain.ttl', T, '| `chain:NIFTY:{expiry}` | Cached option chain | 15 s |', 'design', 'bt.cache', 'option-chain cache TTL', 'typical TTL, design statement')
f('bt.failclosed', T, 'Missing or unverified market/model data must not become plausible-looking values.', 'design', 'bt.rules', 'fail closed', 'engineering rule')
f('bt.ratelimit', T, 'NSE endpoints may rate-limit or change behavior.', 'disclosure', 'bt.rules', 'upstream caveat', 'README limit')
f('bt.delayed', T, 'Market data may be delayed, incomplete, unavailable, or affected by upstream providers.', 'disclosure', 'bt.scope', 'data caveat', 'README limit')
# local trust boundaries (Security Model, lines 142-166) and the local stores (Local Storage, lines 345-363)
f('bt.creds', T, 'Broker and API credentials are provisioned through the operator CLI and stored using the platform credential backend.', 'design', 'bt.sec', 'credentials', 'design statement')
f('bt.dpapi', T, 'On Windows this is backed by **Windows Credential Manager / DPAPI**.', 'design', 'bt.sec', 'credential store', 'design statement')
f('bt.creds.not', T, 'Credentials are not intended to be:', 'design', 'bt.sec', 'credentials stay out of', 'design statement')
f('bt.creds.frontend', T, 'passed through frontend state,', 'design', 'bt.sec', 'not in the interface', 'design statement (list item under line 148)')
f('bt.creds.ipc', T, 'embedded in Tauri IPC messages,', 'design', 'bt.sec', 'not in messages', 'design statement (list item under line 148)')
f('bt.loopback', T, 'loopback-only internal services,', 'design', 'bt.sec', 'loopback only', 'design statement (runtime protection)')
f('bt.pcr.ttl', T, '| `pcr:NIFTY:{expiry}` | Put-call ratio | 15 s |', 'design', 'bt.cache', 'put-call ratio cache TTL', 'typical TTL, design statement')
f('bt.duckdb', T, 'Used for historical market data and analytical state, including OHLCV, F&O EOD history, and IV-related history.', 'design', 'bt.store', 'DuckDB history', 'design statement')
f('bt.sqlite', T, 'Used for lightweight local state such as alerts and supporting runtime coordination.', 'design', 'bt.store', 'SQLite local state', 'design statement')

N='NeuroFin'
f('nf.what', N, 'NeuroFin is an AI-powered financial planning platform', 'design', 'nf.what', 'what it is', 'README description')
f('nf.insights', N, 'personalized insights for budgeting, investments, tax optimization, and financial goal tracking', 'design', 'nf.what', 'what it gives', 'README description')
f('nf.guidance', N, 'intelligent agent-based guidance, real-time analytics', 'design', 'nf.what', 'how it guides', 'README description')
f('nf.agents', N, 'Agentic AI system with role-based intelligence', 'design', 'nf.feat', 'architecture', 'feature statement; no measured figure in README')
f('nf.budget', N, 'Personalized budgeting, saving, goals and investment insights', 'design', 'nf.feat', 'budgeting', 'feature statement')
f('nf.tax', N, 'Tax optimization and expense classification', 'design', 'nf.feat', 'classification', 'feature statement')
f('nf.festive', N, 'Forecasting tools and festive financial planning', 'design', 'nf.feat', 'forecasting', 'feature statement')

# stack (Part 1.5 B): the tools, each proved by a README line or a dependency manifest at the pinned commit (copies of the
# manifests in research/manifests/<repo>/<path>, refreshed with `npm run readmes`). The proof line is its own basis: the class
# is "stack" (the project's code uses it), never a result. KavachPay: only Neel's layer, plus the team's tools marked as such.
mlines = {}
def mfind(repo, file, q, near=None):
    key = (repo, file)
    if key not in mlines: mlines[key] = open(f'{ROOT}research/manifests/{repo}/{file}', encoding='utf-8').read().split('\n')
    hits = [i + 1 for i, l in enumerate(mlines[key]) if q in l]
    if not hits: sys.exit(f'NOT FOUND {repo}/{file}: {q}')
    if len(hits) > 1:
        if near is None: sys.exit(f'AMBIGUOUS {repo}/{file}: {q} {hits}')
        return min(hits, key=lambda h: abs(h - near))
    return hits[0]
def st(id, repo, quote, label, file=None, near=None):
    ln = mfind(repo, file, quote, near) if file else find(repo, quote, near)
    F.append(dict(id=id, repo=repo, **({'file': file} if file else {}), line=ln, quote=quote, **{'class': 'stack'}, basis=dict(line=ln, quote=quote), label=label, scope='stack'))
KP, NF, NFB = 'package.json', 'package.json', 'backend/package.json'
NFA, NFAPI, NFK = 'backend/neurofin_backend/agent/requirements.txt', 'backend/neurofin_backend/api/requirements.txt', 'backend/neurofin_backend/kalman/requirements.txt'
BTP, BTJ, FRP = 'compute/pyproject.toml', 'package.json', 'pyproject.toml'
# core
st('st.cpp.artc', A, 'ARTC is a C++23 unary gRPC traffic layer', 'C++')
st('st.cpp.is', I, 'InferScale is a C++20 single-GPU inference runtime', 'C++')
st('st.cpp.fr', R, 'a C++20 compiler', 'C++')
st('st.py.fr', R, 'requires-python = ">=3.11"', 'Python', FRP)
st('st.py.bt', T, '**Python/FastAPI analytics service**', 'Python')
st('st.py.nf', N, 'langgraph>=1.0.3', 'Python', NFA)
st('st.ts.kp', K, '"typescript": "^5"', 'TypeScript', KP)
st('st.ts.bt', T, 'React 18, TypeScript, Vite', 'TypeScript')
st('st.rust.bt', T, '**Rust runtime**', 'Rust')
st('st.grpc.artc', A, 'unary gRPC traffic layer', 'gRPC')
st('st.proto.fr', R, 'Protobuf compiler and runtime', 'Protobuf')
st('st.fastapi.fr', R, '"fastapi>=0.115,<1"', 'FastAPI', FRP)
st('st.fastapi.bt', T, '"fastapi==0.141.1"', 'FastAPI', BTP)
st('st.pg.fr', R, 'C++ verifier -> PostgreSQL plan + journal', 'PostgreSQL')
st('st.redis.bt', T, 'Short-lived live cache with **Redis**', 'Redis')
st('st.redis.nf', N, 'redis>=4.5.0', 'Redis', NFK)
st('st.react.kp', K, 'React 19', 'React')
st('st.react.bt', T, '| Frontend | React 18, TypeScript, Vite |', 'React')
st('st.react.nf', N, '"react": "^19.2.0"', 'React', NF)
st('st.next.kp', K, 'Next.js 15 (App Router)', 'Next.js')
st('st.docker.artc', A, 'CMake/Ninja, Docker Compose', 'Docker')
st('st.docker.fr', R, 'Docker (PostgreSQL', 'Docker')
st('st.k8s.fr', R, 'applied to Kubernetes through', 'Kubernetes')
st('st.langgraph.nf', N, 'langgraph>=1.0.3', 'LangGraph', NFA)
st('st.llama.is', I, 'The pinned llama.cpp library loads the model', 'llama.cpp')
st('st.cuda.is', I, 'C++20, CMake, Ninja, CUDA 13', 'CUDA')
# also used
st('st.js.nf', N, '"start": "node server.js"', 'JavaScript', NFB)
st('st.express.nf', N, '"express": "^4.21.2"', 'Node.js and Express', NFB)
st('st.flask.nf', N, 'flask', 'Flask', NFAPI, near=1)
st('st.duckdb.bt', T, 'Historical storage with **DuckDB**', 'DuckDB')
st('st.sqlite.bt', T, 'Alert/config persistence with **SQLite**', 'SQLite')
st('st.ws.bt', T, 'Angel One SmartAPI / WebSocket', 'WebSocket')
st('st.boost.is', I, 'find_package(Boost', 'Boost', 'CMakeLists.txt')
st('st.voice.kp', K, 'Google Gemini and Groq Whisper', 'Gemini and Groq Whisper')
st('st.openai.nf', N, 'openai==1.0.0', 'OpenAI API', NFA)
st('st.sklearn.bt', T, '"scikit-learn==1.5.2"', 'scikit-learn', BTP)
st('st.xgboost.bt', T, '"xgboost==2.1.4"', 'XGBoost', BTP)
st('st.lightgbm.bt', T, '"lightgbm==4.6.0"', 'LightGBM', BTP)
st('st.three.kp', K, '"three": "^0.186.0"', 'Three.js', KP)
st('st.r3f.kp', K, '"@react-three/fiber": "^9.7.0"', 'React Three Fiber', KP)
st('st.gsap.kp', K, '"gsap": "^3.15.0"', 'GSAP', KP)
st('st.gsap.nf', N, '"gsap": "^3.13.0"', 'GSAP', NF)
st('st.tw.kp', K, '"tailwindcss": "^4.2.1"', 'Tailwind CSS', KP)
st('st.tw.nf', N, '"tailwindcss": "^4.1.17"', 'Tailwind CSS', NF)
st('st.vite.bt', T, '| Frontend | React 18, TypeScript, Vite |', 'Vite')
st('st.vite.nf', N, '"dev": "vite"', 'Vite', NF)
st('st.tauri.bt', T, '**Tauri desktop shell**', 'Tauri')
st('st.recharts.nf', N, '"recharts": "^3.4.1"', 'Recharts', NF)
st('st.plotly.bt', T, '"plotly.js-dist-min": "^3.6.0"', 'Plotly', BTJ)
st('st.cmake.artc', A, 'cmake -S . -B build/debug', 'CMake')
st('st.cmake.is', I, 'C++20, CMake, Ninja, CUDA 13', 'CMake')
st('st.cmake.fr', R, 'CMake >= 3.20', 'CMake')
st('st.linux.artc', A, 'The validation scripts require Linux', 'Linux')
st('st.gtest.fr', R, 'GoogleTest, Python >= 3.11', 'GoogleTest')
st('st.gtest.is', I, 'find_package(GTest', 'GoogleTest', 'CMakeLists.txt')
st('st.pytest.fr', R, 'python -m pytest -q python/tests', 'pytest')
st('st.pytest.bt', T, 'uv run --frozen pytest -q', 'pytest')
# the KavachPay team's (credited in the room): shown as the team's, not Neel's
st('st.aws.kp', K, 'DynamoDB (Single-Table), Cognito, KMS & Lambda definitions', 'AWS (Lambda, KMS, Cognito, CDK)')
st('st.dynamo.kp', K, 'DynamoDB (Single-Table)', 'DynamoDB')
st('st.razorpay.kp', K, 'Razorpay', 'Razorpay', near=32)

ids = [x['id'] for x in F]; assert len(ids) == len(set(ids))
ev['figures'] = F
text = json.dumps(ev, indent=2, ensure_ascii=False) + '\n'
if '--check' in sys.argv:  # tests/evidence-gen.spec.ts: regenerating must reproduce content/evidence.json byte for byte
    same = open(ROOT + 'content/evidence.json', encoding='utf-8').read() == text  # universal newlines: a Windows checkout has CRLF, git stores LF
    print('evidence.json reproduced exactly' if same else 'DIFF: regenerating would change content/evidence.json'); sys.exit(0 if same else 1)
with open(ROOT + 'content/evidence.json', 'w', encoding='utf-8', newline='\n') as out: out.write(text)
from collections import Counter
print(len(F), Counter((x['repo'], x['class']) for x in F))
