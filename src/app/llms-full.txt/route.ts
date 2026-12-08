import { documentationSources, getLLMText } from '@/lib/source';
import { currentDocsVersion } from '@/lib/docs-versions';

export const revalidate = 3600;

export async function GET() {
  const pages = await Promise.all(documentationSources[currentDocsVersion].getPages().map(getLLMText));
  return new Response(pages.join('\n\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
