// The first three seconds: the tram comes up the street and its lit windows, with the passengers in profile, pass over the wall Neel's
// name is painted on. Plain shapes worked out on the server (no script); CSS moves them (app/globals.css: passing). On a desktop the
// wall runs down the street, so the light is drawn in the painting's own perspective and only grows from the street's end: along a
// wall, that is how a passing light moves. On a phone the wall faces us and the light goes straight across.
const WARM = '#6B5A30', HEADS = '#10201D';
type Q = [number, number];
/** a passenger's bust in profile, in his window's own measure (0..1 across, 0..1 up); what he wears on his head comes after it */
const BUST: Q[] = [[0.08, 0], [0.11, 0.14], [0.22, 0.25], [0.39, 0.31], [0.43, 0.36], [0.4, 0.405], [0.34, 0.425], [0.33, 0.475], [0.31, 0.5], [0.33, 0.525], [0.27, 0.545], [0.34, 0.605], [0.33, 0.64], [0.36, 0.71], [0.46, 0.75], [0.58, 0.735], [0.67, 0.66], [0.69, 0.55], [0.63, 0.42], [0.66, 0.32], [0.8, 0.26], [0.91, 0.15], [0.94, 0]];
const ON: Record<string, Q[]> = {
  topi: [[0.345, 0.69], [0.4, 0.86], [0.64, 0.85], [0.69, 0.66]], turban: [[0.31, 0.655], [0.32, 0.79], [0.44, 0.9], [0.6, 0.885], [0.73, 0.78], [0.71, 0.61]], hat: [[0.19, 0.68], [0.36, 0.72], [0.41, 0.88], [0.6, 0.88], [0.66, 0.72], [0.84, 0.67], [0.66, 0.64], [0.36, 0.66]],
  bun: [[0.66, 0.59], [0.71, 0.615], [0.77, 0.59], [0.785, 0.53], [0.75, 0.475], [0.69, 0.465], [0.64, 0.5]], paper: [[0, 0.08], [0.03, 0.5], [0.24, 0.46], [0.21, 0.06]], bare: [],
};
const DECKS: [number, number, (string | null)[]][] = [[-0.84, -0.5, ['turban', null, 'topi', 'bun', 'paper', null, 'hat', 'bare']]]; // (the upper deck only: the light crosses the big name and the bare wall, never the small print)
const pts = (q: Q[]) => q.map(([x, y]) => `${Math.round(x)},${Math.round(y)}`).join(' ');

/** `at(u, h)`: where a point of the tram's side falls on the wall; u along it, h its height */
function Side({ at }: { at: (u: number, h: number) => Q }) {
  return <>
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
    <g clipPath="url(#the-wall)"><g className="passing-move"><Side at={(u, h) => { const z = 1 + u * 0.22; return [VX - VX / z, VY + (h * VX) / z]; }} /></g></g>
  </svg>
);
export const PassingWall = () => (
  <svg className="passing passing-wall" viewBox="0 0 390 92" preserveAspectRatio="xMidYMin meet" aria-hidden="true"><g className="passing-move"><Side at={(u, h) => [u * 92, (h + 0.84) * 270]} /></g></svg>
);
/** a shop lamp over the painted name: on once the tram has gone by (the letters themselves take its light: app/globals.css) */
export const Lamp = () => (
  <svg className="lamp" viewBox="0 0 90 60" aria-hidden="true"><path d="M8 56V34C8 10 52 2 58 24" fill="none" stroke="#A9853F" strokeWidth="5" /><path d="M2 48h12v12H2z" fill="#10201D" /><path d="M50 22h16l16 24H34z" fill="#13231C" stroke="#A9853F" strokeWidth="2.5" /><path className="bulb" d="M44 46h28l-5 8H49z" fill="#F0DFAE" /></svg>
);
