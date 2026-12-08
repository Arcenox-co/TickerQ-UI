import { readdirSync } from 'node:fs';
import { getSlugs } from 'fumadocs-core/source';
import { createMDX } from 'fumadocs-mdx/next';
import { historicalDocsRedirects } from './src/lib/historical-docs-redirects.mjs';

const withMDX = createMDX();

function articlePaths(directory) {
  return readdirSync(new URL(directory, import.meta.url), { recursive: true })
    .filter(file => /\.mdx?$/.test(file))
    .map(file => getSlugs(file.replaceAll('\\', '/')).join('/'));
}

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  output: 'standalone',
  skipTrailingSlashRedirect: true,
  compress: true,
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 31536000,
  },
  experimental: {
    optimizePackageImports: [
      'lucide-react',
      'iconoir-react',
      'motion',
      'rough-notation',
      'framer-motion',
    ],
    // Inline critical CSS into the HTML to eliminate render-blocking CSS requests
    inlineCss: true,
  },
  async redirects() {
    // Old unversioned links prefer a current article. Only archive-only slugs redirect.
    const current = new Set(articlePaths('./content/docs-5x/'));
    const archiveOnly = articlePaths('./content/docs/').filter(slug => !current.has(slug));
    return [
      ...historicalDocsRedirects(),
      // Match historical directory URLs before applying the usual slash normalization.
      { source: '/:path+/', destination: '/:path+', permanent: true },
      { source: '/docs/index', destination: '/docs', permanent: true },
      ...archiveOnly.flatMap(slug => [
        [`/docs/${slug}`, `/docs/legacy/${slug}`],
        [`/docs/${slug}.mdx`, `/docs/legacy/${slug}.mdx`],
        [`/llms.mdx/docs/${slug}/content.md`, `/llms.mdx/docs/legacy/${slug}/content.md`],
        [`/og/docs/${slug}/image.png`, `/og/docs/legacy/${slug}/image.png`],
      ].map(([source, destination]) => ({ source, destination, permanent: false }))),
    ];
  },
  async headers() {
    // Only production builds fingerprint their assets. In `next dev`, chunk URLs stay the same
    // across rebuilds, so an immutable cache header makes the browser keep stale chunks and
    // fail with "module factory is not available" after the .next cache is rebuilt.
    if (process.env.NODE_ENV !== 'production') {
      return [];
    }

    return [
      {
        // Long-cache immutable static assets (Next.js fingerprints these)
        source: '/_next/static/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        // Cache images long-term
        source: '/:path*.(png|jpg|jpeg|svg|webp|avif|ico|woff|woff2)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
};

export default withMDX(config);
