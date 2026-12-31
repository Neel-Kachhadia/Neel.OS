// ARTC's event: one telegram, #4,812, waiting at a counter that stalls. Wait for it, or after a short delay send a copy to another
// counter, keep the first answer and ask the other to stop. The times are the evidence's own (content/artc.ts artcSimInput): a healthy
// counter answers in the one-hour run's typical time, the stalled one in the exploratory trial's slowest-1-in-100 time.
export type Plan = 'wait' | 'copy';
export type In = { p50: number; stallMs: number; hedgeMs: number };
export type Outcome = { by: 'A2' | 'A3'; ms: number; marks: number; copies: number };
/** How long the customer waited: one chalk mark for each time a healthy counter needs for an answer, drawn on a square-root scale. */
export function stall(plan: Plan, i: In): Outcome {
  const ms = plan === 'copy' ? i.hedgeMs + i.p50 : i.stallMs;
  return { by: plan === 'copy' ? 'A3' : 'A2', ms, marks: Math.max(1, Math.round(Math.sqrt(ms / i.p50))), copies: plan === 'copy' ? 1 : 0 };
}
