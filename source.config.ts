import { defineConfig, defineDocs } from 'fumadocs-mdx/config';
import { z } from 'zod';
import type { Root, RootContent } from 'mdast';
import { packageTargets, stablePackageVersion } from './src/lib/docs-versions';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';

// A task-oriented heading can be more descriptive than the label in the sidebar.
const docPageSchema = pageSchema.extend({ longTitle: z.string().optional() });

// You can customise Zod schemas for frontmatter and `meta.json` here
// see https://fumadocs.dev/docs/mdx/collections
export const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    schema: docPageSchema,
    postprocess: {
      includeProcessedMarkdown: true,
    },
  },
  meta: {
    schema: metaSchema,
  },
});

export const commercialDocs = defineDocs({
  dir: 'content/docs-5x',
  docs: {
    schema: docPageSchema,
    postprocess: { includeProcessedMarkdown: true },
  },
  meta: { schema: metaSchema },
});

export default defineConfig({
  mdxOptions: {
    remarkPlugins: (plugins) => [remarkPackageVersions, ...plugins],
  },
});

/** Expand version references in install commands before rendering and Markdown export. */
function remarkPackageVersions() {
  function expand(node: Root | RootContent) {
    if (node.type === 'code' || node.type === 'inlineCode') {
      node.value = node.value.replace(/TICKERQ_VERSION_NET(\d+)/g, (_, major: string) => {
        const target = packageTargets.find(target => String(target) === major);
        if (target === undefined) throw new Error(`Unknown TickerQ package target: .NET ${major}`);
        return stablePackageVersion(target);
      });
    } else if ('children' in node) {
      node.children.forEach(expand);
    }
  }

  return expand;
}
