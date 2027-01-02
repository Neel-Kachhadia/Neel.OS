import type { Metadata } from 'next';
import Corner from './Corner';
// Only for Neel's choice (part 3 D): the desk corner in both ways. Not linked, not in any index, and taken out again before anything goes live.
export const metadata: Metadata = { title: 'Studio: the desk corner, two ways', robots: { index: false, follow: false } };
export default function Page() { return <Corner />; }
