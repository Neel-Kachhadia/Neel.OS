// The one source for festivals on the whole site. On a festival's own day in India the street celebrates it (lib/festive.ts, fetched
// only then); on every other day nothing of it shows. NeuroFin's calendar names the next one a shop plans for, as a word only.
//
// Dates, one per festival: the day Mumbai celebrates it, from the first of these that names it:
//   MH    Government of Maharashtra, public holidays 2027 (General Administration Department, 21 December 2026, 24 days), read at
//         corridalegal.com/maharashtra-public-holidays-2027
//   DoPT  Central Government offices in Maharashtra, restricted holidays 2027, read at
//         staffnews.in/2026/12/maharashtra-central-government-holidays-2027.html (the Delhi list of 16 July 2026 says the same)
//   PAN   a panchang for Mumbai, drikpanchang.com
// Eid dates depend on the sighting of the moon. Extend the table before the last date passes (a test fails 60 days before).

/** One the street celebrates: its name, and one true sentence for the paper by the tram. */
export type Festival = { id: 'sankranti' | 'republic'; name: string; line: string; days: string[]; source: string };
export const STREET: Festival[] = [
  // (MH does not list it; DoPT: Thursday 14 January. PAN counts the day after, 15 January, because the sun crosses at 9.14 in the evening)
  { id: 'sankranti', name: 'Makar Sankranti', line: 'Makar Sankranti brings kites over the roofs.', days: ['2027-01-14'], source: 'DoPT' },
  { id: 'republic', name: 'Republic Day', line: 'India’s first Republic Day was 26 January 1950.', days: ['2027-01-26'], source: 'MH' },
];

// What NeuroFin's shop plans for (the README's "festive financial planning"): the next on this fixed list, never picked at random.
// The name is a label, not a figure. 2026 from the Government of India's gazetted list; 2027 from published calendars, checked again
// against the lists above when a festival comes to the street.
export const FESTIVALS: [date: string, name: string][] = [
  ['2026-01-14', 'Makar Sankranti'], ['2026-03-04', 'Holi'], ['2026-03-21', 'Eid al-Fitr'], ['2026-05-27', 'Eid al-Adha'],
  ['2026-08-26', 'Onam'], ['2026-10-11', 'Navratri'], ['2026-11-08', 'Diwali'], ['2026-12-25', 'Christmas'],
  ['2027-01-14', 'Makar Sankranti'], ['2027-03-10', 'Eid al-Fitr'], ['2027-03-22', 'Holi'], ['2027-05-17', 'Eid al-Adha'],
  ['2027-09-12', 'Onam'], ['2027-09-30', 'Navratri'], ['2027-10-29', 'Diwali'], ['2027-12-25', 'Christmas'],
  ['2028-01-15', 'Makar Sankranti'],
];

/** Today's date in India as YYYY-MM-DD (IST is UTC+5:30 all year), wherever the visitor is. */
export const istDate = (now = Date.now()) => new Date(now + 5.5 * 3600e3).toISOString().slice(0, 10);

/** The festivals of a visit that starts now: none on an ordinary day, and none after the table ends. `?day=2027-01-26` in the address
 *  shows that day instead (for testing); a day that is none shows the ordinary street. */
export function today(search = '', now = Date.now()): Festival[] {
  const day = new URLSearchParams(search).get('day') ?? istDate(now); return STREET.filter((f) => f.days.includes(day));
}

/** The published site waits for Neel's OK (order of 2 January 2027: only part 1 goes live unasked): there every day is an ordinary one until this
 *  list is emptied. Previews and this PC show the festivals. */
export const WAITS = ['neelkachhadia.vercel.app', 'neel-os.vercel.app'];

/** The next festival on the list, today's included; days until it. Past the table's end, the last entry. */
export function nextFestival(now = Date.now()) {
  const today = istDate(now), f = FESTIVALS.find(([d]) => d >= today) ?? FESTIVALS[FESTIVALS.length - 1];
  return { name: f[1], date: f[0], days: Math.max(0, Math.round((Date.parse(f[0]) - Date.parse(today)) / 864e5)) };
}

/** What the street hangs out today (lib/festive.ts sets it; lib/street.ts draws it): over the sky and behind the houses; on the pavement. */
export const decked: { on: null | { sky: Deck; pavement: Deck } } = { on: null };
type Deck = (x: CanvasRenderingContext2D, P: import('./street').Painted, slide: number, t: number) => void;
