import { commercialSource } from '@/lib/source';
import { llms } from 'fumadocs-core/source';

export const revalidate = false;

export function GET() {
  return new Response([
    '# TickerQ 5.x · Commercial documentation',
    '',
    'These guides cover Community, Evaluation, and paid subscriptions. See [package versions by .NET target](https://tickerq.net/docs/5.x/getting-started/installation#select-a-version).',
    '',
    llms(commercialSource).index(),
  ].join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
