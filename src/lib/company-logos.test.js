import { afterEach, expect, mock, test } from 'bun:test';
import { fetchCompanyLogos, publishedCompanies } from './company-logos';

const id = '11111111-2222-4333-8444-555555555555';
const originalFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = originalFetch; });

test('only public IDs and nonempty company names reach the homepage', async () => {
  globalThis.fetch = mock(async () => Response.json([
    { id, name: 'Company', organizationId: 'private' }, { id: '../private', name: 'Invalid' }, { id, name: ' ' }, null,
  ]));
  expect(await publishedCompanies()).toEqual([{ id, name: 'Company' }]);
  expect(globalThis.fetch.mock.calls[0][0].pathname).toBe('/api/public/company-logos');
  expect(globalThis.fetch.mock.calls[0][1]).toMatchObject({ cache: 'no-store', credentials: 'omit', redirect: 'error' });
});

test('image lookup accepts only a publication ID', () => {
  globalThis.fetch = mock(async () => new Response());
  expect(() => fetchCompanyLogos('../admin')).toThrow();
  expect(globalThis.fetch).not.toHaveBeenCalled();
  fetchCompanyLogos(id);
  expect(globalThis.fetch.mock.calls[0][0].pathname).toBe('/api/public/company-logos/' + id);
});

test('an unavailable feed never returns previously published data', async () => {
  globalThis.fetch = mock(async () => new Response(null, { status: 503 }));
  await expect(publishedCompanies()).rejects.toThrow();
});
