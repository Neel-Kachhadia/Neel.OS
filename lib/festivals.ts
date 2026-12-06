// NeuroFin's shop plans for the next festival (the README's "festive financial planning"). Which one: the next on this fixed
// list by today's date in IST, never picked at random. The name is a label, not a figure.
// Dates: the Government of India's 2026 gazetted list where it has one; 2027 from published calendars (DoPT list of 16 July 2026,
// officeholidays.com, hindu-blog.com). Eid dates depend on the sighting of the moon and regional dates can differ by a day,
// which only moves the day the label changes. Extend the table before the last date passes (a test fails 60 days before).

export const FESTIVALS: [date: string, name: string][] = [
  ['2026-01-14', 'Makar Sankranti'], ['2026-03-04', 'Holi'], ['2026-03-21', 'Eid al-Fitr'], ['2026-05-27', 'Eid al-Adha'],
  ['2026-08-26', 'Onam'], ['2026-10-11', 'Navratri'], ['2026-11-08', 'Diwali'], ['2026-12-25', 'Christmas'],
  ['2027-01-15', 'Makar Sankranti'], ['2027-03-10', 'Eid al-Fitr'], ['2027-03-22', 'Holi'], ['2027-05-17', 'Eid al-Adha'],
  ['2027-09-12', 'Onam'], ['2027-09-30', 'Navratri'], ['2027-10-29', 'Diwali'], ['2027-12-25', 'Christmas'],
  ['2028-01-15', 'Makar Sankranti'],
];

/** Today's date in India as YYYY-MM-DD (IST is UTC+5:30 all year). */
export const istDate = (now = Date.now()) => new Date(now + 5.5 * 3600e3).toISOString().slice(0, 10);

/** The next festival on the list, today's included; days until it. Past the table's end, the last entry. */
export function nextFestival(now = Date.now()) {
  const today = istDate(now), f = FESTIVALS.find(([d]) => d >= today) ?? FESTIVALS[FESTIVALS.length - 1];
  return { name: f[1], date: f[0], days: Math.max(0, Math.round((Date.parse(f[0]) - Date.parse(today)) / 864e5)) };
}
