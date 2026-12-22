// What loads behind the opening film, in order, each share reported to the film as it is in (components/FilmLoad):
//   hero   the poster's paintings and the display fonts
//   artc   the first room: its paintings, code and content
//   the other rooms in tram order (paintings at low priority, one room at a time); they never hold the film, only tick its ledger
// A share that fails counts as in: the site loads it again its own way when it is reached.
import type { FilmState } from '@/components/FilmLoad';
import { engine } from './engine';
import { fetchRoom, ROOMS } from './rooms';
import { manifest } from './manifests';

const settle = (p: Promise<unknown>) => p.then(() => {}, () => {});
const idle = () => new Promise<void>((r) => ('requestIdleCallback' in window ? requestIdleCallback(() => r(), { timeout: 1000 }) : setTimeout(r, 100)));

/** The paintings a room will ask for on this level (the same files lib/engine load and components/Painting pick), into the cache. */
async function paintings(scene: string, low: boolean) {
  const m = await manifest(scene), v = innerWidth < innerHeight ? 'phone' : 'desktop', lite = engine.tier === 'lite', dpr = lite ? devicePixelRatio > 1.5 : v === 'phone' || engine.tier === 'high';
  await Promise.all(m.variants[v].surface.filter((l) => lite || !l.still).map((l) => new Promise<void>((r) => {
    const i = new Image(); i.fetchPriority = low ? 'low' : 'high'; i.onload = i.onerror = () => r(); i.src = `/scenes/${scene}/${l.src[dpr ? '2' : '1'] ?? Object.values(l.src)[0]}`;
  })));
}

export async function load(F: FilmState) {
  // once the ledger's cover is shut (or the film is skipped): the engine starts, unseen, so the street is alive when it opens
  const wake = () => { engine.wake(); engine.whenGpu(() => requestAnimationFrame(() => requestAnimationFrame(() => F.done('live')))); if (engine.tier === 'lite') F.done('live'); };
  addEventListener('film:open', wake, { once: true }); addEventListener('film:end', wake, { once: true });
  const hero = [...document.querySelectorAll<HTMLImageElement>('[data-stage=intro] .painting img')];
  await settle(Promise.all([...hero.map((i) => i.decode()), document.fonts.load('40px Rozha'), document.fonts.load('600 16px Mukta')])); F.done('hero');
  await settle(Promise.all([fetchRoom('artc'), paintings('artc', false)])); F.done('artc');
  // the rest only where it is welcome: not on Still (its visit is under 2 MB) nor with data saving on
  const save = (navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData;
  for (const id of ROOMS.slice(1)) { if (F.over) return; await idle(); await settle(save || engine.tier === 'lite' ? fetchRoom(id) : Promise.all([fetchRoom(id), paintings(id, true)])); F.done(id); }
}
