// The film's menu: the shared one, with the Effects setting.
import { NavBar } from './Nav';
import { TierControl } from './Engine';

/** The film's menu: the shared one, with the Effects setting. */
export function Nav() {
  // with JS off there are no effects to choose
  return <><NavBar tier={[<TierControl key="c" />, <TierControl key="m" />]} /><noscript><style>{'.topnav .setting { display: none; }'}</style></noscript></>;
}
