// The rough cut of "The Third Witness" (STORY.md). For judging the story only: not linked from the site, not in the sitemap, not for search engines.
import type { Metadata } from 'next';
import { ThirdWitnessFilm } from '@/components/ThirdWitnessFilm';
import './film.css';

export const metadata: Metadata = { title: 'The Third Witness: a rough cut', description: 'A rough cut in sketches and blocks, about three minutes.', robots: { index: false, follow: false }, alternates: { canonical: '/lab/third-witness/film' } };

export default function Page() { return <ThirdWitnessFilm />; }
