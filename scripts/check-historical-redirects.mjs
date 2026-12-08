import assert from 'node:assert/strict';
import { historicalDocsRedirects } from '../src/lib/historical-docs-redirects.mjs';

export async function checkHistoricalRedirects(base, renderedPages) {
  const rules = historicalDocsRedirects();
  const destinations = new Map(rules.map(rule => [rule.source, rule.destination]));
  assert.equal(destinations.size, rules.length, 'Each historical URL must have one destination');

  // Keep representative public bookmarks covered even if the mapping is edited.
  assert.equal(destinations.get('/releases/'), '/docs/legacy/releases');
  assert.equal(destinations.get('/releases/v10.2.0.html'), '/docs/legacy/releases/v2.0');
  assert.equal(destinations.get('/getting-started/quick-start'), '/docs/legacy/getting-started/quick-start');
  assert.match(destinations.get('/features/hub.html'), /\/docs\/features\/hub\/index\.md$/);

  for (const { source, destination } of rules) {
    const url = new URL(source, base);
    url.search = '?from=bookmark&tag=a&tag=b';
    const response = await fetch(url, { redirect: 'manual' });
    await response.arrayBuffer();
    assert.equal(response.status, 308, source);
    const expected = new URL(destination, base);
    expected.search = url.search;
    assert.equal(new URL(response.headers.get('location'), base).href, expected.href, source);

    if (destination.startsWith('/')) {
      const html = renderedPages.get(expected.pathname);
      assert.ok(html, `${source}: missing canonical article ${expected.pathname}`);
      if (expected.hash) assert.ok(html.includes(`id="${expected.hash.slice(1)}"`), destination);
    }
  }

  const normal = await fetch(new URL('/docs/legacy/?from=bookmark', base), { redirect: 'manual' });
  await normal.arrayBuffer();
  assert.equal(normal.status, 308);
  assert.equal(new URL(normal.headers.get('location'), base).href, new URL('/docs/legacy?from=bookmark', base).href);

  for (const path of ['/features/hub/unknown', '/releases/v10x2x0.html', '/getting-started/quick-start-extra']) {
    const response = await fetch(new URL(path, base), { redirect: 'manual' });
    await response.arrayBuffer();
    assert.equal(response.status, 404, path);
  }
}
