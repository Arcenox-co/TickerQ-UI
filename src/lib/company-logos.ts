export type CompanyLogo = { id: string; name: string; websiteUrl?: string };
export type CompanyShowcase = { registeredCompanyCount: number | null; companies: CompanyLogo[] };
export const emptyShowcase: CompanyShowcase = { registeredCompanyCount: null, companies: [] };

export const isPublicationId = (value: unknown): value is string =>
  typeof value === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);

function portalRequest(suffix: string) {
  const origin = process.env.TICKERQ_LICENSE_PORTAL_ORIGIN || 'https://license.tickerq.net';
  return fetch(new URL('/api/public/company-logos' + suffix, origin), {
    cache: 'no-store', redirect: 'error', credentials: 'omit', signal: AbortSignal.timeout(2000),
  });
}

export function fetchCompanyLogos(id: string) {
  if (!isPublicationId(id)) throw new Error('Invalid publication ID');
  return portalRequest('/' + id);
}

function websiteLink(value: unknown): string | undefined {
  if (typeof value !== 'string') return;
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password) return url.origin + url.pathname;
  } catch { /* A logo can still be displayed without a usable link. */ }
}

export function parseCompanyShowcase(data: unknown): CompanyShowcase {
  const summary = data !== null && typeof data === 'object' && 'companies' in data ? data : null;
  // A portal running the previous release returns the original logo array.
  const rows: unknown = Array.isArray(data) ? data : summary?.companies;
  if (!Array.isArray(rows)) throw new Error('Invalid company list');
  const companies = rows.filter(row => isPublicationId(row?.id) && typeof row.name === 'string' && row.name.trim())
    .map(({ id, name, websiteUrl }) => ({ id, name, websiteUrl: websiteLink(websiteUrl) }));
  const count = summary && 'registeredCompanyCount' in summary ? summary.registeredCompanyCount : null;
  return { registeredCompanyCount: typeof count === 'number' && Number.isSafeInteger(count) && count >= 0 ? count : null, companies };
}

export async function companyShowcase(): Promise<CompanyShowcase> {
  const response = await portalRequest('?summary=true');
  if (!response.ok) throw new Error('Company list unavailable');
  return parseCompanyShowcase(await response.json());
}
