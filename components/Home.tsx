// The one page: / and every section URL render it (app/page.tsx, app/[section]/page.tsx).
import type { Manifest } from '@/lib/engine';
import introM from '@/public/scenes/intro/manifest.json';
import { Engine } from '@/components/Engine';
import { Intro } from '@/components/Intro';
import { RoomIsland } from '@/components/RoomIsland';
import { Nav, CaseFile } from '@/components/Site';
import { CASES } from '@/content/site';

const intro = introM as unknown as Manifest;
const BUILT = ['artc', 'inferscale', 'fleetright', 'kavachpay', 'bharatterminal', 'neurofin'];

export function Home() {
  return (
    <>
      <a className="skip" href="#artc">Skip to the cases</a>
      <Nav />
      {/* the intro's scene comes with the page; the engine fetches the others as their rooms approach (lib/manifests.ts) */}
      <Engine manifests={[intro]} />
      <main>
        <Intro m={intro} />
        {/* each room's code and content load as it approaches (lib/rooms.tsx); the server renders it in place (content/island-props.ts) */}
        <RoomIsland id="artc" />
        <RoomIsland id="inferscale" />
        <RoomIsland id="fleetright" />
        <RoomIsland id="kavachpay" />
        <RoomIsland id="bharatterminal" />
        <RoomIsland id="neurofin" />
        {/* cases not yet painted: a title card and a readable case file each, until their scene is built */}
        {CASES.filter((c) => !BUILT.includes(c.slug)).map((c) => <CaseFile key={c.slug} slug={c.slug} />)}
        <RoomIsland id="register" />
        <RoomIsland id="credits" />
        <RoomIsland id="contact" />
      </main>
    </>
  );
}
