// One clock for everything: gsap's ticker gives the time to the story, the springs and the picture. Nothing else asks for a frame.
import gsap from 'gsap';
gsap.ticker.lagSmoothing(0); // our own limit is below: after a stall the film goes on, it never jumps to catch up
const MAX = 0.064;
export function run(frame: (dt: number, gap: number) => void): () => void {
  let last = -1; const f = (time: number) => { const gap = last < 0 ? 0 : time - last; last = time; frame(Math.min(gap, MAX), gap); };
  gsap.ticker.add(f); return () => gsap.ticker.remove(f);
}
export { gsap };
