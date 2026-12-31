// Scene copy for KavachPay. The README gives no measured figure: every card and tag is a design statement or a named
// mechanism from the README, labelled so; nothing here is a result.
import { fig, part } from './index';
import type { Seg } from './artc';

const EXCEEDED = part('kp.overdraft', 'LIMIT_EXCEEDED'), ZERO = part('kp.overdraft', '0 exposure'), REVOKED = part('kp.revoked', 'GRANT_REVOKED');
const STEP_UP = part('kp.decisions', 'STEP_UP'), SIG = part('kp.receipt', 'RSASSA-PSS-SHA-256');
const GUARANTEE = 'Design guarantee · the README gives no load-test figure';

const TOGETHER = 'Built together by Neel Kachhadia, Arnav Bhandari, Kalp Rambhia and NASHG80.';

export const kavachpay = {
  /** the painting's description (its alt text; [DRAFT] in COPY_REVIEW.md where new) */
  alt: 'Painted banking hall at closing time: a framed mandate on an easel, a teller\'s cage with a brass grille and a limit dial on its crest, a receipt desk with a seal press and a spike, the round door of the strong room with a peon on his stool, customers by the waiting bench, the agent and its two runners queuing at the cage with their chits, a hanging sign reading “Kavach Bank · Banking hours 10.30 to 3.30”, and in the foreground a writing desk with an inkwell, a passbook and deposit slips.',
  caseNo: 'Case No. 4',
  question: ['The overspending', 'agent'],
  sentence: 'KavachPay lets AI agents spend only inside signed limits, and every decision comes with a signed receipt.',
  together: TOGETHER,
  caption: ['The amounts are made up; real limits roll per ', part('kp.velocity', 'TRANSACTION, DAILY, WEEKLY, or MONTHLY'), ' interval. Reserving first is how KavachPay solves the ', part('kp.doublespend', 'multi-agent double-spend vulnerability'), '. The README gives no load-test figure, so nothing here is measured.'] as Seg[],
  verdict: ['Chits that arrived together were held one at a time, so none was paid past the limit.', 'And every decision, yes or no, is sealed on a receipt.'],
  // design statements only, each labelled so
  cards: [
    { say: 'Refused at the limit', big: EXCEEDED, label: ['a payment that would pass the limit fails as one step, with ', ZERO] as Seg[], cls: GUARANTEE },
    { say: 'A signed receipt for every decision', big: SIG, label: ['yes, wait for a person, or no: each is sealed so anyone can check it later'] as Seg[], cls: 'Design · the README names the signing scheme' },
    { say: 'Revoked means refused', big: REVOKED, label: ['after a revocation, every later request is refused at once, from the agent and every runner'] as Seg[], cls: GUARANTEE },
    { say: 'A person confirms large payments', big: STEP_UP, label: ['over the automatic cap, a person confirms before the payment is decided'] as Seg[], cls: 'Design statement' },
  ],
  how: [
    { term: 'Mandate', plain: 'A signed grant of spending authority: how much an agent may spend, over which window. Here, the letter on the easel.', f: fig('kp.velocity') },
    { term: 'Atomic limit wall', plain: 'Each payment first reserves its amount against the limit, in one indivisible step, and only then pays; requests that arrive together are reserved one at a time, so together they can never pass the limit.', f: fig('kp.twophase') },
    { term: 'Double spend', plain: 'Without reserving first, agents working in parallel can each check the same balance and all pay. The README says KavachPay solves this.', f: fig('kp.doublespend') },
    { term: 'Step-up', plain: 'Under the automatic cap a payment is approved on its own; over it, a person confirms first.', f: fig('kp.stepup') },
    { term: 'Delegation', plain: 'An agent can give runners (sub-agents) smaller budgets of their own; a runner can never hold more than its parent.', f: fig('kp.bounded') },
    { term: 'Revocation', plain: 'Revoking the mandate reaches every runner and every pending reservation at once.', f: fig('kp.revoke') },
    { term: 'Signed receipt', plain: 'Every decision, allow, step-up or deny, is written to a receipt that cannot be changed, signed with an asymmetric key so anyone can check it later.', f: fig('kp.decisions') },
  ],
};
