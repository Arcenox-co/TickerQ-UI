import Image from 'next/image';
import Link from 'next/link';

const groups = [
  { title: 'Documentation', links: [
    ['.NET quick start', '/docs/5.x/getting-started/quick-start'],
    ['Workflow guides', '/docs/5.x/guides/job-chaining'],
    ['Dashboard tour', '/docs/5.x/dashboard/tour'],
    ['All guides', '/docs/5.x'],
    ['Legacy docs', '/docs/legacy'],
  ] },
  { title: 'Workers and scripts', links: [
    ['.NET SDK', '/docs/5.x/guides/sdk-workers#net'],
    ['Node.js SDK', '/docs/5.x/guides/sdk-workers#nodejs'],
    ['Python SDK', '/docs/5.x/guides/sdk-workers#python'],
    ['Dashboard scripting', '/docs/5.x/guides/scripting'],
    ['Worker operations', '/docs/5.x/guides/worker-operations'],
  ] },
  { title: 'Project', links: [
    ['GitHub', 'https://github.com/Arcenox-co/TickerQ'],
    ['Releases', 'https://github.com/Arcenox-co/TickerQ/releases'],
    ['License portal', 'https://license.tickerq.net'],
    ['Pricing', 'https://license.tickerq.net/pricing'],
  ] },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-fd-border bg-fd-muted/30">
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <div className="grid grid-cols-2 gap-x-5 gap-y-7 md:grid-cols-4 md:gap-8">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2.5 font-semibold">
              <Image src="/tickerq-logo.svg" alt="" width={26} height={26} unoptimized />TickerQ
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-6 text-fd-muted-foreground">Job scheduling and workflow orchestration for .NET. Built by Arcenox.</p>
          </div>
          {groups.map(group => (
            <nav key={group.title} aria-label={group.title}>
              <h2 className="text-sm font-semibold">{group.title}</h2>
              <ul className="mt-2">
                {group.links.map(([label, href]) => (
                  <li key={href}><Link href={href} className="inline-flex min-h-9 items-center py-1 text-sm text-fd-muted-foreground hover:text-fd-foreground hover:underline">{label}</Link></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap justify-between gap-2 border-t border-fd-border pt-5 text-sm text-fd-muted-foreground">
          <p>© {new Date().getFullYear()} Arcenox</p>
          <Link href="/docs/5.x/getting-started/licensing" className="underline underline-offset-4 hover:text-fd-foreground">Licensing and eligibility</Link>
        </div>
      </div>
    </footer>
  );
}
