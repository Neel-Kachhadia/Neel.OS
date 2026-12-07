// An island's props as static JSON (/props/artc.json), fetched with its code when it approaches (lib/rooms.tsx), so they are not in
// the page's embedded RSC data. The scene manifest is left out: the client has it from public/scenes.
import { PROPS } from '@/content/island-props';

export const dynamic = 'force-static';
export const dynamicParams = false;
export function generateStaticParams() { return Object.keys(PROPS).map((id) => ({ file: `${id}.json` })); }

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params, id = file.replace(/\.json$/, ''), p = PROPS[id]?.();
  if (!p) return new Response('Not found', { status: 404 });
  const { m: _m, ...rest } = p; // eslint-disable-line @typescript-eslint/no-unused-vars
  return Response.json(rest);
}
