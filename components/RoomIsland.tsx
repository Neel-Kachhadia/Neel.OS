'use client';
// A case room as its own island: the server renders it in full inside the page (readable with JS off). The page's React tree keeps
// that HTML as an opaque leaf (no Suspense boundary: React moves large boundaries to the end of the document behind a script), and
// lib/rooms.ts hydrates it in place as its own root once the room's code has loaded on approach.
import { useEffect, useRef, type ComponentType } from 'react';
import { mount, type RoomId } from '@/lib/rooms';
// the room shell every case shares (Room, its lettering, painting and segments) rides in the main bundle with the islands (ARTC needs
// it at first load anyway); left to the room chunks, each would carry its own copy
export { Room, Segmented } from './Room';

// eslint-disable-next-line @typescript-eslint/no-require-imports, @typescript-eslint/no-explicit-any
const SSR: Record<RoomId, ComponentType<any>> | null = typeof window === 'undefined' ? require('./rooms-ssr').SSR_ROOMS : null;
const KEEP = { __html: '' }; // never written: hydration leaves the server's HTML in place, and this object never changes

export function RoomIsland({ id, p }: { id: RoomId; p: Record<string, unknown> }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => { mount(id, el.current!, p); }, [id, p]);
  if (SSR) { const R = SSR[id]; return <div className="island" data-island={id}><R {...p} /></div>; }
  return <div ref={el} className="island" data-island={id} suppressHydrationWarning dangerouslySetInnerHTML={KEEP} />;
}
