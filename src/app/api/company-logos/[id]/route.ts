import { fetchCompanyLogos, isPublicationId } from '@/lib/company-logos';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
  if (!isPublicationId(id)) return new Response(null, { status: 404, headers });
  try {
    const upstream = await fetchCompanyLogos(id);
    if (upstream.status === 404) return new Response(null, { status: 404, headers });
    if (!upstream.ok || upstream.headers.get('content-type')?.split(';')[0] !== 'image/png') {
      return new Response(null, { status: 503, headers });
    }
    return new Response(upstream.body, { headers: { ...headers, 'Content-Type': 'image/png' } });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
