'use client';
// An island: the server renders it in full inside the page (readable with JS off). The page's React tree keeps that HTML as an
// opaque leaf (no Suspense boundary: React moves large boundaries to the end of the document behind a script), and none of its
// content travels in the page's RSC payload. The case rooms and the end card hydrate in place as their own roots once their code
// and props have loaded on approach (lib/rooms.tsx); the Stock Register and the credits are static and are never hydrated.
import { useEffect, useRef, type ComponentType } from 'react';
import { mount, isIsland, type IslandId } from '@/lib/rooms';
// the room shell every case shares (Room, its lettering, painting and segments) rides in the main bundle with the islands (ARTC needs
// it at first load anyway); left to the room chunks, each would carry its own copy
export { Room, Segmented } from './Room';

type SSR = { SSR_ISLANDS: Record<string, ComponentType<any>>; PROPS: Record<string, () => Record<string, unknown>> }; // eslint-disable-line @typescript-eslint/no-explicit-any
// eslint-disable-next-line @typescript-eslint/no-require-imports
const SSR: SSR | null = typeof window === 'undefined' ? require('./rooms-ssr') : null;
const KEEP = { __html: '' }; // never written: hydration leaves the server's HTML in place, and this object never changes

export function RoomIsland({ id }: { id: IslandId | 'register' | 'credits' }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => { if (isIsland(id)) mount(id, el.current!); }, [id]);
  if (SSR) { const R = SSR.SSR_ISLANDS[id], p = SSR.PROPS[id]?.() ?? {}; return <div className="island" data-island={id}><R {...p} /></div>; }
  return <div ref={el} className="island" data-island={id} suppressHydrationWarning dangerouslySetInnerHTML={KEEP} />;
}
