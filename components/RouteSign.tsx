// Each stop's painted sign in the Cases menu: the one thing its room turns on (a stuck shutter, a machine's paper, a lodge's lit
// rooms, a barred counter, a price board with one row wiped, the goals jar). Flat shapes, 48 px, drawn here.
import type { ReactNode } from 'react';

const SIGN: Record<string, ReactNode> = {
  artc: <><path d="M4 12h40v32H4z" fill="#1F4B55" /><path d="M2 5h44v9H2z" fill="#7B1F24" /><path d="M10 5h7v9h-7zM24 5h7v9h-7zM38 5h7v9h-7z" fill="#D5DFCE" /><path d="M7 14h34l-1 14-32 2z" fill="#A9853F" /><path d="M7 19h34M7 24h33" stroke="#13231C" strokeWidth="1.5" /><path d="M12 29l15-1v9H12z" fill="#D5DFCE" /></>,
  inferscale: <><path d="M4 25h40v19H4z" fill="#1F4B55" /><path d="M12 5h24v22H12z" fill="#F0F2E6" /><path d="M16 11h16M16 16h11M16 21h14" stroke="#13231C" strokeWidth="2" /><path d="M8 26h32v5H8z" fill="#13231C" /><path d="M9 36h30M12 40h24" stroke="#D5DFCE" strokeWidth="2.4" strokeDasharray="3 3" /></>,
  fleetright: <><path d="M6 4h36v40H6z" fill="#3E7159" /><path d="M11 9h6v8h-6zM21 9h6v8h-6zM31 9h6v8h-6zM21 21h6v8h-6zM31 33h6v11h-6z" fill="#13231C" /><path d="M11 21h6v8h-6zM31 21h6v8h-6zM11 33h6v8h-6zM21 33h6v8h-6z" fill="#E2CD8E" /></>,
  kavachpay: <><path d="M4 32h40v12H4z" fill="#5E4B2A" /><path d="M5 6h38v5H5z" fill="#A9853F" /><path d="M8 11v21M14 11v21M34 11v21M40 11v21" stroke="#A9853F" strokeWidth="3" /><path d="M18 14h12v18H18z" fill="#7B1F24" /><path d="M18 20h12M18 26h12" stroke="#D5DFCE" strokeWidth="1.5" /><path d="M14 35h20v6H14z" fill="#D5DFCE" /></>,
  bharatterminal: <><path d="M3 6h42v36H3z" fill="#A9853F" /><path d="M6 9h36v30H6z" fill="#13231C" /><path d="M10 15h9M10 22h9M23 22h7M34 22h5M10 28h9M23 28h7M34 28h5M10 34h9M23 34h7M34 34h5" stroke="#D5DFCE" strokeWidth="2.4" /><path d="M22 12h17v6H22z" fill="#3B4F47" /></>,
  neurofin: <><path d="M17 4h14v14H17z" fill="#E2CD8E" stroke="#13231C" strokeWidth="1.5" /><path d="M9 14h30v30H9z" fill="#1F4B55" /><path d="M7 11h10v5H7zM31 11h10v5H31z" fill="#A9853F" /><path d="M14 24h20v10H14z" fill="#D5DFCE" /></>,
};
export const RouteSign = ({ slug }: { slug: string }) => <svg className="sign" viewBox="0 0 48 48" aria-hidden="true">{SIGN[slug]}</svg>;
