import type { Manifest } from '@/lib/engine';
import introM from '@/public/scenes/intro/manifest.json';
import { Engine } from '@/components/Engine';
import { Intro } from '@/components/Intro';
import { RoomIsland } from '@/components/RoomIsland';
import { OpenLedger } from '@/components/OpenLedger';
import { Nav } from '@/components/Site';

const intro = introM as unknown as Manifest;

export default function Home() {
  return (
    <>
      <a className="skip" href="#open-ledger">Skip to the ledger</a>
      <Nav />
      {/* the intro's scene comes with the page; the engine fetches the others as their rooms approach (lib/manifests.ts) */}
      <Engine manifests={[intro]} />
      <main>
        <Intro m={intro} />
        <OpenLedger />
        {/* each room's code and content load as it approaches (lib/rooms.tsx); the server renders it in place (content/island-props.ts) */}
        <RoomIsland id="artc" />
        <RoomIsland id="inferscale" />
        <RoomIsland id="fleetright" />
        <RoomIsland id="kavachpay" />
        <RoomIsland id="bharatterminal" />
        <RoomIsland id="neurofin" />
        <RoomIsland id="register" />
        <RoomIsland id="credits" />
        <RoomIsland id="contact" />
      </main>
    </>
  );
}
