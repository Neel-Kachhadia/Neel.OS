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
import { ArtcRoom } from '@/components/ArtcRoom';
import { InferScaleRoom } from '@/components/InferScaleRoom';
import { FleetRightRoom } from '@/components/FleetRightRoom';
import { KavachPayRoom } from '@/components/KavachPayRoom';
import { BharatTerminalRoom } from '@/components/BharatTerminalRoom';
import { NeuroFinRoom } from '@/components/NeuroFinRoom';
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
        <ArtcRoom m={artc} />
        <InferScaleRoom m={is} />
        <FleetRightRoom m={fr} />
        <KavachPayRoom m={kp} />
        <BharatTerminalRoom m={bt} />
        <NeuroFinRoom m={nf} />
        {/* cases not yet painted: a title card and a readable case file each, until their scene is built */}
        {CASES.filter((c) => !BUILT.includes(c.slug)).map((c) => <CaseFile key={c.slug} slug={c.slug} />)}
        <StockRegister />
        <Credits />
        <EndCard />
      </main>
    </>
  );
}
