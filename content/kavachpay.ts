// Scene copy for KavachPay. The README gives no measured figure: every card and tag is a design statement or a named
// mechanism from the README, labelled so; nothing here is a result.
import { fig, part, PROJECTS } from './index';
import type { Seg } from './artc';

const EXCEEDED = part('kp.overdraft', 'LIMIT_EXCEEDED'), ZERO = part('kp.overdraft', '0 exposure'), REVOKED = part('kp.revoked', 'GRANT_REVOKED');
const ALLOW = part('kp.decisions', 'ALLOW'), STEP_UP = part('kp.decisions', 'STEP_UP'), DENY = part('kp.decisions', 'DENY'), SIG = part('kp.receipt', 'RSASSA-PSS-SHA-256');
const GUARANTEE = 'Design guarantee · the README gives no load-test figure';

export type KpState = 'steady' | 'naive' | 'burst-wall' | 'burst-naive' | 'burst-full' | 'stepup' | 'revoked' | 'restored';

export const kavachpay = {
  /** the painting's description (its alt text; [DRAFT] in COPY_REVIEW.md where new) */
  alt: 'Painted banking hall at closing time: a framed mandate on an easel, a teller\'s cage with a brass grille and a limit dial on its crest, a receipt desk with a seal press and a spike, the round door of the strong room with a peon on his stool, customers by the waiting bench, the agent and its two runners queuing at the cage with their chits, a hanging sign reading “Kavach Bank · Banking hours 10.30 to 3.30”, and in the foreground a writing desk with an inkwell, a passbook and deposit slips.',
  caseNo: 'Case No. 4',
  question: ['The overspending', 'agent'],
  headline: 'Spending only what was signed for',
  sentence: 'KavachPay lets AI agents spend only inside signed limits, and every decision comes with a signed receipt.',
  // no measured results exist for KavachPay: the house line says what is below instead of "Real results below"
  sim: 'A simulation of how KavachPay works. What the README guarantees is below.',
  role: 'A team project', credits: PROJECTS.find((p) => p.slug === 'kavachpay')!.credits,
  caption: ['Time is compressed and the amounts are made up; real limits roll per ', part('kp.velocity', 'TRANSACTION, DAILY, WEEKLY, or MONTHLY'), ' interval. "Check, then pay" shows the ', part('kp.doublespend', 'multi-agent double-spend vulnerability'), ' KavachPay solves. The README gives no load-test figure, so nothing here is measured.'] as Seg[],
  controls: { check: 'Limit check', burst: 'Send a burst', revoke: 'Revoke the mandate', restore: 'Restore the mandate' },
  modes: { wall: 'Reserve first (KavachPay)', naive: 'Check, then pay' },
  live: {
    steady: ['Reserve first. Each chit holds its amount against the limit before it is paid, so the dial can reach the red line but never pass it. Every decision is sealed on a receipt.'] as Seg[],
    naive: ['Check, then pay. One chit at a time this looks the same: each checks what has been paid, then pays a moment later. Send a burst to see the gap.'] as Seg[],
    'burst-wall': ['A burst of chits arrived at once. Each held its amount in turn, and the ones that would pass the limit were refused at the limit. Nothing past the limit was paid.'] as Seg[],
    'burst-naive': ['A burst arrived at once. Every chit checked the same balance before any was paid, so all paid and the dial passed the limit: the double spend that reserving first prevents.'] as Seg[],
    'burst-full': ['A burst arrived while the limit was already used, so every chit was refused. The limit rolls over in a few seconds; then the burst is ready again.'] as Seg[],
    stepup: ['A chit over the automatic cap went to a person to confirm first; only then does the teller decide it.'] as Seg[],
    revoked: ['The mandate is revoked. Held reservations were released, and every chit after it is refused, from the agent and from both runners.'] as Seg[],
    restored: ['The mandate is signed again, and chits are decided against the limit as before.'] as Seg[],
  } satisfies Record<KpState, Seg[]>,
  verdict: ['Chits that arrived together were held one at a time, so none was paid past the limit.', 'And every decision, yes or no, is sealed on a receipt.'],
  tags: {
    wall: { anchor: 'tag.wall', for: 'vault', kind: 'tag' as const, show: 'calm', lines: [part('kp.nooverdraft.claim', 'zero overdrafts'), 'chits held one at a time', 'design statement'] as Seg[] },
    refused: { anchor: 'tag.wall', for: 'vault', kind: 'stamp' as const, show: 'refused', lines: [EXCEEDED, ZERO, 'the README\'s failure mode'] as Seg[] },
    over: { anchor: 'tag.wall', for: 'vault', kind: 'stamp' as const, show: 'over', lines: ['Overdrawn', 'checked, then paid', 'the gap KavachPay closes'] as Seg[] },
    cage: { anchor: 'tag.cage', for: 'cage', kind: 'tag' as const, show: 'cage', lines: [part('kp.twophase', 'two-phase reservation protocol'), 'held first, then paid'] as Seg[] },
    stepup: { anchor: 'tag.cage', for: 'cage', kind: 'stamp' as const, show: 'stepup', lines: [STEP_UP, 'over the cap:', 'a person confirms'] as Seg[] },
    revoked: { anchor: 'tag.cage', for: 'cage', kind: 'stamp' as const, show: 'revoked', lines: [REVOKED, 'rejected immediately', 'agent and runners'] as Seg[] },
    receipt: { anchor: 'tag.receipt', for: 'seal', kind: 'tag' as const, show: 'any', lines: [SIG, 'seals every decision:', [ALLOW, ' · ', STEP_UP, ' · ', DENY]] as (Seg | Seg[])[] },
    mandate: { anchor: 'tag.mandate', for: 'mandate', kind: 'tag' as const, show: 'any', lines: [part('kp.bounded', 'bounded by the parent grant'), 'each runner\'s limit', 'sits inside the agent\'s'] as Seg[] },
  },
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
  // the agent and its runners waiting at the cage, each with a chit (lib/cast-kp): the group's and each button's name ({who} {amount}),
  // the one-time hint, what each still frame shows for each outcome, the ending in plain words with a link to the case below, and the
  // receipt's stamp in the still frames. Amounts invented (Rs. 100 is a tenth of the limit). [DRAFT]
  cast: {
    group: 'The queue at the cage: pick someone to hand in a chit',
    label: '{who}, with a chit for {amount}: hand it in',
    hint: 'try one',
    start: '{who} hands in a chit for {amount}.',
    who: ['The agent', 'Runner 1', 'Runner 2'] as [string, string, string],
    frames: ['{f0}', '{f1}', '{f2}'],
    lines: {
      allow: ['A chit for {amount} goes through the window.', 'The teller holds the amount against the limit, then pays it.', 'Paid. The receipt is sealed and spiked; he gets a copy.'],
      naive: ['A chit for {amount} goes through the window.', 'The teller checks what has been paid so far, then pays it.', 'Paid. One chit alone looks the same either way.'],
      stepup: ['A chit for {amount} goes through the window.', 'It is over the automatic cap: the bell rings and a person confirms it.', 'Confirmed, held, then paid. The receipt is sealed.'],
      limit: ['A chit for {amount} goes through the window.', 'Paying it would pass the mandate’s limit.', 'Refused at the limit. The refusal is sealed on a receipt too.'],
      runner: ['A chit for {amount} goes through the window.', 'Paying it would pass this runner’s own limit, inside the agent’s.', 'Refused at the runner’s limit. The refusal is sealed too.'],
      revoked: ['A chit for {amount} goes to the window.', 'The mandate is revoked: the shutter is down.', 'Refused at once. The refusal is sealed on a receipt.'],
    } as Record<'allow' | 'naive' | 'stepup' | 'limit' | 'runner' | 'revoked', [string, string, string]>,
    captions: {
      allow: '{who}’s {amount} was held against the limit first, then paid, and the decision sealed on a receipt.',
      naive: 'Paid after checking what was already paid. One chit alone looks the same; send a burst to see why KavachPay holds first.',
      stepup: '{amount} is over the automatic cap, so a person confirmed it before it was held and paid.',
      limit: 'Refused at the limit: paying {amount} would pass what the mandate allows. Even a refusal gets a sealed receipt.',
      runner: 'Refused: {amount} would pass this runner’s own limit, which sits inside the agent’s.',
      revoked: 'The mandate is revoked, so the chit was refused at once, and the refusal sealed on a receipt.',
    } as Record<string, string>,
    link: { href: '#kavachpay-how', text: 'How it works ↓' },
    stamps: { paid: 'PAID', refused: 'REFUSED' },
  },
  // the room's controls as period controls in the scene, on the wall by the mandate (the same state as the plates below). [DRAFT]
  switches: { group: 'The bank’s controls', check: 'Limit check', wall: 'Reserve first', naive: 'Check, then pay', burst: 'Burst at the window', revoked: 'Mandate revoked' },
  objects: {
    vault: { label: 'Strong room', text: 'The strong room, X-rayed: the limit wall. One compartment for each tenth of the limit; a chit fills its share while it is held, and keeps it once paid. Under "check, then pay", a burst spills past the wall.' },
    cage: { label: 'Teller\'s cage', text: 'The teller\'s cage, X-rayed: two trays in the counter. A chit is first held, counted against the limit, and only then paid. The dial shows what is paid, and the arc beside it what is held.' },
    seal: { label: 'Seal press', text: 'The receipt desk, X-rayed: every decision, yes, no, or wait for a person, is sealed and put on the spike, and each seal can be checked later.' },
    mandate: { label: 'The mandate', text: 'The mandate under UV: the agent\'s limit, each runner\'s smaller limit inside it, and the signature.' },
  },
};
