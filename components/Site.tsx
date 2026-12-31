import { NavBar } from './Nav';
import { TierControl } from './Engine';

/** The film's Effects setting, at the end of the page (with JS off there are no effects to choose). */
export const Nav = () => <NavBar />;
export const Effects = () => <div className="effects"><TierControl /></div>;
