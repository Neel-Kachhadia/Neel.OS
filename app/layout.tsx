import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { hero } from '@/content/site';

// Fonts are served from fixed paths in public/fonts (@font-face in globals.css), the same files /ledger uses, so the browser
// fetches them once for both; Rozha is split by unicode-range so /ledger never loads the Devanagari half.
const FONTS = ['rozha-latin', 'rozha-deva', 'mukta-regular-latin', 'mukta-semibold-latin'];

const TITLE = 'Neel Kachhadia in The Dalal Street Ledger', DESC = hero.summary; // the one-line summary (no longer on the poster): description and share text
// share URLs resolve against the live domain; NEXT_PUBLIC_SITE_URL overrides once Neel picks one
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://neelkachhadia.vercel.app'),
  title: TITLE, description: DESC,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', title: TITLE, description: DESC, images: [{ url: '/share/intro.png', width: 1200, height: 630, alt: 'Painted film poster: Neel Kachhadia in The Dalal Street Ledger' }] },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESC, images: ['/share/intro.png'] },
};
export const viewport: Viewport = { themeColor: '#13231C' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // the head script adds `js` before hydration (no-JS styles stay server-rendered); only <html> is exempt from the check
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* (and decides on the first-visit loader before the first paint: components/Loader) */}
        {/* and holds a "Ride the tram" click that comes before the ride is wired (components/IntroLife): it rides once it is */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js');(function(H,n){if(location.pathname!=='/'||(navigator.webdriver&&!/[?&]loader/.test(location.search)))return;n=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];if(n&&(n.type==='reload'||n.type==='back_forward'||(n.encodedBodySize>0&&n.transferSize<n.encodedBodySize)))return;H.classList.add('ld','held')})(document.documentElement);document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('.ticket-ride');if(a&&!a.hasAttribute('data-glide')&&!e.button&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){e.preventDefault();window.__ride=1}},true)" }} />
        {FONTS.map((f) => <link key={f} rel="preload" href={`/fonts/${f}.woff2`} as="font" type="font/woff2" crossOrigin="" />)}
      </head>
      <body>{children}</body>
    </html>
  );
}
