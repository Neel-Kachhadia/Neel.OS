// Server only (components/RoomIsland.tsx requires it behind `typeof window === 'undefined'`, which the client build folds away):
// every island's component and its props, so the server renders each in full in the page and none of it is in the RSC payload.
import { ArtcRoom } from './ArtcRoom';
import { InferScaleRoom } from './InferScaleRoom';
import { FleetRightRoom } from './FleetRightRoom';
import { KavachPayRoom } from './KavachPayRoom';
import { BharatTerminalRoom } from './BharatTerminalRoom';
import { NeuroFinRoom } from './NeuroFinRoom';
import { EndCard } from './EndCard';
import { StockRegister, Credits } from './Site';
export { PROPS } from '@/content/island-props';

export const SSR_ISLANDS = { artc: ArtcRoom, inferscale: InferScaleRoom, fleetright: FleetRightRoom, kavachpay: KavachPayRoom, bharatterminal: BharatTerminalRoom, neurofin: NeuroFinRoom, contact: EndCard, register: StockRegister, credits: Credits };
