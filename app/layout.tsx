import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import localFont from 'next/font/local';
import './globals.css';

// subsets made with pyftsubset from mockups/fonts (OFL): Rozha keeps Latin + Devanagari, Mukta keeps Latin
const rozha = localFont({ src: './fonts/RozhaOne-subset.woff2', variable: '--f-display', display: 'swap' });
const mukta = localFont({ src: [{ path: './fonts/Mukta-Regular-latin.woff2', weight: '400' }, { path: './fonts/Mukta-SemiBold-latin.woff2', weight: '600' }], variable: '--f-body', display: 'swap' });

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
    <html lang="en" suppressHydrationWarning className={`${rozha.variable} ${mukta.variable}`}>
      <head><script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} /></head>
      <body>{children}</body>
    </html>
  );
}
