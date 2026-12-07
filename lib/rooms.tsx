// Per-room code: each case room's component, simulation and painter (and room-only helpers such as the chalk lettering) load as its
// section comes within 2.5 screens, at once on a jump to it (a hash link, a section URL, the Cases menu, a tap or focus inside it),
// whenever any part of it is on screen once scrolling stops (a fling can carry a room through the approach zone between two checks),
// and the next room's code is fetched in idle time once a room opens; rooms flung past load in idle time after, nearest first. The engine, the street and the sprites stay in the main bundle.
// Until its code arrives a room is its server HTML (readable, links and the lamp's object buttons working); then it hydrates in place
// as its own React root (components/RoomIsland.tsx). A control pressed before that is held and pressed again once it is live.
import { useEffect, type ComponentType, type ReactNode } from 'react';
import { hydrateRoot } from 'react-dom/client';

export const ROOMS = ['artc', 'inferscale', 'fleetright', 'kavachpay', 'bharatterminal', 'neurofin'] as const;
export type RoomId = (typeof ROOMS)[number];

/** Each room's code, as its own chunk. Calling it again returns the same module (the bundler caches it). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const CODE: Record<RoomId, () => Promise<ComponentType<any>>> = {
  artc: () => import('@/components/ArtcRoom').then((m) => m.ArtcRoom),
  inferscale: () => import('@/components/InferScaleRoom').then((m) => m.InferScaleRoom),
  fleetright: () => import('@/components/FleetRightRoom').then((m) => m.FleetRightRoom),
  kavachpay: () => import('@/components/KavachPayRoom').then((m) => m.KavachPayRoom),
  bharatterminal: () => import('@/components/BharatTerminalRoom').then((m) => m.BharatTerminalRoom),
  neurofin: () => import('@/components/NeuroFinRoom').then((m) => m.NeuroFinRoom),
};

/** When each room's gate opened, its code started loading in idle time (prefetch) and it went live (ms, performance.now); read by
 *  the tests and scripts/bytes.mjs. */
export const log = { open: {} as Record<string, number>, fetch: {} as Record<string, number>, live: {} as Record<string, number> };
const islands = new Map<string, { el: HTMLElement; p: Record<string, unknown> }>(), held = new Map<string, HTMLElement>();
let watching = false;
const isRoom = (id: string): id is RoomId => (ROOMS as readonly string[]).includes(id);
const idle = (f: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 2000 }) : setTimeout(f, 200));

/** Tells the loader the room is live (its first commit), then presses any control that was pressed while it was still loading. */
function Live({ id, children }: { id: string; children: ReactNode }) {
  useEffect(() => { log.live[id] = performance.now(); const b = held.get(id); held.delete(id); if (b?.isConnected) b.click(); idle(catchUp); }, [id]);
  return children;
}

/** Let a room go live now: its code loads and hydrates its island; the next room's code is fetched when the browser is idle. */
export function open(id: string) {
  if (!isRoom(id) || id in log.open) return;
  log.open[id] = performance.now();
  CODE[id]().then((C) => { const i = islands.get(id); if (i) hydrateRoot(i.el, <Live id={id}><C {...i.p} /></Live>, { onRecoverableError: (e) => console.error(`[rooms] ${id}`, e) }); });
  const next = ROOMS[ROOMS.indexOf(id) + 1];
  if (next && !(next in log.fetch) && !(next in log.open)) idle(() => { if (next in log.fetch || next in log.open) return; log.fetch[next] = performance.now(); CODE[next](); });
}

const sectionOf = (id: string) => islands.get(id)?.el.firstElementChild as HTMLElement | null | undefined;
/** Rooms flung past (above the screen, never opened) load one at a time in idle time, nearest first; each one going live calls this
 *  again. Rooms ahead are left to their approach. */
function catchUp() {
  const past = ROOMS.filter((id) => !(id in log.open)).map((id) => [id, sectionOf(id)?.getBoundingClientRect()] as const).filter(([, r]) => r && r.bottom < 0);
  const near = past.sort((a, b) => b[1]!.bottom - a[1]!.bottom)[0];
  if (near) open(near[0]);
}
/** Any room with a part on screen opens (called when scrolling stops). */
function onScreen() { for (const id of ROOMS) { const r = sectionOf(id)?.getBoundingClientRect(); if (r && r.bottom > 0 && r.top < innerHeight) open(id); } idle(catchUp); }

/** The room a jump lands in: a section id (#artc, /artc) or an element inside a room (#artc-how). */
const roomOf = (el: Element | null) => (el?.closest('[data-island]') as HTMLElement | null)?.dataset.island;
const jump = (hash: string) => { const id = decodeURIComponent(hash.replace(/^#/, '')); if (id) open(roomOf(document.getElementById(id)) ?? id); };

function watch() {
  watching = true;
  (window as unknown as { __rooms: typeof log }).__rooms = log;
  // the island's wrapper takes no box (display: contents), so its section is watched
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { open(roomOf(e.target)!); io.unobserve(e.target); } }), { rootMargin: '250% 0px 250% 0px' });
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
    if (id && b && !(id in log.live)) { e.preventDefault(); e.stopImmediatePropagation(); held.set(id, b); open(id); }
  }, { capture: true });
  for (const t of ['pointerdown', 'focusin'] as const) addEventListener(t, (e) => { const id = roomOf(e.target as Element); if (id) open(id); }, { capture: true, passive: true });
}

/** Called by each island once the page has hydrated: remembers where it is and what it renders with. */
export function mount(id: RoomId, el: HTMLElement, p: Record<string, unknown>) {
  islands.set(id, { el, p });
  if (!watching) watch(); // the code resolves after every island of the page has registered (one commit)
}
