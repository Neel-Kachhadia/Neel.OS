// NeuroFin, as a merchant's account shop. Errand boys bring bills (slips); the clerk writes each into the ledger; the cashier rings
// it up. "Sorted by kind" (NeuroFin's expense classification): each entry gets its kind in the margin, the salary is split into
// three tins (savings, spending, goals), each bill is paid from its tin, and the merchant's advice is built on the kinds.
// "One drawer": the same bills and the same salary, all in the register's drawer; no kinds, so no tin and no advice can be told apart.
// Mechanism only. Every rupee, bill, split and day here is invented; NeuroFin's own classifier is not run: each slip's kind is set
// in advance. The README states the features (budgeting, saving, goals; expense classification; festive planning), not these numbers.

export type Mode = 'sorted' | 'drawer';
export type Kind = 'groceries' | 'travel' | 'rent' | 'bills' | 'festival' | 'salary';
export type Tin = 'savings' | 'spending' | 'goals';
export type Pick = 'groceries' | 'travel' | 'rent' | 'festival';
export const TINS: Tin[] = ['savings', 'spending', 'goals'];

export const MONTH = 48, DAYS = 30, DAY = MONTH / DAYS; // a month of the shop passes in 48 s
export const SALARY = 30000, SPLIT: Record<Tin, number> = { savings: 0.2, spending: 0.7, goals: 0.1 }; // invented
export const FESTIVAL_DAY = 26, LOW = 0.15; // the festival falls late in the month; the spending tin is low under 15% of its share
const WALK = 2.2, LINGER = 0.7, WRITE = 1.1, FLY = 0.6, EVERY = 3.4;
const SLIPS: Record<Exclude<Kind, 'salary'>, { text: string[]; amt: [number, number] }> = {
  groceries: { text: ['Groceries', 'Vegetables', 'Milk, a month'], amt: [380, 1400] },
  travel: { text: ['Bus pass', 'Train fare', 'Taxi'], amt: [60, 420] },
  rent: { text: ['Rent'], amt: [7000, 7000] },
  bills: { text: ['Electricity', 'Telephone'], amt: [600, 1100] },
  festival: { text: ['Sweets and gifts'], amt: [1800, 2600] },
};
export const TIN_OF: Record<Exclude<Kind, 'salary'>, Tin> = { groceries: 'spending', travel: 'spending', rent: 'spending', bills: 'spending', festival: 'goals' };
const hash = (i: number, k = 1) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const round10 = (v: number) => Math.round(v / 10) * 10;

export type Slip = { id: number; kind: Kind; text: string; amount: number };
export type Entry = Slip & { at: number; sorted: boolean; from?: Tin | 'drawer'; short?: number };
export type Advice = { id: number; at: number; kind: 'split' | 'biggest' | 'low' | 'festival' | 'short' | 'unsorted'; about?: Kind; days?: number };
type Boy = { slip: Slip; who: number; born: number; at?: number; back?: number };
type Coin = { id: number; from: Tin | 'drawer' | 'out'; to: Tin | 'drawer' | 'out'; born: number };

export function createSim() {
  let t = 0, n = 0, month0 = 0, mode: Mode = 'sorted', next = 1.2, paid = 0, income = 0, lastLow = -1e9, festivalWarned = -1, entriesSince = 0, salaryDue = true;
  const tins: Record<Tin, number> = { savings: 0, spending: 0, goals: 0 }; let drawer = 0;
  const queue: Slip[] = [], boys: Boy[] = [], entries: Entry[] = [], advice: Advice[] = [], coins: Coin[] = [], written: (Entry & { due: number })[] = [];
  const byKind: Partial<Record<Kind, number>> = {}, due = new Set<string>();

  const day = () => Math.min(DAYS, Math.floor((t - month0) / DAY) + 1);
  const make = (kind: Exclude<Kind, 'salary'>): Slip => { const id = n++, s = SLIPS[kind], h = hash(id, 3); return { id, kind, text: s.text[Math.floor(hash(id, 5) * s.text.length)], amount: round10(s.amt[0] + (s.amt[1] - s.amt[0]) * h) }; };
  const coin = (from: Coin['from'], to: Coin['to'], k = 3) => { for (let i = 0; i < k; i++) coins.push({ id: n++, from, to, born: t + i * 0.12 }); };
  const say = (a: Omit<Advice, 'id' | 'at'>) => { advice.push({ id: n++, at: t, ...a }); if (advice.length > 30) advice.shift(); };

  /** The salary comes in: written as a credit, then split into the tins (sorted) or kept in the drawer. */
  function payday() {
    month0 = t; salaryDue = false; festivalWarned = -1; for (const k of Object.keys(byKind) as Kind[]) delete byKind[k]; due.clear();
    const e: Entry = { id: n++, kind: 'salary', text: 'Salary', amount: SALARY, at: t, sorted: mode === 'sorted' };
    entries.push(e); income += SALARY; written.push({ ...e, due: t + WRITE });
  }
  function settle(e: Entry) {
    if (e.kind === 'salary') {
      if (mode === 'sorted') { for (const k of TINS) { tins[k] += SALARY * SPLIT[k]; coin('drawer', k, 2); } say({ kind: 'split' }); }
      else { drawer += SALARY; coin('out', 'drawer', 4); }
      return;
    }
    if (mode === 'sorted') {
      const tin = TIN_OF[e.kind]; let need = e.amount, from: Tin = tin;
      const take = Math.min(need, tins[tin]); tins[tin] -= take; need -= take;
      // a tin that cannot cover a bill: the rest comes from savings, and the advice says so
      if (need > 0) { const s = Math.min(need, tins.savings); tins.savings -= s; need -= s; from = 'savings'; }
      if (need > 0) { e.short = need; say({ kind: 'short', about: e.kind }); }
      paid += e.amount - need; e.from = from; coin(tin, 'out'); byKind[e.kind] = (byKind[e.kind] ?? 0) + e.amount;
      if (tin === 'spending' && tins.spending < SALARY * SPLIT.spending * LOW && t - lastLow > 8) { lastLow = t; say({ kind: 'low', days: DAYS - day() + 1 }); }
      else if (++entriesSince >= 4) { entriesSince = 0; const big = (Object.entries(byKind) as [Kind, number][]).filter(([k]) => k !== 'rent').sort((a, b) => b[1] - a[1])[0]; if (big) say({ kind: 'biggest', about: big[0] }); }
    } else {
      const take = Math.min(e.amount, drawer); drawer -= take; paid += take; e.from = 'drawer'; if (take < e.amount) e.short = e.amount - take; coin('drawer', 'out');
      // the merchant can only look at one pile: nothing says where the money went
      if (++entriesSince >= 4 || e.short) { entriesSince = 0; say({ kind: 'unsorted' }); }
    }
  }

  function advance(to: number) {
    const h = 1 / 30;
    while (t < to) {
      t = Math.min(to, t + h);
      if (salaryDue || t - month0 >= MONTH) payday();
      const d = day();
      // the month's fixed bills, and the festival late in the month; set aside in the goals tin from payday on
      if (d >= 3 && !due.has('rent')) { due.add('rent'); queue.push(make('rent')); }
      if (d >= 10 && !due.has('bills')) { due.add('bills'); queue.push(make('bills')); }
      if (d >= FESTIVAL_DAY && !due.has('festival')) { due.add('festival'); queue.push(make('festival')); }
      if (d >= FESTIVAL_DAY - 6 && festivalWarned < 0 && mode === 'sorted') { festivalWarned = t; say({ kind: 'festival', days: FESTIVAL_DAY - d }); }
      if (t >= next) { queue.push(make(hash(n, 9) < 0.62 ? 'groceries' : 'travel')); next = t + EVERY * (0.7 + 0.6 * hash(n, 11)); }
      // two errand boys: a slip goes out with whichever is back at the door
      if (queue.length && boys.filter((b) => b.back === undefined).length < 2 && !boys.some((b) => t - b.born < 0.9)) { const s = queue.shift()!; boys.push({ slip: s, who: s.id % 2, born: t }); }
      for (const b of boys) if (b.at === undefined && t - b.born >= WALK) { b.at = t; const e: Entry = { ...b.slip, at: t, sorted: mode === 'sorted' }; entries.push(e); written.push({ ...e, due: t + WRITE }); }
      for (const b of boys) if (b.at !== undefined && b.back === undefined && t - b.at >= LINGER) b.back = t;
      for (let i = boys.length - 1; i >= 0; i--) if (boys[i].back !== undefined && t - boys[i].back! > WALK) boys.splice(i, 1);
      for (let i = written.length - 1; i >= 0; i--) if (t >= written[i].due) { const w = written.splice(i, 1)[0], e = entries.find((x) => x.id === w.id)!; e.sorted = mode === 'sorted'; settle(e); }
      for (let i = coins.length - 1; i >= 0; i--) if (t - coins[i].born > FLY) coins.splice(i, 1);
      if (entries.length > 60) entries.splice(0, entries.length - 60);
    }
  }

  return {
    get t() { return t; },
    /** Switching pours the tins into the drawer, or splits the drawer into the tins by the same shares. */
    set(o: { mode?: Mode }) {
      if (!o.mode || o.mode === mode) return; mode = o.mode;
      if (mode === 'drawer') { for (const k of TINS) { drawer += tins[k]; if (tins[k]) coin(k, 'drawer', 2); tins[k] = 0; } }
      else { const d = drawer; drawer = 0; for (const k of TINS) { tins[k] += d * SPLIT[k]; coin('drawer', k, 2); } }
      entriesSince = 0;
    },
    /** A bill handed in by the visitor: the next boy brings it. */
    hand(kind: Pick) { const s = make(kind); queue.unshift(s); return s.id; },
    /** Payday now: the month starts again with the salary. */
    payday() { salaryDue = true; },
    advance,
    view() {
      const d = day();
      return {
        t, mode, day: d, festivalIn: Math.max(0, FESTIVAL_DAY - d), tins: { ...tins }, drawer, paid, income,
        shares: TINS.map((k) => tins[k] / Math.max(1, SALARY * SPLIT[k])) as [number, number, number],
        entries: entries.slice(-9).map((e) => ({ ...e, age: t - e.at, writing: written.some((w) => w.id === e.id) })),
        boys: boys.map((b) => ({ id: b.slip.id, who: b.who, kind: b.slip.kind, p: b.back !== undefined ? 1 + (t - b.back) / WALK : b.at !== undefined ? 1 : (t - b.born) / WALK })),
        coins: coins.filter((c) => t >= c.born).map((c) => ({ ...c, p: (t - c.born) / FLY })),
        advice: advice.slice(-4).map((a) => ({ ...a, age: t - a.at })),
        queued: queue.length,
      };
    },
    /** For tests: every entry kept, and the money accounted for. */
    entries: () => [...entries], adviceAll: () => [...advice],
  };
}
