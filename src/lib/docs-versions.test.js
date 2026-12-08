import { describe, expect, test } from 'bun:test';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve, relative } from 'node:path';
import { docsVersionFromPath, isDocsVersion, versionDestination } from './docs-versions';

describe('documentation versions', () => {
  test('resolves current, pinned, and archived paths by the first whole segment', () => {
    for (const path of ['/docs', '/docs/', '/docs/dashboard', '/docs/5.x', '/docs/5.x/dashboard', '/docs/legacy-example']) {
      expect(docsVersionFromPath(path)).toBe('5.x');
    }
    for (const path of ['/docs/legacy', '/docs/legacy/', '/docs/legacy/dashboard']) {
      expect(docsVersionFromPath(path)).toBe('legacy');
    }
    expect(isDocsVersion('5.x')).toBe(true);
    expect(isDocsVersion('legacy')).toBe(true);
    for (const value of ['main', '5.x/', '', null, 5, '__proto__']) expect(isDocsVersion(value)).toBe(false);
  });

  test('preserves equivalent pages and falls back when a feature is absent', () => {
    expect(versionDestination(['dashboard'], '5.x', ['/docs/dashboard'])).toBe('/docs/dashboard');
    expect(versionDestination(['dashboard'], 'legacy', ['/docs/legacy/dashboard'])).toBe('/docs/legacy/dashboard');
    expect(versionDestination(['integrations'], 'legacy', [])).toBe('/docs/legacy');
    expect(versionDestination(['examples'], '5.x', [])).toBe('/docs');
    expect(versionDestination([], 'legacy', ['/docs/legacy'])).toBe('/docs/legacy');
  });
});

function filesIn(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = resolve(dir, entry.name);
    return entry.isDirectory() ? filesIn(path) : [path];
  });
}

test('commercial documentation links point to existing pages in the right version', () => {
  const root = resolve(import.meta.dir, '../..');
  const commercial = resolve(root, 'content/docs-5x');
  const legacy = resolve(root, 'content/docs');
  const pages = new Set();
  for (const [dir, base] of [[commercial, '/docs'], [legacy, '/docs/legacy']]) {
    for (const file of filesIn(dir).filter(path => /\.mdx?$/.test(path))) {
      const slug = relative(dir, file).replace(/\.mdx?$/, '').replace(/(^|\/)index$/, '');
      pages.add(`${base}${slug ? `/${slug}` : ''}`.replace(/\/$/, ''));
    }
  }
  const broken = [];
  for (const file of filesIn(commercial).filter(path => path.endsWith('.mdx'))) {
    const body = readFileSync(file, 'utf8').replace(/```[\s\S]*?```/g, '');
    for (const match of body.matchAll(/\]\((\/docs[^\s)#?]*)(?:[?#][^)]*)?\)/g)) {
      if (!pages.has(match[1])) broken.push(`${relative(commercial, file)}: ${match[1]}`);
    }
  }
  expect(broken).toEqual([]);
  expect(pages.has('/docs')).toBe(true);
  expect(pages.has('/docs/legacy')).toBe(true);
});
