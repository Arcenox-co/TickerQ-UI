import { source } from '@/lib/source';
import { llms } from 'fumadocs-core/source';

export const revalidate = false;

export function GET() {
  return new Response([
    '# TickerQ documentation versions',
    '',
    'Choose the commercial or legacy documentation for your release. See [package versions by .NET target](https://tickerq.net/docs/5.x/getting-started/installation#select-a-version).',
    '',
    '- [5.x commercial index](https://tickerq.net/llms-5x.txt)',
    '- [5.x commercial full text](https://tickerq.net/llms-5x-full.txt)',
    '- [Legacy full text](https://tickerq.net/llms-full.txt)',
    '',
    '## Legacy documentation index',
    '',
    llms(source).index(),
  ].join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
