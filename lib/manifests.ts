// Scene manifests on the client, fetched once each from public/scenes/<scene>/manifest.json and shared by the engine and the rooms
// (only the intro's comes with the page: the others are not needed until their room approaches).
import type { Manifest } from './engine';
import { finaleOf } from './finale';

const cache = new Map<string, Promise<Manifest>>();
export function manifest(scene: string): Promise<Manifest> {
  if (scene === 'finale') return manifest('intro').then(finaleOf); // the last screen is the first one's street, framed again
  let p = cache.get(scene);
  if (!p) { p = fetch(`/scenes/${scene}/manifest.json`).then((r) => { if (!r.ok) throw new Error(`manifest ${scene}: ${r.status}`); return r.json() as Promise<Manifest>; }); cache.set(scene, p); }
  return p;
}
