// The end card: "Case closed", the contact links and the visit's poster. An island (components/RoomIsland.tsx): server-rendered in
// the page, hydrated as the end approaches with its text passed in (content/island-props.ts), so content/site stays off the client.
import type { ending as Ending, links as Links } from '@/content/site';
import { Letter } from './Letter';
import { VisitPoster } from './VisitPoster';

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;

export function EndCard({ ending, links }: { ending: typeof Ending; links: typeof Links }) {
  return (
    <section id="contact" className="endcard" aria-labelledby="contact-h" data-share="contact">
      <h2 id="contact-h" className="end-title"><Letter text={ending.title.toUpperCase()} tone="card" /></h2>
      <Letter text={ending.deva} tone="deva" className="end-deva" lang="hi" />
      <p className="end-note">{ending.note}</p>
      <ul className="end-links">
        <li className="primary"><a className="plate" href={links.email}>Email Neel</a></li>
        <li><a className="plate" href={links.resume}>Résumé</a></li>
        <li><a className="plate" href={links.github} {...ext}>GitHub<span className="sr"> (opens in a new tab)</span></a></li>
        <li><a className="plate" href={links.linkedin} {...ext}>LinkedIn<span className="sr"> (opens in a new tab)</span></a></li>
      </ul>
      <VisitPoster />
    </section>
  );
}
