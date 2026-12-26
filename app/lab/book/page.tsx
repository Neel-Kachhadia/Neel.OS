// The lab page of "The Book That Wouldn't Shut" (STORY.md: being tested as the new opening). Not linked from the site, not in the
// sitemap, not for search engines. The cover's words are real HTML and stand here without JavaScript.
import type { Metadata } from 'next';
import { BookFilm } from '@/components/BookFilm';
import './book.css';

const title = "The Book That Wouldn't Shut: a test", description = 'Neel Kachhadia, Backend and AI Engineer, Bombay. A six-second test of a new opening.';
// its own share text too: the site's says Mumbai (the college), and this film says Bombay everywhere
export const metadata: Metadata = { title, description, openGraph: { type: 'website', title, description, images: ['/lab/book/still-wide-3.webp'] }, twitter: { card: 'summary_large_image', title, description, images: ['/lab/book/still-wide-3.webp'] }, robots: { index: false, follow: false }, alternates: { canonical: '/lab/book' } };

export default function Page() { return <BookFilm />; }
