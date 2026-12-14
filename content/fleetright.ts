// Scene copy for FleetRight. Every figure goes through part()/fig().
// One measured figure (the planner's time); the cost results are simulated with synthetic costs and say so beside them.
import { fig, part } from './index';
import type { Seg } from './artc';
import type { Rule } from '@/lib/fleetright-sim';

const p95 = part('fr.planner.p95', '196.9 ms'), target = part('fr.planner.p95', 'target 250 ms'), scale = part('fr.planner.scale', '1000 workloads / 500 nodes');
const cost = part('fr.cost', '-8.6%'), scen = part('fr.scenarios', '15 simulated scenarios'), n1 = part('fr.plans', 'N-1');
const SIM = 'Simulated · synthetic costs';
const refused = (why: string) => ['Plan refused', why] as Seg[];

export const fleetright = {
  /** the painting's description (its alt text; [DRAFT] in COPY_REVIEW.md where new) */
  alt: 'Painted street at dusk: the Fleet Lodge, a five-storey Art Deco lodging house with two wings of rooms around a stair tower, a reception window on the left, an inspector\'s booth by the door and a tariff board on the right.',
  caseNo: 'Case No. 3',
  question: ['How many rooms', 'is just enough?'],
  headline: 'Just enough servers, checked twice',
  sentence: 'FleetRight plans how many servers a service needs, and a separate checker refuses any plan that breaks the rules.',
  sim: 'A simulation of how FleetRight works. Real results below.',
  caption: ['Rooms open slowly, as servers do: "', part('fr.hpa', 'startup, readiness and node activation take tens of seconds'), '". Against reactive baselines it is ', part('fr.honest', 'often cheaper but frequently by taking more SLO-violation windows'), '. ', part('fr.synthetic', 'It has never run in production and its cost figures are synthetic.')] as Seg[],
  controls: { crowd: 'Crowd', floor: 'Close floor 3', reopen: 'Reopen floor 3', spoil: 'Hand the inspector a wrong plan' },
  live: {
    steady: ['The plan holds: enough rooms for the crowd, in both wings, with spare to lose any one floor.'] as Seg[],
    more: ['The crowd grew, so the desk planned more rooms. New rooms take a while to open, so some guests wait outside until they do.'] as Seg[],
    fewer: ['The crowd thinned, so the desk planned fewer rooms. Rooms it no longer needs close once their guests have left.'] as Seg[],
    floorOut: ['Floor 3 is closed. Its guests moved into spare rooms on the other floors, and the desk opens new spare there.'] as Seg[],
    floorBack: ['Floor 3 is open again. The desk spreads the plan back over all four floors, and rooms it no longer needs close once empty.'] as Seg[],
    'refused-beds': ['The inspector was handed a wrong plan: too few beds for the crowd. He refused it, and the lodge keeps the last plan that passed.'] as Seg[],
    'refused-n1': ['The inspector was handed a wrong plan: no spare, so closing any floor would leave guests without beds. He refused it, and the lodge keeps the last plan that passed.'] as Seg[],
    'refused-wings': ['The inspector was handed a wrong plan: every room in one wing. He refused it, and the lodge keeps the last plan that passed.'] as Seg[],
  },
  verdict: ['Just enough: the crowd, plus the spare to lose any one floor.', 'And the inspector checks every plan before a room opens.'],
  tags: {
    plan: { anchor: 'tag.plan', for: 'reception', kind: 'stamp' as const, show: 'any', lines: [p95, ['to plan ', scale] as Seg[], 'slowest 1 in 20', 'measured, Release build'] as (Seg | Seg[])[] },
    passed: { anchor: 'tag.verdict', for: 'booth', kind: 'stamp' as const, show: 'passed', lines: ['Plan passed', 'enough beds', 'any one floor can close', 'both wings in use'] as Seg[] },
    'refused-beds': { anchor: 'tag.verdict', for: 'booth', kind: 'stamp' as const, show: 'refused-beds', lines: refused('too few beds') },
    'refused-n1': { anchor: 'tag.verdict', for: 'booth', kind: 'stamp' as const, show: 'refused-n1', lines: refused('no floor could close') },
    'refused-wings': { anchor: 'tag.verdict', for: 'booth', kind: 'stamp' as const, show: 'refused-wings', lines: refused('one wing only') },
    cost: { anchor: 'tag.cost', for: 'tariff', kind: 'tag' as const, show: 'any', lines: [cost, 'median cost against', 'an HPA-like baseline', 'simulated, synthetic costs'] as Seg[] },
    n1: { anchor: 'tag.n1', for: 'lodge', kind: 'tag' as const, show: 'any', lines: [n1, 'any one floor can close;', 'the rest hold every guest'] as Seg[] },
  },
  // one measured figure; the rest simulated, labelled so
  cards: [
    { big: p95, label: ['to plan ', scale, ', slowest 1 in 20; ', target] as Seg[], tech: 'p95 planning time', cls: 'Measured · Release build, one host' },
    { big: cost, label: ['median cost against an autoscaler that adds servers only after load arrives, ', scen] as Seg[], tech: 'reactive FleetRight vs an HPA-like baseline', cls: SIM },
    { big: part('fr.outcomes', '6 better / 3 worse / 6 trade-off'), tally: ['6 better', '3 worse', '6 trade-off'].map((t) => part('fr.outcomes', t)), label: ['of the ', scen, ', against the after-the-fact autoscaler'] as Seg[], tech: 'reactive FleetRight vs the HPA-like baseline', cls: SIM },
    { big: part('fr.violations', '11/15'), label: ['scenarios where no hard rule was broken; ', part('fr.violations', 'HPA-like 10/15, static peak 15/15')] as Seg[], tech: 'hard SLO violations', cls: SIM },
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
  objects: {
    lodge: { label: 'The rooms', text: 'The lodge as a blueprint: each floor is one machine and each room a server with three beds. Guests climb the stair to the room the plan gives them, and rooms light up as the plan opens them.' },
    reception: { label: 'Reception', text: 'The reception, X-rayed: the manager\'s ledger is the plan, one row a floor and one box a room. He counts the crowd, divides by three beds a room, and adds enough spare that any one floor can close.' },
    booth: { label: 'Inspector\'s booth', text: 'The inspector\'s booth, X-rayed: his own rule book. He checks every plan before a room opens: enough beds, any one floor can close, both wings in use.' },
    tariff: { label: 'Tariff board', text: 'The tariff board under the lamp: the cost ledger. The costs come from simulated scenarios with synthetic prices.' },
  },
  // the travellers a visitor can call on (lib/cast-fr): the group's and each button's name, what each still frame shows for each
  // ending, the ending in plain words with a link to the case below, and the stamp on the last still frame. All [DRAFT]
  cast: {
    group: 'Travellers on the pavement: pick one to ask the desk for a room',
    label: '{who}: ask the desk for a room',
    start: '{who} asks the desk for a room.',
    frames: ['{f0}', '{f1}', '{f2}'],
    who: ['The traveller in the jacket', 'The traveller in the sari', 'The traveller with the bag'] as [string, string, string],
    // the guests the street sends up, called on as they walk up or wait at the door ({kind}: what he wears)
    street: { walking: 'The traveller {kind}, walking up the street', waiting: 'The traveller {kind}, waiting at the door', kinds: { kurta: 'in the kurta', shirt: 'in the shirt', sari: 'in the sari', jacket: 'in the jacket' } as Record<string, string> },
    lines: {
      key: ['At the reception window: the key board has a spare key.', 'The manager hands it over. The plan stands; nothing new opens.', 'In at the door, key in hand.'],
      opened: ['At the reception window: the key board is empty.', 'A new plan goes to the inspector, who checks it and stamps it; then its new rooms open.', 'A key goes up on the board and is handed over; in at the door.'],
      full: ['At the reception window: the key board is empty.', 'Every room in the lodge is already planned: there is nothing more to open.', 'He waits on the pavement for a room to free up.'],
    } as Record<'key' | 'opened' | 'full', [string, string, string]>,
    captions: {
      key: 'A spare key was on the board, so {who} took it: the plan already had room for one more guest, and nothing new opened.',
      opened: 'The board was empty, so the desk planned {rooms} more: enough that every guest, the newcomer too, keeps a bed even if any one floor closes. The inspector checked the plan before it opened.',
      full: 'Every room is already planned, so there was nothing more to open: {who} waits for one to free up.',
    } as Record<string, string>,
    link: { href: '#fleetright-how', text: 'How it works ↓' },
    stamps: { key: 'KEY', opened: 'ROOM OPENED', full: 'NO ROOM', passed: 'PASSED' },
  },
  /** the room's controls in the scene, on the wall of the shop to the left (lib/cast-fr; [DRAFT]) */
  switches: { group: 'The street’s controls', crowd: 'Crowd in the street', floor: 'Floor 3 closed', spoil: 'Hand the inspector a wrong plan' },
};

export type FrState = 'steady' | 'more' | 'fewer' | 'floorOut' | 'floorBack' | `refused-${Rule}`;
