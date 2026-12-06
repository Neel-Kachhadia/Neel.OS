// Scene copy for NeuroFin. The README lists features and gives no measured figure: every card and tag is a feature as the README
// lists it, labelled so. Every rupee, bill and split in the scene is invented and says so. Drafts are marked and must be rewritten by Neel.
import { fig, part } from './index';
import type { Seg } from './artc';
import { MONTH, type Kind } from '@/lib/neurofin-sim';

const CLASSIFY = part('nf.tax', 'expense classification'), BUDGET = part('nf.budget', 'budgeting, saving, goals'), FESTIVE = part('nf.festive', 'festive financial planning');
const ROLES = part('nf.agents', 'role-based intelligence'), FEATURE = 'Feature, as the README lists it · no measured figures';

export type NfState = 'sorted' | 'sorted-payday' | 'sorted-low' | 'sorted-festival' | 'sorted-short' | 'drawer' | 'drawer-payday' | 'drawer-short';

/** The kinds as the scene names them (the sim's own set, not NeuroFin's), and as the clerk writes them in the margin, in Gujarati. */
export const KINDS: Record<Kind, { en: string; gu: string }> = {
  salary: { en: 'salary', gu: 'પગાર' }, groceries: { en: 'groceries', gu: 'કરિયાણું' }, travel: { en: 'travel', gu: 'ભાડું' },
  rent: { en: 'rent', gu: 'ઘરભાડું' }, bills: { en: 'bills', gu: 'બિલ' }, festival: { en: 'festival', gu: 'તહેવાર' },
};

export const neurofin = {
  caseNo: 'Case No. 6',
  question: ['Follow the', 'money'], questionDraft: true,
  headline: 'Every rupee sorted first', headlineDraft: true,
  sentence: 'NeuroFin sorts your spending, savings and goals and suggests what to do next.', sentenceDraft: true,
  // no measured results exist: the house line says the rupees are invented and what is below
  sim: 'A simulation of how NeuroFin works. Every rupee and bill is invented; what the README states is below.',
  role: 'Solo project',
  caption: [`A month of the shop passes in ${MONTH} seconds. The bills, amounts, kinds and the split into tins are invented, and NeuroFin's own classifier is not run here. The README lists `, BUDGET, ' and ', CLASSIFY, '.'] as Seg[], captionDraft: true,
  controls: { mode: 'How the money is kept', hand: 'Hand in a bill', payday: 'Payday' },
  modes: { sorted: 'Sorted by kind (NeuroFin)', drawer: 'One drawer' },
  picks: { groceries: 'Groceries', travel: 'Bus fare', rent: 'Rent', festival: 'Festival gifts' },
  live: {
    sorted: ['Each bill is written in the ledger with its kind in the margin, and paid from its tin: spending, or goals for the festival.'] as Seg[],
    'sorted-payday': ['Payday. The salary is written in, then split three ways: savings, spending and goals.'] as Seg[],
    'sorted-low': ['The spending tin is running low before payday, and the merchant says so: the advice comes from the kinds.'] as Seg[],
    'sorted-festival': ['{festival} is near. Its gifts were set aside in the goals tin from payday on.'] as Seg[],
    'sorted-short': ['A bill was bigger than its tin; the rest came out of savings, and the advice says so.'] as Seg[],
    drawer: ['One drawer: the same bills, written without a kind and paid from one pile. Nobody can say where the money went.'] as Seg[],
    'drawer-payday': ['Payday. The salary goes into the one drawer, with nothing set aside.'] as Seg[],
    'drawer-short': ['The drawer ran short. With no kinds and no tins, nothing showed it coming.'] as Seg[],
  } satisfies Record<NfState, Seg[]>,
  verdict: ['Every rupee was sorted into its kind before any advice was given.', 'Sorted money can be followed; one drawer can\'t.'], verdictDraft: true,
  // written for this room; Neel rewrites them (COPY_REVIEW.md, Case No. 6)
  tagsDraft: true, cardsDraft: true, howDraft: true, objectsDraft: true,
  tags: {
    classify: { anchor: 'tag.ledger', for: 'ledger', kind: 'tag' as const, show: 'sorted', lines: [CLASSIFY, 'each entry gets its kind,', 'pencilled under the ink'] as Seg[] },
    unsorted: { anchor: 'tag.ledger', for: 'ledger', kind: 'stamp' as const, show: 'drawer', lines: ['Unsorted', 'no kind in the margin', 'nothing to follow'] as Seg[] },
    budget: { anchor: 'tag.register', for: 'register', kind: 'tag' as const, show: 'sorted', lines: [BUDGET, 'one till,', 'three chutes'] as Seg[] },
    drawer: { anchor: 'tag.register', for: 'register', kind: 'stamp' as const, show: 'drawer', lines: ['One drawer', 'every rupee in one pile'] as Seg[] },
    festive: { anchor: 'tag.tins', for: 'tins', kind: 'tag' as const, show: 'sorted', lines: [FESTIVE, 'the goals tin is filled', 'before the festival'] as Seg[] },
    empty: { anchor: 'tag.tins', for: 'tins', kind: 'stamp' as const, show: 'drawer', lines: ['Empty tins', 'nothing set aside'] as Seg[] },
    roles: { anchor: 'tag.edition', for: 'edition', kind: 'tag' as const, show: 'any', lines: [ROLES, 'a clerk, a cashier,', 'a merchant: one role each'] as Seg[] },
  },
  // features as the README lists them, each labelled so
  cards: [
    { say: 'Every expense sorted into its kind', big: CLASSIFY, label: ['each expense is given its kind, and the budgeting and the advice are built on the kinds'] as Seg[], cls: FEATURE },
    { big: BUDGET, label: ['money kept apart for spending, saving and goals, with advice on each'] as Seg[], cls: FEATURE },
    { big: FESTIVE, label: ['the next festival is planned for ahead of time, alongside forecasting'] as Seg[], cls: FEATURE },
    { big: ROLES, label: ['the work is split between AI agents, each with its own role'] as Seg[], cls: FEATURE },
  ],
  how: [
    { term: 'What it is', plain: 'An AI financial planning platform: insights for budgeting, investments, tax and goals.', f: fig('nf.what') },
    { term: 'Agents with roles', plain: ['An ', ROLES, ' system: each agent has its own job. Here, the clerk, the cashier and the merchant.'] as Seg[], f: fig('nf.agents') },
    { term: 'Expense classification', plain: 'Each expense is given its kind. Here, the clerk writes the kind in the ledger\'s margin.', f: fig('nf.tax') },
    { term: 'Budgeting, saving, goals', plain: 'Money is kept apart for spending, saving and goals, with personalised insights on each. Here, the three tins.', f: fig('nf.budget') },
    { term: 'Insights', plain: 'Personalised advice on budgeting, investments, tax and goals. Here, the merchant\'s notes on the spike.', f: fig('nf.insights') },
    { term: 'Tax optimisation', plain: 'Listed beside classification in the README; not shown in this scene.', f: fig('nf.tax') },
    { term: 'Forecasting', plain: 'Tools that look ahead at spending. Here, the pencilled line on the ledger\'s right page.', f: fig('nf.festive') },
    { term: 'Festive planning', plain: 'The next festival is planned for in advance. Here, the goals tin and the calendar.', f: fig('nf.festive') },
    { term: 'Watch it run', plain: 'A walkthrough of NeuroFin itself.', link: { href: 'https://youtu.be/e44duKUrC7k', text: 'Watch it run' } },
  ],
  objects: {
    ledger: { label: 'Ledger', text: 'The ledger, X-rayed: under each inked entry, the clerk\'s pencil note of its kind, and across the right page a pencilled line of next month\'s spending.' },
    register: { label: 'Cash register', text: 'The cash register, opened: a wheel turns to the right chute for each rupee, and three chutes run under the counter to the savings, spending and goals tins.' },
    tins: { label: 'Three tins', text: 'The three tins under ultraviolet: each note carries a mark for what it is set aside for, such as the next festival.' },
    edition: { label: 'Evening paper', text: 'The evening paper under infrared: the print fades and the line from NeuroFin\'s README shows through.' },
  },
};
