import { documentationSources } from '@/lib/source';
import { currentDocsVersion } from '@/lib/docs-versions';
import { llms } from 'fumadocs-core/source';

export const revalidate = false;

export function GET() {
  return new Response([
    '# TickerQ documentation versions',
    '',
    'Choose the commercial or legacy documentation for your release. See [package versions by .NET target](https://tickerq.net/docs/getting-started/installation#select-a-version).',
    '',
    '- [5.x commercial index](https://tickerq.net/llms-5x.txt)',
    '- [5.x commercial full text](https://tickerq.net/llms-5x-full.txt)',
    '- [Current full text](https://tickerq.net/llms-full.txt)',
    '- [Legacy documentation](https://tickerq.net/docs/legacy)',
    '- [Legacy full text](https://tickerq.net/llms-legacy-full.txt)',
    '',
    '## Current (5.x) documentation index',
    '',
    llms(documentationSources[currentDocsVersion]).index(),
  ].join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
