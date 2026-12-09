'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { emptyShowcase, parseCompanyShowcase, type CompanyShowcase } from '@/lib/company-logos';
import styles from './company-logos.module.css';

export function CompanyLogos({ initial }: { initial: CompanyShowcase }) {
  const [showcase, setShowcase] = useState(initial);
  const [paused, setPaused] = useState(false);
  const [overflow, setOverflow] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const viewport = useRef<HTMLDivElement>(null);
  const group = useRef<HTMLUListElement>(null);
  const { companies, registeredOrganizationCount, registeredCompanyCount } = showcase;
  const count = registeredOrganizationCount ?? registeredCompanyCount;
  const label = registeredOrganizationCount !== null
    ? (count === 1 ? 'Registered organization' : 'Registered organizations')
    : (count === 1 ? 'Registered company' : 'Registered companies');

  useEffect(() => {
    let controller: AbortController | undefined;
    async function refresh() {
      if (document.hidden) return;
      controller?.abort();
      const request = new AbortController();
      controller = request;
      try {
        const response = await fetch('/api/company-logos?summary=true', { cache: 'no-store', signal: request.signal });
        if (!response.ok) throw new Error('Company list unavailable');
        const current = parseCompanyShowcase(await response.json());
        if (!request.signal.aborted) setShowcase(current);
      } catch {
        if (!request.signal.aborted) setShowcase(emptyShowcase);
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

  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(preference.matches);
    sync();
    preference.addEventListener('change', sync);
    return () => preference.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const rail = viewport.current, list = group.current;
    if (!rail || !list) return;
    const measure = () => setOverflow(list.offsetWidth > rail.clientWidth + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(rail);
    observer.observe(list);
    return () => observer.disconnect();
  }, [companies.length]);

  const loop = overflow && companies.length > 1 && !reducedMotion;
  useEffect(() => {
    const rail = viewport.current, list = group.current;
    if (!loop || paused || !rail || !list) return;
    let frame = 0, last = 0, offset = rail.scrollLeft;
    const hover = matchMedia('(hover: hover)');
    const tick = (now: number) => {
      if (!document.hidden && !rail.matches(':focus-within, :active') && !(hover.matches && rail.matches(':hover'))) {
        offset = (offset + Math.min(now - (last || now), 64) * 0.029) % list.offsetWidth;
        rail.scrollLeft = offset;
      } else {
        offset = rail.scrollLeft;
      }
      last = now;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [loop, paused, companies.length]);

  if (!companies.length && count === null) return null;
  function removeImage(id: string) {
    setShowcase(current => ({ ...current, companies: current.companies.filter(logo => logo.id !== id) }));
  }
  return <section id="companies-heading" aria-labelledby="company-logos-title" className="scroll-mt-20 border-y border-fd-border bg-fd-muted/20">
    <div className={styles.strip}>
      <h2 id="company-logos-title" className="sr-only">Companies using TickerQ</h2>
      <div className={styles.metric}>
        {count !== null ? <>
          <strong>{count.toLocaleString('en-US')}</strong>
          <span>{label}</span>
        </> : <span>Companies using TickerQ</span>}
      </div>
      {companies.length > 0 && <div className={styles.slider}>
        <div className={styles.viewport} ref={viewport} tabIndex={overflow ? 0 : undefined}
          role="group" aria-label="Published company logos" onTouchStart={() => setPaused(true)}
          onWheel={event => { if (event.deltaX || event.shiftKey) setPaused(true); }}>
          {(loop ? [false, true] : [false]).map(copy =>
            <ul role="list" key={String(copy)} ref={copy ? undefined : group} className={styles.group} aria-hidden={copy || undefined}>
              {companies.map(({ id, name, websiteUrl }) => {
                // Serve the original approved PNG through the revocable image route.
                // eslint-disable-next-line @next/next/no-img-element
                const image = <img src={'/api/company-logos/' + id} alt={copy ? '' : name} width="140" height="56" onError={() => removeImage(id)} />;
                return <li key={id}>{websiteUrl
                  ? <a className={styles.mark} href={websiteUrl} tabIndex={copy ? -1 : undefined}
                      rel="noopener noreferrer" target="_blank">{image}</a>
                  : <span className={styles.mark}>{image}</span>}</li>;
              })}
            </ul>)}
        </div>
        {loop && <button type="button" className={styles.toggle} aria-label={paused ? 'Play logo slider' : 'Pause logo slider'}
          onClick={() => setPaused(value => !value)}>{paused ? <Play size={14} /> : <Pause size={14} />}</button>}
      </div>}
    </div>
  </section>;
}
