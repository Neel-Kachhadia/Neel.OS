// The first three seconds: the tram comes up the street and its lit windows, with the passengers in profile, pass over the wall Neel's
// name is painted on. Plain shapes worked out on the server (no script); CSS moves them (app/globals.css: passing). On a desktop the
// wall runs down the street, so the light is drawn in the painting's own perspective and only grows from the street's end: along a
// wall, that is how a passing light moves. On a phone the wall faces us and the light goes straight across.
const WARM = '#6B5A30', DARK = '#16343B', HEADS = '#10201D';
type Q = [number, number];
/** a passenger's bust in profile, in his window's own measure (0..1 across, 0..1 up); what he wears on his head comes after it */
const BUST: Q[] = [[0.1, 0], [0.15, 0.2], [0.3, 0.29], [0.42, 0.33], [0.42, 0.4], [0.35, 0.42], [0.34, 0.46], [0.29, 0.49], [0.35, 0.56], [0.36, 0.64], [0.42, 0.69], [0.56, 0.7], [0.64, 0.64], [0.66, 0.52], [0.6, 0.42], [0.6, 0.33], [0.76, 0.28], [0.87, 0.16], [0.9, 0]];
const ON: Record<string, Q[]> = {
  topi: [[0.34, 0.63], [0.38, 0.79], [0.64, 0.77], [0.67, 0.62]], turban: [[0.31, 0.61], [0.32, 0.74], [0.44, 0.83], [0.6, 0.81], [0.71, 0.71], [0.69, 0.58]], hat: [[0.2, 0.63], [0.35, 0.67], [0.39, 0.82], [0.61, 0.82], [0.66, 0.67], [0.8, 0.62]],
  bun: [[0.62, 0.62], [0.7, 0.66], [0.79, 0.6], [0.79, 0.5], [0.7, 0.45], [0.63, 0.5]], paper: [[0.02, 0.1], [0.06, 0.5], [0.26, 0.46], [0.24, 0.08]], bare: [],
};
const DECKS: [number, number, (string | null)[]][] = [[-0.8, -0.5, ['turban', null, 'topi', 'bun', 'paper', null, 'hat', 'bare']], [-0.3, -0.02, [null, 'hat', 'bun', 'bare', null, 'topi', 'paper', 'turban']]];
const pts = (q: Q[]) => q.map(([x, y]) => `${Math.round(x)},${Math.round(y)}`).join(' ');

/** `at(u, h)`: where a point of the tram's side falls on the wall; u along it, h its height */
function Side({ at, body }: { at: (u: number, h: number) => Q; body: [number, number] }) {
  return <>
    <polygon points={pts([at(-0.3, body[0]), at(8.3, body[0]), at(8.3, body[1]), at(-0.3, body[1])])} fill={DARK} />
    {DECKS.flatMap(([top, foot, who]) => who.map((w, i) => { const on = (q: Q[]) => pts(q.map(([u, v]) => at(i + 0.08 + u * 0.84, foot + (top - foot) * v))); return (
      <g key={`${top}${i}`}><polygon points={on([[0, 0], [1, 0], [1, 1], [0, 1]])} fill={WARM} />{w && <><polygon points={on(BUST)} fill={HEADS} />{ON[w].length > 0 && <polygon points={on(ON[w])} fill={HEADS} />}</>}</g>
    ); }))}
  </>;
}
/** desktop: image px of the painting (1440 x 900), its vanishing point and its left wall */
const VX = 789, VY = 620, WALL: Q[] = [[0, 0], [656, 0], [640, 675], [313, 797], [200, 900], [0, 900]];
export const PassingStreet = () => (
  <svg className="passing passing-street" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <clipPath id="the-wall"><polygon points={pts(WALL)} /></clipPath>
    <g clipPath="url(#the-wall)"><g className="passing-move"><Side body={[-0.95, 0.3]} at={(u, h) => { const z = 1 + u * 0.15; return [VX - VX / z, VY + (h * VX) / z]; }} /></g></g>
  </svg>
);
export const PassingWall = () => (
  <svg className="passing passing-wall" viewBox="0 0 390 440" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><g className="passing-move"><Side body={[-1, 0.4]} at={(u, h) => [u * 150, 400 + h * 400]} /></g></svg>
);
/** the two lamps over the painted name, and their light on the wall: on once the tram has gone by */
export const Lamps = () => (
  <svg className="lamps" viewBox="0 0 600 420" preserveAspectRatio="none" aria-hidden="true"><path className="lit" d="M116 0h54L372 366C330 424 -30 428 -64 366ZM430 0h54L664 366C620 428 250 424 228 366Z" fill={WARM} /></svg>
);
export const Lamp = () => (
  <svg className="lamp" viewBox="0 0 90 60" aria-hidden="true"><path d="M8 56V34C8 10 52 2 58 24" fill="none" stroke="#A9853F" strokeWidth="5" /><path d="M2 48h12v12H2z" fill="#10201D" /><path d="M50 22h16l16 24H34z" fill="#13231C" stroke="#A9853F" strokeWidth="2.5" /><path className="bulb" d="M44 46h28l-5 8H49z" fill="#F0DFAE" /></svg>
);
