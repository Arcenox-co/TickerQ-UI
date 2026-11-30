import Link from 'next/link';
import { BellRing, CalendarClock, GitBranch, GitCommitHorizontal, Network, RefreshCw } from 'lucide-react';

const topics = [
  { icon: GitBranch, title: 'Branch and join', text: 'Split a chain into parallel branches and choose what runs after they finish, fail, or cancel.', href: '/docs/5.x/guides/job-chaining' },
  { icon: GitCommitHorizontal, title: 'Commit jobs with business data', text: 'Stage a job in the same EF Core transaction as the order or payment that triggered it.', href: '/docs/5.x/entity-framework/transactional-scheduling' },
  { icon: CalendarClock, title: 'Apply business calendars', text: 'Reuse working hours, holidays, and maintenance windows across one-time and recurring schedules.', href: '/docs/5.x/guides/schedule-policies/business-calendars' },
  { icon: Network, title: 'Operate SDK workers', text: 'Assign worker credentials and scheduling permissions, route work across replicas, and inspect the logs for a run.', href: '/docs/5.x/guides/worker-operations' },
  { icon: RefreshCw, title: 'Find work that never ran', text: 'Declare which records need a successful job by a deadline. Promises flag missed work so an operator can review and fix it.', href: '/docs/5.x/guides/promises' },
  { icon: BellRing, title: 'Monitor deadlines and recovery', text: 'Use TickerQ.Integrations to send missed deadlines, failures, and recovery updates to Slack, Teams, or a webhook.', href: '/docs/5.x/integrations/monitoring' },
];

export function HomeCapabilities() {
  return (
    <section aria-labelledby="capabilities-heading" className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <h2 id="capabilities-heading" className="text-3xl font-semibold tracking-tight sm:text-4xl">Run workflows in production</h2>
      <div className="mt-7 grid gap-x-12 border-b border-fd-border md:grid-cols-2 md:border-b-0">
        {topics.map(({ icon: Icon, title, text, href }) => (
          <Link key={href} href={href} className="group flex items-start gap-4 border-t border-fd-border py-5 focus-visible:outline-2 focus-visible:outline-teal-600">
            <Icon aria-hidden="true" className="mt-1 size-5 shrink-0 text-teal-700 dark:text-teal-400" />
            <div><h3 className="text-base font-semibold underline-offset-4 group-hover:underline">{title}</h3>
              <p className="mt-1.5 text-sm leading-6 text-fd-muted-foreground">{text}</p></div>
          </Link>
        ))}
      </div>
    </section>
  );
}
