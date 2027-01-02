// Every section has its own URL and share image: /artc, /inferscale, ... /contact render the one page and open at that section.
import type { Metadata } from 'next';
import Home from '../page';
import { NAME, PROMISE, ROLE } from '@/content/facts';
import { CASES } from '@/content/site';

const DESC = `${NAME}. ${ROLE}. ${PROMISE}`;

const SECTIONS = [...CASES.map((c) => ({ slug: c.slug, name: `${c.caseNo}: ${c.project.repo}`, alt: `${c.caseNo}: ${c.question.join(' ')}` })), { slug: 'contact', name: 'Contact', alt: 'Contact Neel Kachhadia, backend and AI engineer, Mumbai' }];
type P = { params: Promise<{ section: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => SECTIONS.map((s) => ({ section: s.slug }));

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { section } = await params;
  const s = SECTIONS.find((x) => x.slug === section)!, title = `${s.name} · Neel Kachhadia`, images = [{ url: `/share/${s.slug}.png`, width: 1200, height: 630, alt: s.alt }];
  return { title, alternates: { canonical: '/' }, openGraph: { title, description: DESC, url: `/${s.slug}`, images }, twitter: { card: 'summary_large_image', title, description: DESC, images } };
}

export default async function Section({ params }: P) {
  const { section } = await params;
  return (<><Home /><script dangerouslySetInnerHTML={{ __html: `document.getElementById(${JSON.stringify(section)})?.scrollIntoView()` }} /></>);
}
