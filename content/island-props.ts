// Server only: each island's props, resolved from the content here so the evidence stays on the server. The server renders the
// islands with them (components/rooms-ssr.ts); the client fetches them with the island's code from /props/<id>.json (app/props),
// without the scene manifest, which it takes from public/scenes/<id>/manifest.json (lib/manifests.ts).
import type { Manifest } from '@/lib/engine';
import artcM from '@/public/scenes/artc/manifest.json';
import isM from '@/public/scenes/inferscale/manifest.json';
import frM from '@/public/scenes/fleetright/manifest.json';
import kpM from '@/public/scenes/kavachpay/manifest.json';
import btM from '@/public/scenes/bharatterminal/manifest.json';
import nfM from '@/public/scenes/neurofin/manifest.json';
import { artc, artcSimInput } from './artc';
import { inferscale, isSimInput } from './inferscale';
import { fleetright } from './fleetright';
import { kavachpay } from './kavachpay';
import { bharatterminal } from './bharatterminal';
import { neurofin } from './neurofin';
import { finaleOf } from '@/lib/finale';
import introM from '@/public/scenes/intro/manifest.json';
import { NAME, PROJECT_LINES, ROLE } from './facts';
import { ending, links } from './site';

const M = (m: unknown) => m as Manifest;
const of = <T extends object>(slug: string, c: T) => { const p = PROJECT_LINES.find((x) => x.slug === slug)!; return { ...c, name: p.name, who: p.who }; };
export const PROPS: Record<string, () => Record<string, unknown>> = {
  artc: () => ({ m: M(artcM), c: of('artc', artc), input: artcSimInput }),
  inferscale: () => ({ m: M(isM), c: of('inferscale', inferscale), input: isSimInput }),
  fleetright: () => ({ m: M(frM), c: of('fleetright', fleetright) }),
  kavachpay: () => ({ m: M(kpM), c: of('kavachpay', kavachpay) }),
  bharatterminal: () => ({ m: M(btM), c: of('bharatterminal', bharatterminal) }),
  neurofin: () => ({ m: M(nfM), c: of('neurofin', neurofin) }),
  contact: () => ({ m: finaleOf(M(introM)), name: NAME, role: ROLE, ...ending, links }),
};
