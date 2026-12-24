// The lab page of "The Third Witness" (STORY.md: being tested). Not linked from the site, not in the sitemap, not for search engines.
import type { Metadata } from 'next';
import { ThirdWitness } from '@/components/ThirdWitness';
import { firstScript } from '@/lib/witness/first';
import './witness.css';

export const metadata: Metadata = { title: 'The Third Witness: a test', description: 'A twenty-second test: a wet window with 1958 on it and 2026 behind it.', robots: { index: false, follow: false }, alternates: { canonical: '/lab/third-witness' } };

export default function Page() { return <><canvas id="wit-first" aria-hidden="true" suppressHydrationWarning /><script dangerouslySetInnerHTML={{ __html: firstScript() }} /><ThirdWitness /></>; }
