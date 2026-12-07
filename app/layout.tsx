import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

// Fonts are served from fixed paths in public/fonts (@font-face in globals.css), the same files /ledger uses, so the browser
// fetches them once for both; Rozha is split by unicode-range so /ledger never loads the Devanagari half.
const FONTS = ['rozha-latin', 'rozha-deva', 'mukta-regular-latin', 'mukta-semibold-latin'];

const TITLE = 'Neel Kachhadia in The Dalal Street Ledger', DESC = 'Systems software where milliseconds and money matter.';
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
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        {FONTS.map((f) => <link key={f} rel="preload" href={`/fonts/${f}.woff2`} as="font" type="font/woff2" crossOrigin="" />)}
      </head>
      <body>{children}</body>
    </html>
  );
}
