'use client';

import Link from 'next/link';
import { useId, useState } from 'react';

const examples = [
  {
    label: 'C# workflow', title: 'Build a chain in the scheduler', file: 'InvoiceWorkflow.cs',
    description: 'Use the .NET manager to schedule a chain of typed functions. Each step has its own execution record, result, and retry policy.',
    href: '/docs/5.x/guides/job-chaining', link: 'Define a C# workflow',
    code: `var scheduled = await timeTickerManager.AddChainAsync(
    chain => chain
        .WithDescription("Deliver an invoice")
        .StartWith<PrepareInvoiceJob, InvoiceRequest>(request)
        .Then<ChargeInvoiceJob>()
        .Then<NotifyInvoiceJob>(),
    cancellationToken);`,
  },
  {
    label: '.NET SDK', title: 'Connect a separate .NET worker', file: 'Program.cs',
    description: 'Run attributed C# functions in a separate service. Configure the worker with its own name and key, then start the host to register its functions.',
    href: '/docs/5.x/guides/sdk-workers#register-a-net-function', link: 'Set up the .NET SDK',
    code: `builder.Services.AddTickerQ(options =>
    options.AddTickerQSdk(worker => worker
        .ConnectToCore(builder.Configuration["TICKERQ_GRPC_URL"]!)
        .SetApiKey(builder.Configuration["REPORTS_WORKER_KEY"]!)
        .SetNodeName("reports")));

using var host = builder.Build();
host.UseTickerQ();
await host.RunAsync();`,
  },
  {
    label: 'Node.js SDK', title: 'Register a JavaScript handler', file: 'worker.mjs',
    description: 'Register an async handler before starting the worker. Messages written through the context logger appear on the job execution in the dashboard.',
    href: '/docs/5.x/guides/sdk-workers#register-a-nodejs-function', link: 'Set up the Node.js SDK',
    code: `import { TickerQSdk } from '@tickerq/sdk';

const sdk = new TickerQSdk(options => options
  .connectToCore(process.env.TICKERQ_GRPC_URL)
  .setApiKey(process.env.REPORTS_WORKER_KEY)
  .setNodeName('reports'));

sdk.registerFunction('Reports.Ping', async context => {
  context.logger.info('Report worker is ready');
});
await sdk.start();`,
  },
  {
    label: 'Python SDK', title: 'Describe a job with Python types', file: 'worker.py',
    description: 'Declare a request model and result type on the worker. TickerQ uses that contract to build the request form and records the value the function returns.',
    href: '/docs/5.x/guides/sdk-workers#register-a-python-function', link: 'Set up the Python SDK',
    code: `class ReportRequest(BaseModel):
    name: str

@worker.function("Billing.Report",
                 request=ReportRequest, result=str)
async def report(ctx: JobContext[ReportRequest]) -> str:
    await ctx.log(f"Preparing report for {ctx.request.name}")
    return f"Report for {ctx.request.name}"`,
  },
  {
    label: 'Dashboard script', title: 'Publish JavaScript from the dashboard', file: 'QueueDepth.js',
    description: 'With TickerQ.Scripting enabled, an operator can test a draft against a sample request and publish it as a function for schedules and chains.',
    href: '/docs/5.x/guides/scripting', link: 'Create a dashboard script',
    code: `function run(ctx) {
  const { metric, value, warnAbove } = ctx.request;
  const status = value >= warnAbove ? 'warning' : 'ok';

  if (status === 'warning') {
    ctx.log.warn(metric + ' is above its threshold');
  }
  ctx.setResult({ metric, value, status });
}`,
  },
];

export function ExecutionExamples() {
  const [selected, setSelected] = useState(0);
  const groupId = useId();
  const example = examples[selected];

  return (
    <section id="sdk-examples" aria-labelledby="examples-heading" className="scroll-mt-16 border-y border-fd-border bg-fd-muted/20">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="max-w-2xl">
          <h2 id="examples-heading" className="text-3xl font-semibold tracking-tight sm:text-4xl">Write a workflow step</h2>
          <p className="mt-3 text-base leading-7 text-fd-muted-foreground">Keep functions in your .NET application, dispatch them to SDK workers over gRPC, or publish a script that runs in the scheduler.</p>
        </div>
        <fieldset className="mt-6 flex flex-wrap gap-2">
          <legend className="sr-only">Choose an implementation example</legend>
          {examples.map(({ label }, index) => (
            <label key={label} className="relative cursor-pointer">
              <input className="peer sr-only" type="radio" name={groupId} checked={selected === index} onChange={() => setSelected(index)} aria-controls={groupId + '-panel'} />
              <span className="inline-flex min-h-11 items-center rounded-lg border border-fd-border bg-fd-background px-3.5 text-sm font-medium transition-colors peer-checked:border-teal-700 peer-checked:bg-teal-700 peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal-600 dark:peer-checked:border-teal-400 dark:peer-checked:bg-teal-400 dark:peer-checked:text-neutral-950">{label}</span>
            </label>
          ))}
        </fieldset>
        <div id={groupId + '-panel'} className="mt-5 grid min-w-0 overflow-hidden rounded-xl border border-fd-border bg-fd-background lg:grid-cols-[0.8fr_1.2fr]">
          <div className="min-w-0 p-5 sm:p-7">
            <h3 className="text-xl font-semibold">{example.title}</h3>
            <p className="mt-3 max-w-md text-base leading-7 text-fd-muted-foreground">{example.description}</p>
            <Link href={example.href} className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-teal-700 underline-offset-4 hover:underline dark:text-teal-400">{example.link}</Link>
          </div>
          <div className="min-w-0 bg-[#112622] text-[#e5f3ec]">
            <p className="border-b border-white/15 px-5 py-3 font-mono text-sm text-[#abd8ca]">{example.file}</p>
            <pre tabIndex={0} aria-label={example.file + ' code example'} className="overflow-x-auto px-5 py-5 text-sm leading-6 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-300 sm:px-6"><code>{example.code}</code></pre>
          </div>
        </div>
      </div>
    </section>
  );
}
