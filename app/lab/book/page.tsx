// The lab page of "The Book That Wouldn't Shut" (STORY.md: being tested as the new opening). Not linked from the site, not in the
// sitemap, not for search engines. The cover's words are real HTML and stand here without JavaScript.
import type { Metadata } from 'next';
import { BookFilm } from '@/components/BookFilm';
import './book.css';

export const metadata: Metadata = { title: "The Book That Wouldn't Shut: a test", description: 'Neel Kachhadia, Backend and AI Engineer, Bombay. A six-second test of a new opening.', robots: { index: false, follow: false }, alternates: { canonical: '/lab/book' } };

export default function Page() { return <BookFilm />; }
