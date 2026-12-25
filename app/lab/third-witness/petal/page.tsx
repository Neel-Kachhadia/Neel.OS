// The new opening of "The Third Witness" (STORY.md): a rough, playable first minute, to test one thing. Not linked, not in the sitemap, not for search engines.
import type { Metadata } from 'next';
import { ThirdWitnessPetal } from '@/components/ThirdWitnessPetal';
import { firstScript } from '@/lib/witness/first';
import './petal.css';

export const metadata: Metadata = { title: 'The Third Witness: the petal', description: 'A rough test of the opening.', robots: { index: false, follow: false }, alternates: { canonical: '/lab/third-witness/petal' } };

export default function Page() { return <><canvas id="wit-first" aria-hidden="true" suppressHydrationWarning /><script dangerouslySetInnerHTML={{ __html: firstScript() }} /><ThirdWitnessPetal /></>; }
