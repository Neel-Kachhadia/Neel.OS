// Scene copy for FleetRight. Every figure goes through part()/fig().
// One measured figure (the planner's time); the cost results are simulated with synthetic costs and say so beside them.
import { fig, part } from './index';
import type { Seg } from './artc';

const p95 = part('fr.planner.p95', '196.9 ms'), target = part('fr.planner.p95', 'target 250 ms'), scale = part('fr.planner.scale', '1000 workloads / 500 nodes');
const cost = part('fr.cost', '-8.6%'), scen = part('fr.scenarios', '15 simulated scenarios');
const SIM = 'Simulated · synthetic costs';

export const fleetright = {
  /** the painting's description (its alt text; [DRAFT] in COPY_REVIEW.md where new) */
  alt: 'Painted street at dusk in 1950s Bombay: the whole front of the Fleet Lodge, roof to pavement. Two wings with four floors of lit windows stand on either side of a stair tower, where an inspector waits on a balcony beside a switch with four floor handles. A red canopy hangs over the bright door, with a porter under it.',
  caseNo: 'Case No. 3',
  question: ['How many rooms', 'is just enough?'],
  sentence: 'FleetRight plans how many servers a service needs, and a separate checker refuses any plan that breaks the rules.',
  caption: ['One room is one server with three beds. The guests, the lodge and its rooms are invented. Against reactive baselines it is ', part('fr.honest', 'often cheaper but frequently by taking more SLO-violation windows'), '. ', part('fr.synthetic', 'It has never run in production and its cost figures are synthetic.')] as Seg[],
  verdict: ['Just enough: the crowd, plus the spare to lose any one floor.', 'And the inspector checks every plan before a room opens.'],
  // one measured figure; the rest simulated, labelled so
  cards: [
    { big: p95, label: ['to plan ', scale, ', slowest 1 in 20; ', target] as Seg[], cls: 'Measured · Release build, one host' },
    { big: cost, label: ['median cost against an autoscaler that adds servers only after load arrives, ', scen] as Seg[], cls: SIM },
    { big: part('fr.outcomes', '6 better / 3 worse / 6 trade-off'), label: ['of the ', scen, ', against the after-the-fact autoscaler'] as Seg[], cls: SIM },
    { big: part('fr.violations', '11/15'), label: ['scenarios where no hard rule was broken; ', part('fr.violations', 'HPA-like 10/15, static peak 15/15')] as Seg[], cls: SIM },
  ],
  how: [
    { term: 'Capacity optimizer', plain: 'It works out how many servers a service needs from measured capacity: how much load one server carries within its speed and error targets. Here, a room holds three guests.', f: fig('fr.measures') },
    { term: 'Planner', plain: 'Finds the cheapest placement that keeps every hard rule: the front desk and its ledger.', f: fig('fr.plans') },
    { term: 'Verifier', plain: 'A separately written checker that recomputes every rule for each plan and refuses one that breaks any: the inspector at the door.', f: fig('fr.verifier') },
    { term: 'N-1', plain: 'The plan must survive losing any one machine (a floor): the rest still carry the load.', f: fig('fr.plans') },
    { term: 'Topology', plain: 'Servers are spread across zones (the two wings), so one zone going down never takes them all.', f: fig('fr.plans') },
    { term: 'HPA-like baseline', plain: 'A reactive autoscaler that adds servers only after load arrives; new servers take tens of seconds to be ready.', f: fig('fr.hpa') },
    { term: 'RECOMMEND mode', plain: 'By default FleetRight only recommends a plan; it changes a cluster only when execution is explicitly enabled.', f: fig('fr.mode') },
    { term: 'Simulated, synthetic costs', plain: ['The cost results come from ', scen, ' with made-up prices; FleetRight has never run in production.'] as Seg[], f: fig('fr.synthetic') },
  ],
};
