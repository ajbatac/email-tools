import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Ghost,
  MailQuestion,
  MailX,
  Plane,
  Radar,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { NAV_ITEMS } from "@/config/navigation";

export const metadata: Metadata = {
  title: "404: Page Bounced | Email Tools",
  description:
    "This URL failed its MX lookup and permanently bounced. Head back home to Email Tools.",
  robots: {
    index: false,
    follow: false,
  },
};

const RESCUE_TOOLS = NAV_ITEMS.filter((item) =>
  ["/email-validator", "/spam-checker", "/temp-mail", "/email-header-analyzer"].includes(
    item.href,
  ),
);

export default function NotFoundPage() {
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-8 py-4">
      {/* Double-bezel colossal bounce stage */}
      <div className="rounded-[2.25rem] bg-gradient-to-br from-primary/30 via-chart-2/30 to-destructive/25 p-2 shadow-2xl ring-1 ring-border/70">
        <div className="relative overflow-hidden rounded-[calc(2.25rem-0.5rem)] bg-primary p-7 text-primary-foreground sm:p-10 lg:p-14">
          {/* Playful oversized ambient backdrop shapes */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-chart-2/35 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 size-80 rounded-full bg-accent/35 blur-3xl"
          />

          <div className="relative grid items-center gap-10 lg:grid-cols-12">
            {/* Left copy & CTA column */}
            <div className="space-y-6 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <div className="animate-float-slow flex size-16 items-center justify-center rounded-2xl bg-destructive text-white shadow-lg ring-4 ring-background/30">
                  <MailX className="size-8" strokeWidth={2.25} />
                </div>
                <div className="space-y-1">
                  <Badge
                    variant="outline"
                    className="border-primary-foreground/30 bg-background/15 font-mono text-xs font-bold text-primary-foreground"
                  >
                    SMTP 550 · HTTP 404
                  </Badge>
                  <p className="font-mono text-xs font-semibold opacity-80">
                    RETURN TO SENDER · NO SUCH ROUTE
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <h1 className="text-4xl leading-[0.98] font-black tracking-[-0.04em] sm:text-6xl lg:text-[4.25rem]">
                  404: This Page Bounced Harder Than a Typo at{" "}
                  <span className="underline decoration-wavy underline-offset-8">
                    gamil.com
                  </span>
                  .
                </h1>
                <p className="max-w-xl text-base leading-relaxed opacity-90 sm:text-lg">
                  We ran syntax checks, pinged every MX server on the internet,
                  and even peeked inside the spam folder. Nothing here. Either
                  this route got eaten by a strict DMARC policy, or someone sent
                  you to a phantom mailbox.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/"
                  className="spring-transition group inline-flex items-center gap-3 rounded-full bg-background py-2.5 pr-2.5 pl-6 text-sm font-extrabold text-foreground shadow-xl hover:scale-[1.03] active:scale-[0.98]"
                >
                  <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
                  <span>Back to home</span>
                  <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Plane className="size-4 rotate-45" />
                  </span>
                </Link>

                <Link
                  href="/email-validator"
                  className="spring-transition inline-flex items-center gap-2 rounded-full bg-card/90 px-5 py-3 text-sm font-bold text-foreground ring-1 ring-border hover:bg-card"
                >
                  <span>Check an Email Instead</span>
                  <ArrowUpRight className="size-4" />
                </Link>
              </div>
            </div>

            {/* Right visual artwork: Giant 404 Stamp + Bounce Receipt */}
            <div className="flex flex-col items-center gap-4 lg:col-span-5">
              {/* Giant 404 Display Cluster */}
              <div className="relative flex w-full flex-col items-center justify-center rounded-3xl bg-background/95 p-6 text-foreground shadow-xl ring-1 ring-border">
                {/* Rotated postage-style RETURNED stamp */}
                <div
                  aria-hidden="true"
                  className="absolute -top-3 right-3 rotate-12 rounded-xl border-2 border-dashed border-destructive bg-destructive/10 px-3 py-1 font-mono text-[11px] font-black tracking-widest uppercase text-destructive"
                >
                  UNDELIVERABLE
                </div>

                <div className="flex items-center justify-center gap-2 sm:gap-3">
                  <span className="text-7xl leading-none font-black tracking-[-0.06em] sm:text-8xl">
                    4
                  </span>
                  <div className="animate-float-slow flex size-16 items-center justify-center rounded-full bg-gradient-to-br from-primary to-chart-2 text-primary-foreground shadow-lg sm:size-20">
                    <Ghost className="size-9 sm:size-11" strokeWidth={2.2} />
                  </div>
                  <span className="text-7xl leading-none font-black tracking-[-0.06em] sm:text-8xl">
                    4
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-2 font-mono text-xs font-bold text-muted-foreground">
                  <Radar className="size-4 text-primary" />
                  <span>MX LOOKUP: 0 RECORDS FOUND</span>
                </div>
              </div>

              {/* Relatable SMTP Bounce Receipt Strip */}
              <div className="w-full overflow-hidden rounded-2xl bg-card text-card-foreground shadow-lg ring-1 ring-border">
                <div
                  aria-hidden="true"
                  className="h-2 w-full bg-[repeating-linear-gradient(135deg,var(--primary)_0px,var(--primary)_12px,transparent_12px,transparent_20px,var(--destructive)_20px,var(--destructive)_32px,transparent_32px,transparent_40px)]"
                />
                <div className="space-y-1.5 p-4 font-mono text-[11px] leading-relaxed">
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>STATUS: 550 5.1.1</span>
                    <span className="inline-flex items-center gap-1 font-bold text-destructive">
                      <MailQuestion className="size-3.5" />
                      SOFT/HARD GHOSTED
                    </span>
                  </div>
                  <p className="text-foreground">
                    Diagnostic-Code: route missing, lost between Hop #2 and the
                    coffee machine.
                  </p>
                  <p className="text-muted-foreground">
                    Action: click &ldquo;Back to home&rdquo; to re-route safely.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick escape hatches into actual working tools */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold tracking-tight text-foreground sm:text-xl">
            Popular Routes That Actually Deliver
          </h2>
          <Link
            href="/"
            className="text-sm font-bold text-primary underline-offset-4 hover:underline"
          >
            Back to home →
          </Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {RESCUE_TOOLS.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="spring-transition group flex items-center gap-3 rounded-2xl border border-border/80 bg-card p-3.5 shadow-xs hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-md"
            >
              <div
                className={`flex size-11 shrink-0 items-center justify-center rounded-xl shadow-sm ${tool.gradientClass}`}
              >
                <tool.icon className="size-5" strokeWidth={2.2} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-foreground">
                  {tool.title}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {tool.tagline}
                </p>
              </div>
              <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
