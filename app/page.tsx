import type { Manifest } from '@/lib/engine';
import introM from '@/public/scenes/intro/manifest.json';
import artcM from '@/public/scenes/artc/manifest.json';
import isM from '@/public/scenes/inferscale/manifest.json';
import frM from '@/public/scenes/fleetright/manifest.json';
import kpM from '@/public/scenes/kavachpay/manifest.json';
import btM from '@/public/scenes/bharatterminal/manifest.json';
import nfM from '@/public/scenes/neurofin/manifest.json';
import { Engine } from '@/components/Engine';
import { Intro } from '@/components/Intro';
import { RoomIsland } from '@/components/RoomIsland';
import { artc as artcC, artcSimInput } from '@/content/artc';
import { inferscale, isSimInput } from '@/content/inferscale';
import { fleetright } from '@/content/fleetright';
import { kavachpay } from '@/content/kavachpay';
import { bharatterminal } from '@/content/bharatterminal';
import { neurofin, KINDS } from '@/content/neurofin';
import { fig } from '@/content/index';
import { Nav, CaseFile, StockRegister, Credits, EndCard } from '@/components/Site';
import { CASES } from '@/content/site';

const intro = introM as unknown as Manifest, artc = artcM as unknown as Manifest, is = isM as unknown as Manifest, fr = frM as unknown as Manifest, kp = kpM as unknown as Manifest, bt = btM as unknown as Manifest, nf = nfM as unknown as Manifest;
const BUILT = ['artc', 'inferscale', 'fleetright', 'kavachpay', 'bharatterminal', 'neurofin'];

export default function Home() {
  return (
    <>
      <a className="skip" href="#artc">Skip to the cases</a>
      <Nav />
      <Engine manifests={[intro, artc, is, fr, kp, bt, nf]} />
      <main>
        <Intro m={intro} />
        {/* each room's code loads as it approaches (lib/rooms.ts); its content is resolved here, so the evidence stays on the server */}
        <RoomIsland id="artc" p={{ m: artc, c: artcC, input: artcSimInput }} />
        <RoomIsland id="inferscale" p={{ m: is, c: inferscale, input: isSimInput }} />
        <RoomIsland id="fleetright" p={{ m: fr, c: fleetright }} />
        <RoomIsland id="kavachpay" p={{ m: kp, c: kavachpay }} />
        <RoomIsland id="bharatterminal" p={{ m: bt, c: bharatterminal }} />
        <RoomIsland id="neurofin" p={{ m: nf, c: neurofin, kinds: KINDS, tax: fig('nf.tax') }} />
        {/* cases not yet painted: a title card and a readable case file each, until their scene is built */}
        {CASES.filter((c) => !BUILT.includes(c.slug)).map((c) => <CaseFile key={c.slug} slug={c.slug} />)}
        <StockRegister />
        <Credits />
        <EndCard />
      </main>
    </>
  );
}
