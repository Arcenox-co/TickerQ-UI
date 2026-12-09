import { publishedCompanies } from '@/lib/company-logos';

export async function GET() {
  const headers = { 'Cache-Control': 'no-store' };
  try {
    return Response.json(await publishedCompanies(), { headers });
  } catch {
    return Response.json([], { status: 503, headers });
  }
}
