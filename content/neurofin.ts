// Scene copy for NeuroFin. The README lists features and gives no measured figure: every card and tag is a feature as the README
// lists it, labelled so. Every rupee, bill and split in the scene is invented and says so.
import { fig, part } from './index';
import type { Seg } from './artc';

const CLASSIFY = part('nf.tax', 'expense classification'), BUDGET = part('nf.budget', 'budgeting, saving, goals'), FESTIVE = part('nf.festive', 'festive financial planning');
const ROLES = part('nf.agents', 'role-based intelligence'), FEATURE = 'Feature, as the README lists it · no measured figures';

export const neurofin = {
  /** the painting's description (its alt text; [DRAFT] in COPY_REVIEW.md where new) */
  alt: 'An open account book seen from straight above on a shop counter in 1950s Bombay. A month of expense slips lies in a heap over the ruled columns Savings, Spending and Goals. An open goals jar stands on the right page beside a calendar leaf, and the shopkeeper’s hand rests on the fold with a red pen.',
  caseNo: 'Case No. 6',
  question: ['Follow the', 'money'],
  sentence: 'NeuroFin sorts your spending, savings and goals and suggests what to do next.',
  caption: ['The expenses, amounts and kinds are invented, and NeuroFin’s own classifier is not run here. The README lists ', BUDGET, ' and ', CLASSIFY, '.'] as Seg[],
  verdict: ['Every rupee was sorted into its kind before any advice was given.', 'Sorted money can be followed; one drawer can\'t.'],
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
};
