// The people's drawings, made off the page's thread (lib/baked asks): a crowd changing its poses makes ~100 a second, 3-4 ms each,
// which on the page's own thread took the exchange floor from Full motion to Calmer within seconds of opening.
import { drawPerson } from './people';
import { quality } from './physics';
import { bakeOne, type Job } from './bake';

const self_ = self as unknown as { onmessage: ((e: MessageEvent<Job>) => void) | null; postMessage: (m: unknown, t: Transferable[]) => void };
self_.onmessage = ({ data: j }) => {
  quality.segs = j.segs; quality.calm = j.calm;
  const one = bakeOne(drawPerson, j.sx, j.sy, j.X, j.Y, j.h, j.w);
  self_.postMessage({ key: j.key, one }, [one.im as ImageBitmap]);
};
