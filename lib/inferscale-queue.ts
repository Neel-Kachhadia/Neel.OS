// InferScale's event: a queue at one machine. In order: whoever came first. Chat first: people with a short question go ahead of long
// batch jobs. Which is served when is worked out here by each rule; how many are turned away and how much gets printed are the README's
// measured pair (content/inferscale.ts isSimInput: development evidence, small sample), so the price shows as well as the gain.
export type Order = 'fifo' | 'sawds';
export type Kind = 'chat' | 'batch';
export const CAME: Kind[] = ['batch', 'batch', 'chat', 'batch', 'chat', 'batch'], ARRIVED = 12;
export type Input = { reject: Record<Order, number>; print: Record<Order, number> };
/** The queue as the machine will serve it: indices into CAME. */
export const served = (o: Order) => { const all = CAME.map((_, i) => i); return o === 'fifo' ? all : [...all.filter((i) => CAME[i] === 'chat'), ...all.filter((i) => CAME[i] !== 'chat')]; };
/** Turned away out of ARRIVED, at each order's measured share; the last in the queue. */
export const turned = (o: Order, i: Input) => Math.round(ARRIVED * i.reject[o]);
export const firstChat = (o: Order) => served(o).findIndex((i) => CAME[i] === 'chat') + 1;
/** Printed, as a share of what "In order" prints. */
export const printed = (o: Order, i: Input) => i.print[o] / i.print.fifo;
