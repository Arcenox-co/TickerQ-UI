import Link from 'next/link';
import { ChevronDown } from 'lucide-react';

const questions = [
  {
    question: 'Where does the scheduler run?',
    answer: 'TickerQ runs in an ASP.NET Core application or a .NET worker service and uses its dependency injection container. The dashboard and gRPC worker endpoint can share the same ASP.NET Core host.',
    href: '/docs/5.x/what-is-tickerq', link: 'How TickerQ works',
  },
  {
    question: 'When should I use the .NET SDK?',
    answer: 'Register a C# function in the scheduler to run it in that process. Use TickerQ.SDK when a separate .NET service should own and execute the function. It registers with the scheduler over an outbound gRPC connection.',
    href: '/docs/5.x/guides/sdk-workers#register-a-net-function', link: '.NET worker setup',
  },
  {
    question: 'Can one workflow use multiple languages?',
    answer: 'Yes. Start a chain with a local C# function or a registered worker function, then add steps from other workers. A child can read its parent’s result. The worker guide walks through passing a Node.js result to Python.',
    href: '/docs/5.x/guides/sdk-workers', link: 'Try a cross-language chain',
  },
  {
    question: 'How does a dashboard script differ from a Node.js worker?',
    answer: 'TickerQ.Scripting runs published JavaScript in the scheduler. Use a Node.js SDK worker when your code needs its own deployment, npm dependencies, or access to services in another process.',
    href: '/docs/5.x/guides/scripting', link: 'Dashboard scripting guide',
  },
  {
    question: 'What happens if a workflow step fails?',
    answer: 'Each step keeps its own state and retry policy. Inspect its request, result, and logs in the dashboard. A failed step can be retried while completed parents keep their execution history.',
    href: '/docs/5.x/guides/job-chaining', link: 'Retries and job chains',
  },
  {
    question: 'Do I need external services for monitoring or AI?',
    answer: 'The scheduler and dashboard run in your application. Enable integrations to send Slack, Teams, or webhook messages. The optional AI assistant uses the model provider you configure and sends it the runtime data inspected during a conversation.',
    href: '/docs/5.x/dashboard/ai-assistant', link: 'Configure the AI assistant',
  },
];

export function HomeFaq() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16" aria-labelledby="faq-heading">
      <div className="grid gap-6 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
        <h2 id="faq-heading" className="text-3xl font-semibold tracking-tight sm:text-4xl">Frequently asked questions</h2>
        <div className="divide-y divide-fd-border border-y border-fd-border">
          {questions.map(({ question, answer, href, link }) => (
            <details key={question} className="group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-base font-medium hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-teal-600 dark:hover:text-teal-400 [&::-webkit-details-marker]:hidden">
                {question}<ChevronDown aria-hidden="true" className="size-4 shrink-0 group-open:rotate-180" />
              </summary>
              <p className="pb-5 text-base leading-7 text-fd-muted-foreground">{answer}{' '}
                <Link href={href} className="font-medium text-teal-700 underline underline-offset-4 dark:text-teal-400">{link}</Link>
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
