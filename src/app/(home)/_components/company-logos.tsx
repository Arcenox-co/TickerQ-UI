'use client';

import { useEffect, useState } from 'react';
import type { CompanyLogo } from '@/lib/company-logos';

export function CompanyLogos({ initial }: { initial: CompanyLogo[] }) {
  const [companies, setCompanies] = useState(initial);
  useEffect(() => {
    let controller: AbortController | undefined;
    async function refresh() {
      if (document.hidden) return;
      controller?.abort();
      const request = new AbortController();
      controller = request;
      try {
        const response = await fetch('/api/company-logos', { cache: 'no-store', signal: request.signal });
        if (!response.ok) throw new Error('Company list unavailable');
        const current: CompanyLogo[] = await response.json();
        if (!request.signal.aborted) setCompanies(current);
      } catch {
        if (!request.signal.aborted) setCompanies([]);
      }
    }
    function restored(event: PageTransitionEvent) { if (event.persisted) void refresh(); }
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('pageshow', restored);
    return () => {
      controller?.abort();
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('pageshow', restored);
    };
  }, []);

  if (!companies.length) return null;
  return <section aria-labelledby="companies-heading" className="border-t border-fd-border">
    <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
      <h2 id="companies-heading" className="mb-5 text-center text-xl font-semibold tracking-tight sm:text-2xl">Companies using TickerQ</h2>
      <ul role="list" className="flex flex-wrap items-center justify-center gap-y-2 rounded-xl border border-fd-border bg-white px-2 py-3 sm:px-4">
        {companies.map(({ id, name }) => <li key={id} className="flex h-16 basis-1/2 items-center justify-center px-3 sm:basis-1/3 lg:basis-1/5">
          {/* The same-origin image route rechecks publication on every request. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={'/api/company-logos/' + id} alt={name} width="144" height="60"
            className="h-14 w-full max-w-32 sm:h-16 sm:max-w-36 object-contain text-center text-sm text-slate-800"
            onError={() => setCompanies(rows => rows.filter(row => row.id !== id))} />
        </li>)}
      </ul>
    </div>
  </section>;
}
