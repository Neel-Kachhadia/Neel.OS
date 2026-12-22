// Per-room code: each case room's component, simulation and painter (and room-only helpers such as the chalk lettering) load as its
// section comes within 2.5 screens, at once on a jump to it (a hash link, a section URL, the Cases menu, a tap or focus inside it),
// whenever any part of it is on screen once scrolling stops (a fling can carry a room through the approach zone between two checks),
// and the next room's code is fetched in idle time once a room opens; rooms flung past load in idle time after, nearest first. The engine, the street and the sprites stay in the main bundle.
// Until its code arrives a room is its server HTML (readable, its links working); then it hydrates in place
// as its own React root (components/RoomIsland.tsx). A control pressed before that is held and pressed again once it is live.
import { useLayoutEffect, type ComponentType, type ReactNode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { manifest } from './manifests';

export const ROOMS = ['artc', 'inferscale', 'fleetright', 'kavachpay', 'bharatterminal', 'neurofin'] as const;
export type RoomId = (typeof ROOMS)[number];
/** The islands that hydrate: the rooms, then the end card (its visit poster). The Stock Register and credits stay server HTML. */
export const ISLANDS = [...ROOMS, 'contact'] as const;
export type IslandId = (typeof ISLANDS)[number];

/** Each room's code, as its own chunk. Calling it again returns the same module (the bundler caches it). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const CODE: Record<IslandId, () => Promise<ComponentType<any>>> = {
  artc: () => import('@/components/ArtcRoom').then((m) => m.ArtcRoom),
  inferscale: () => import('@/components/InferScaleRoom').then((m) => m.InferScaleRoom),
  fleetright: () => import('@/components/FleetRightRoom').then((m) => m.FleetRightRoom),
  kavachpay: () => import('@/components/KavachPayRoom').then((m) => m.KavachPayRoom),
  bharatterminal: () => import('@/components/BharatTerminalRoom').then((m) => m.BharatTerminalRoom),
  neurofin: () => import('@/components/NeuroFinRoom').then((m) => m.NeuroFinRoom),
  contact: () => import('@/components/EndCard').then((m) => m.EndCard),
};

/** Each island's props (/props/<id>.json, app/props) with its scene manifest (lib/manifests.ts), fetched once, beside its code. */
const props = new Map<string, Promise<Record<string, unknown>>>();
function propsOf(id: IslandId) {
  let p = props.get(id);
  if (!p) {
    const json = fetch(`/props/${id}.json`).then((r) => { if (!r.ok) throw new Error(`props ${id}: ${r.status}`); return r.json() as Promise<Record<string, unknown>>; });
    p = (ROOMS as readonly string[]).includes(id) ? Promise.all([json, manifest(id)]).then(([j, m]) => ({ ...j, m })) : json;
    props.set(id, p);
  }
  return p;
}
/** A room's code and content into the cache, without going live (the opening film loads them behind it). */
export const fetchRoom = (id: IslandId) => load(id);
/** The drawn people (lib/drawn), one chunk for every room: imported by each room's own code, the bundler gave each its own copy (~14 KB
 *  gzip, eight times over). (ARTC, in the first load, gets them with its cast instead: lib/cast-artc.) If it fails the room still opens, its people missing until the engine asks for them again. */
export const people = () => import('./drawn').catch(() => {});
const load = (id: IslandId) => Promise.all([CODE[id](), propsOf(id), id !== 'artc' && id !== first && (ROOMS as readonly string[]).includes(id) ? people() : null] as const);

/** A link to a case (/kavachpay, #kavachpay): that room comes first and alone. Its painting is already there; the drawn people, the
 *  WebGL library (lib/engine) and the rooms around it wait until its controls work, so the link's first load stays under 190 KB
 *  (tests/budget.spec.ts). Anything the visitor reaches for himself still opens at once. */
let first: string | null = null, land: () => void = () => {};
/** Resolved once the room the page was opened on is live (at once when it was opened at the top; after 5 s at the latest). */
export const landed = new Promise<void>((r) => { land = r; });

/** When each room's gate opened, its code started loading in idle time (prefetch) and it went live (ms, performance.now); read by
 *  the tests and scripts/bytes.mjs. */
export const log = { open: {} as Record<string, number>, fetch: {} as Record<string, number>, live: {} as Record<string, number> };
const islands = new Map<string, { el: HTMLElement }>(), held = new Map<string, HTMLElement>();
let watching = false;
export const isIsland = (id: string): id is IslandId => (ISLANDS as readonly string[]).includes(id);
const idle = (f: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 2000 }) : setTimeout(f, 200));

type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
type Typed = { el: Field; value: string };
/** per island, the latest value of each field the visitor changed before it went live (kept from its registration on) */
const typed = new Map<string, Map<Field, string>>();
/** Form fields the visitor changed before the island hydrated (hydration resets them to the component's state). */
const changed = (root: HTMLElement): Typed[] => [...root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>('input, textarea, select')]
  .filter((f) => !(f instanceof HTMLInputElement && /^(checkbox|radio|button|submit|reset|file|hidden)$/.test(f.type)))
  .filter((f) => (f instanceof HTMLSelectElement ? [...f.options].some((o) => o.selected !== o.defaultSelected) : f.value !== f.defaultValue)).map((el) => ({ el, value: el.value }));
/** Puts a value back as typing would, so the component's own handler sees it (and cleans or saves it). */
function retype({ el, value }: Typed) {
  if (!el.isConnected) return;
  const proto = el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  // through the element's own setter first (React notes it as the field's last known value), then the prototype's: React then sees a
  // change even when hydration kept the typed text, and runs the component's handler
  el.value = value + '​';
  Object.getOwnPropertyDescriptor(proto, 'value')!.set!.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
}

/** Tells the loader the room is live (its first commit), then gives back what the visitor did while it was still loading: text
 *  typed into its fields, and a control pressed. */
function Live({ id, children }: { id: string; children: ReactNode }) {
  // From a layout effect, in a microtask: no click or keypress can reach the room between hydration's reset and the give-back, and if
  // the visitor's own event hydrated the room (React does so synchronously), the give-back waits until React has finished that event
  useLayoutEffect(() => {
    log.live[id] = performance.now(); if (id === first) land();
    // the feel (the people's warm light, the tilt) loads as the room comes on screen, never with the first load
    if ((ROOMS as readonly string[]).includes(id)) { const el = document.getElementById(id); if (el) { const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); import('./feel').then((f) => f.install(id)); }, { rootMargin: '0px 0px -10% 0px' }); io.observe(el); } } // (an edge touching counts as intersecting)
    const t = typed.get(id), b = held.get(id); typed.delete(id); held.delete(id);
    queueMicrotask(() => { t?.forEach((value, el) => retype({ el, value })); if (b?.isConnected) b.click(); });
    idle(catchUp);
  }, [id]);
  return children;
}

/** Let a room go live now: its code loads and hydrates its island; the next room's code is fetched when the browser is idle. */
export function open(id: string) {
  if (!isIsland(id) || id in log.open) return;
  log.open[id] = performance.now();
  load(id).then(([C, p]) => { const i = islands.get(id); if (!i) return; hydrateRoot(i.el, <Live id={id}><C {...p} /></Live>, { onRecoverableError: (e) => console.error(`[rooms] ${id}`, e) }); });
  const next = ISLANDS[ISLANDS.indexOf(id) + 1];
  if (next && !(next in log.fetch) && !(next in log.open)) landed.then(() => idle(() => { if (next in log.fetch || next in log.open) return; log.fetch[next] = performance.now(); load(next); }));
}

const sectionOf = (id: string) => islands.get(id)?.el.firstElementChild as HTMLElement | null | undefined;
/** Rooms flung past (above the screen, never opened) load one at a time in idle time, nearest first; each one going live calls this
 *  again. Rooms ahead are left to their approach. */
function catchUp() {
  const past = ISLANDS.filter((id) => !(id in log.open)).map((id) => [id, sectionOf(id)?.getBoundingClientRect()] as const).filter(([, r]) => r && r.bottom < 0);
  const near = past.sort((a, b) => b[1]!.bottom - a[1]!.bottom)[0];
  if (near) open(near[0]);
}
/** Any room with a part on screen opens (called when scrolling stops). */
function onScreen() { for (const id of ISLANDS) { const r = sectionOf(id)?.getBoundingClientRect(); if (r && r.bottom > 0 && r.top < innerHeight) open(id); } idle(catchUp); }

/** The room a jump lands in: a section id (#artc, /artc) or an element inside a room (#artc-how). */
const roomOf = (el: Element | null) => (el?.closest('[data-island]') as HTMLElement | null)?.dataset.island;
const target = (hash: string) => { const id = decodeURIComponent(hash.replace(/^#/, '')); return id ? roomOf(document.getElementById(id)) ?? id : ''; };
const jump = (hash: string) => { const id = target(hash); if (id) open(id); };

function watch() {
  watching = true;
  (window as unknown as { __rooms: typeof log }).__rooms = log;
  first = [target(location.hash), target(location.pathname.slice(1))].find(isIsland) ?? null; if (first) setTimeout(land, 5000); else land();
  // the island's wrapper takes no box (display: contents), so its section is watched
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { landed.then(() => open(roomOf(e.target)!)); io.unobserve(e.target); } }), { rootMargin: '250% 0px 250% 0px' });
  document.querySelectorAll('[data-island] > section').forEach((el) => io.observe(el));
  jump(location.hash); jump(location.pathname.slice(1));
  addEventListener('hashchange', () => jump(location.hash));
  // scrolling stopped: whatever room is on screen opens at once (scrollend, and 120 ms without a scroll event where it never comes)
  let still = 0;
  addEventListener('scrollend', onScreen);
  addEventListener('scroll', () => { clearTimeout(still); still = window.setTimeout(onScreen, 120); }, { passive: true });
  // a link to a room opens it before the browser scrolls there; a tap, a press or focus inside a room opens it too
  addEventListener('click', (e) => {
    const t = e.target as Element, a = t.closest?.('a[href*="#"]') as HTMLAnchorElement | null; if (a && a.pathname === location.pathname) jump(a.hash);
    // a control (not the lamp's object buttons, which work before) pressed before its room is live: held, pressed again once it is
    const id = roomOf(t), b = t.closest?.('button:not([data-object])') as HTMLElement | null;
    if (id && isIsland(id) && b && !(id in log.live)) { e.preventDefault(); e.stopImmediatePropagation(); held.set(id, b); open(id); }
  }, { capture: true });
  for (const t of ['pointerdown', 'focusin'] as const) addEventListener(t, (e) => { const id = roomOf(e.target as Element); if (id) open(id); }, { capture: true, passive: true });
}

/** Called by each island once the page has hydrated: remembers where it is. */
export function mount(id: IslandId, el: HTMLElement) {
  islands.set(id, { el });
  // what the visitor types before the island is live: hydration resets its fields, so the latest values are given back once it is
  const t = new Map(changed(el).map((f) => [f.el, f.value] as const)); typed.set(id, t);
  // listened for on the window, ahead of React: an input into a room that is mid-hydration makes React hydrate it at once and stop
  // the event at the document, so a listener on the room never hears it (and the hydration resets the field)
  addEventListener('input', (e) => { if (id in log.live) return; const f = e.target as Field; if (f instanceof Node && el.contains(f) && f.matches('input, textarea, select') && !(f instanceof HTMLInputElement && /^(checkbox|radio)$/.test(f.type))) t.set(f, f.value); }, true);
  if (!watching) watch(); // the code resolves after every island of the page has registered (one commit)
}
