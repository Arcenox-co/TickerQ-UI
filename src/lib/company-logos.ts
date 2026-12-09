export type CompanyLogo = { id: string; name: string };

export const isPublicationId = (value: unknown): value is string =>
  typeof value === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);

export function fetchCompanyLogos(id?: string) {
  if (id !== undefined && !isPublicationId(id)) throw new Error('Invalid publication ID');
  const origin = process.env.TICKERQ_LICENSE_PORTAL_ORIGIN || 'https://license.tickerq.net';
  return fetch(new URL('/api/public/company-logos' + (id ? '/' + id : ''), origin), {
    cache: 'no-store', redirect: 'error', credentials: 'omit', signal: AbortSignal.timeout(2000),
  });
}

export async function publishedCompanies(): Promise<CompanyLogo[]> {
  const response = await fetchCompanyLogos();
  if (!response.ok) throw new Error('Company list unavailable');
  const rows: unknown = await response.json();
  if (!Array.isArray(rows)) throw new Error('Invalid company list');
  return rows.filter(row => isPublicationId(row?.id) && typeof row.name === 'string' && row.name.trim())
    .map(({ id, name }) => ({ id, name }));
}
