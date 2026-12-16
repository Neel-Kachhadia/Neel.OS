// J11: crawlers may read everything; the sitemap lists the canonical pages (app/sitemap.ts).
import type { MetadataRoute } from 'next';
import { SITE } from './sitemap';

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/' }, sitemap: `${SITE}/sitemap.xml` };
}
