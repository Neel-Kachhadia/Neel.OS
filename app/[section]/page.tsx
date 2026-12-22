// Every section has its own URL and share image: /artc, /inferscale, ... /contact render the one page and open at that section.
import type { Metadata } from 'next';
import { Home } from '@/components/Home';
import { CASES, hero } from '@/content/site';
import { artc } from '@/content/artc';

// J05: each is its own canonical, with a description of its own (the case's question and what the project does)
const SECTIONS = [...CASES.map((c) => ({ slug: c.slug, name: `${c.caseNo}: ${c.project.repo}`, alt: `${c.caseNo}: ${c.question.join(' ')}`,
  desc: `${c.caseNo}, ${c.question.join(' ')} ${c.sentence || artc.sentence}` })),
  { slug: 'contact', name: 'Case closed', alt: 'Case closed: contact Neel Kachhadia', desc: hero.summary }];
type P = { params: Promise<{ section: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => SECTIONS.map((s) => ({ section: s.slug }));

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { section } = await params;
  const s = SECTIONS.find((x) => x.slug === section)!, title = `${s.name} · Neel Kachhadia in The Dalal Street Ledger`, images = [{ url: `/share/${s.slug}.png`, width: 1200, height: 630, alt: s.alt }];
  return { title, description: s.desc, alternates: { canonical: `/${s.slug}` }, openGraph: { title, description: s.desc, url: `/${s.slug}`, images }, twitter: { card: 'summary_large_image', title, description: s.desc, images } };
}

export default async function Section({ params }: P) {
  const { section } = await params;
  return (<><Home /><script dangerouslySetInnerHTML={{ __html: `document.getElementById(${JSON.stringify(section)})?.scrollIntoView()` }} /></>);
}
