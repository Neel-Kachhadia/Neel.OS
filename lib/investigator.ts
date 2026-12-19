// The Investigator: one look everywhere he appears (the tram's saloon, the street, every room): fedora, long coat, his case file under
// the arm, the hand lamp. Drawn through one rig, so his final art (art/investigator/, Neel's) replaces the code-drawn figure in one
// place: a rig registered with useInvestigatorRig draws him from then on; until then (and wherever it declines) lib/people draws him,
// or the block figure before lib/people has loaded. Main bundle: kept tiny (the street draws him before any room's code is in).
import { person, type Who, type Drawn } from './sprites';

/** His look: a generic face (not Neel's likeness), the coat and fedora, the case file (brass manila) and the hand lamp. */
export const investigatorLook: Who = { kind: 'coat', hat: 'fedora', cloth: '#D5DFCE', cloth2: '#5A4A38', skin: '#7A5236', seed: 21, age: 0.15, build: 0.1, file: '#A9853F', hold: 'lamp' };

/** What a scene asks of him this frame (pose, gait, facing, the lamp raised, the notebook, a slip in the hand...), beside his look. */
export type InvState = Partial<Who>;
/** A rig draws him with feet at (X, Y), h px tall, in the given state; it returns where his hands are, or null to leave this frame
 *  to the code-drawn figure (a pose its art does not have yet). */
export type Rig = (x: CanvasRenderingContext2D, X: number, Y: number, h: number, s: Who) => Drawn | null;
let RIG: Rig | null = null;
/** Registers his art (or null: back to the code-drawn figure). */
export const useInvestigatorRig = (r: Rig | null) => { RIG = r; };

/** Draws the Investigator: his rig if one is registered and takes the pose, else lib/people's illustrated figure. */
export function investigator(x: CanvasRenderingContext2D, X: number, Y: number, h: number, s: InvState = {}): Drawn {
  const w: Who = { ...investigatorLook, ...s, drawn: true };
  return (RIG && RIG(x, X, Y, h, w)) ?? person(x, X, Y, h, w);
}
