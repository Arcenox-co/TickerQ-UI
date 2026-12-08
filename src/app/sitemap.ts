import type { MetadataRoute } from 'next';
import { allDocPages } from '@/lib/source';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://tickerq.net';
  // Deploy time is not a reliable per-page modification date.

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base },
  ];

  const docRoutes: MetadataRoute.Sitemap = allDocPages().map((page) => ({
    url: `${base}${page.url}`,
  }));

  return [...staticRoutes, ...docRoutes];
}
