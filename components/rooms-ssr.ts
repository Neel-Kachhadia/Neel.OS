// Server only (components/RoomIsland.tsx requires it behind `typeof window === 'undefined'`, which the client build folds away):
// every room's component, so the server renders each room in full in the page.
import { ArtcRoom } from './ArtcRoom';
import { InferScaleRoom } from './InferScaleRoom';
import { FleetRightRoom } from './FleetRightRoom';
import { KavachPayRoom } from './KavachPayRoom';
import { BharatTerminalRoom } from './BharatTerminalRoom';
import { NeuroFinRoom } from './NeuroFinRoom';

export const SSR_ROOMS = { artc: ArtcRoom, inferscale: InferScaleRoom, fleetright: FleetRightRoom, kavachpay: KavachPayRoom, bharatterminal: BharatTerminalRoom, neurofin: NeuroFinRoom };
