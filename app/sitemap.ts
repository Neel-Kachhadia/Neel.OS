// J11 / J05: every page that is its own canonical: the film, each case and the contact (each its own URL, title, description and
// share image: app/[section]/page.tsx), the ledger and the résumé.
import type { MetadataRoute } from 'next';
import { CASES } from '@/content/site';

export const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://neelkachhadia.vercel.app').replace(/\/$/, '');

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', ...CASES.map((c) => `/${c.slug}`), '/contact', '/ledger', '/resume'].map((p) => ({ url: `${SITE}${p}` }));
}
