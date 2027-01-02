// The site's controls: flat hand-cut boards that point at the thing they move (app/ui.css draws them, lib/ui.ts draws the line).
// to: what it moves, as "scene:name" (a painted thing, lib/engine aim) or a CSS selector (a thing on the page); says: what will happen.
import type { ReactNode } from 'react';

type Aim = { to: string; says: string; via?: number };
const aim = ({ to, says, via }: Aim) => ({ 'data-to': to, 'data-says': says, ...(via === undefined ? {} : { 'data-via': via }) });

/** An action: something starts (ink board) or stops (paper board, oxblood edge). A link when it takes you somewhere. */
export function Board({ children, stop, event, href, onClick, off, className = '', ...a }: Aim & { children: ReactNode; stop?: boolean; /** the room's own event: it plays once by itself when the visitor has come to a stand there (lib/engine event) */ event?: boolean; href?: string; onClick?: () => void; off?: string; className?: string }) {
  const p = { className: `board${stop ? ' board-stop' : ''} ${className}`.trim(), ...aim(off ? { ...a, says: off } : a), 'data-event': event ? '' : undefined };
  if (href) return <a {...p} href={href}>{children}</a>;
  return <button type="button" {...p} aria-disabled={off ? true : undefined} onClick={off ? undefined : onClick}>{children}</button>;
}

/** A choice: two joined halves, the chosen one green and underlined. */
export function Choice<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: ({ v: T; name: string; /** what it is in the room, drawn on the half */ icon?: ReactNode } & Aim)[] }) {
  return (
    <span className="choice" role="group" aria-label={label}>
      {options.map(({ v, name, icon, ...a }) => <button type="button" key={v} className="half" aria-pressed={value === v} {...aim(a)} onClick={() => onChange(v)}>{icon}{name}</button>)}
    </span>
  );
}

/** Where a group's boards say what they will do (filled on hover, focus and touch; `rest` shows until then; a pointer
 *  already on a board fills it before the room wakes, hence no hydration check). */
export const Says = ({ rest = '' }: { rest?: string }) => <p className="says" data-rest={rest} aria-hidden="true" suppressHydrationWarning>{rest}</p>;
