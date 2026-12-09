import { companyShowcase } from '@/lib/company-logos';

export async function GET(request: Request) {
  const headers = { 'Cache-Control': 'no-store' };
  try {
    const data = await companyShowcase();
    return Response.json(new URL(request.url).searchParams.get('summary') === 'true' ? data : data.companies, { headers });
  } catch {
    return Response.json(null, { status: 503, headers });
  }
}
