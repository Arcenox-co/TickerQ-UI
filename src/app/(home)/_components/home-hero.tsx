import Image from "next/image";
import Link from "next/link";
import { DashboardPreview } from "./dashboard-preview";

const workerSdks = [
  { name: ".NET", id: "net", logo: "dotnet", packageName: "TickerQ.SDK" },
  { name: "Node.js", id: "nodejs", logo: "nodejs", packageName: "@tickerq/sdk" },
  { name: "Python", id: "python", logo: "python", packageName: "tickerq-sdk" },
];

export function HomeHeroSection() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden border-b border-fd-border">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_80%_50%,rgba(20,184,166,0.08),transparent_58%)]" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-9 px-5 py-9 sm:px-8 sm:py-14 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.1fr)] lg:gap-10 lg:py-16">
        <div className="mx-auto w-full max-w-xl lg:max-w-none">
          <h1 id="hero-title" className="text-balance text-[clamp(2.25rem,6.8vw,3.5rem)] leading-[1.06] font-semibold tracking-[-0.045em] text-fd-foreground lg:text-[clamp(2.6rem,3.8vw,3.5rem)]">
            <span className="block">Schedule jobs.</span>{" "}
            <span className="text-teal-700 dark:text-teal-400">Build workflows in .NET.</span>
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-fd-muted-foreground sm:text-lg">
            Schedule one-time or recurring C# jobs in your ASP.NET Core app. Build type-safe
            workflows with parallel steps, pass results between them, and <a href="#workflows" className="underline decoration-teal-600/50 underline-offset-4 hover:text-fd-foreground">retry a failed step</a> from the dashboard.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/docs/5.x/getting-started/quick-start" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700 sm:px-5 dark:bg-teal-400 dark:text-neutral-950 dark:hover:bg-teal-300 dark:focus-visible:outline-teal-400">
              Get started with .NET
            </Link>
            <Link href="/docs/5.x/getting-started/from-other-schedulers" className="inline-flex min-h-11 items-center justify-center rounded-lg border border-fd-border bg-fd-background px-4 py-2.5 text-sm font-medium transition-colors hover:bg-fd-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700 sm:px-5 dark:focus-visible:outline-teal-400">
              Migrate from Hangfire or Quartz.NET
            </Link>
          </div>
          <p className="mt-3 text-sm leading-5 text-fd-muted-foreground">
            <Link href="/docs/5.x/getting-started/licensing" className="underline decoration-fd-muted-foreground/50 underline-offset-4 hover:text-fd-foreground">Free Community license eligibility</Link>
          </p>
          <nav aria-labelledby="worker-sdk-heading" className="mt-7 border-t border-fd-border pt-5">
            <h2 id="worker-sdk-heading" className="text-sm font-semibold text-fd-foreground">Worker SDKs</h2>
            <p className="mt-1 max-w-lg text-sm leading-5 text-fd-muted-foreground">Connect a worker over gRPC to run steps in a separate .NET, Node.js or Python process.</p>
            <ul className="mt-2 grid gap-1 min-[380px]:grid-cols-3">
              {workerSdks.map(({ name, id, logo, packageName }) => (
                <li key={id}>
                  <Link href={"/docs/5.x/guides/sdk-workers#" + id} className="group flex min-h-12 items-center justify-between gap-2 rounded-lg px-2 py-2 transition-colors hover:bg-fd-accent focus-visible:outline-2 focus-visible:outline-teal-700 min-[380px]:flex-col min-[380px]:items-start min-[380px]:gap-1.5 dark:focus-visible:outline-teal-400">
                    <span className="inline-flex items-center gap-2 text-base font-semibold group-hover:text-teal-700 dark:group-hover:text-teal-400">
                      <Image src={"/images/worker-sdks/" + logo + ".svg"} width={22} height={22} alt="" className="size-[22px] rounded-sm object-contain" />
                      {name}
                    </span>
                    <code className="text-sm text-fd-muted-foreground">{packageName}</code>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mx-auto w-full min-w-0 max-w-xl lg:max-w-none"><DashboardPreview /></div>
      </div>
    </section>
  );
}
