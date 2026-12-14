import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "cn";

import { Badge } from "@/components/ui/badge";
import { ColorThemeSelector } from "@/components/ui/color-theme-selector";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { NAV_ITEMS } from "@/config/navigation";

const TOOL_ITEMS = NAV_ITEMS.filter((item) => item.href !== "/");

const BENTO_SPANS: Record<string, string> = {
  "/email-validator": "@4xl/content:col-span-7",
  "/spam-checker": "@4xl/content:col-span-5",
};

export default function MainPage() {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-7 @xl/content:gap-10">
      {/* Double-bezel theme-reactive hero */}
      <div className="rounded-[2rem] bg-gradient-to-br from-primary/25 via-chart-2/25 to-accent/30 p-2 shadow-xl ring-1 ring-border/70">
        <div className="relative overflow-hidden rounded-[calc(2rem-0.5rem)] bg-primary p-4 text-primary-foreground @sm/content:p-6 @xl/content:p-8 @4xl/content:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-16 size-80 rounded-full bg-chart-2/35 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/3 size-72 rounded-full bg-accent/35 blur-3xl"
          />

          <div className="relative grid items-center gap-6 @xl/content:gap-8 @4xl/content:grid-cols-12 @4xl/content:gap-10">
            <div className="min-w-0 space-y-4 @xl/content:space-y-6 @4xl/content:col-span-7">
              <h1 className="text-4xl leading-[1.02] font-black tracking-[-0.04em] text-balance @xl/content:text-6xl @5xl/content:text-[4.5rem]">
                Email tools built to ship &amp; land.
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-pretty opacity-90 @xl/content:text-lg">
                Verify addresses before they bounce, audit spam &amp; DMARC
                scores, spin up 30-minute OTP burner inboxes, and extract clean
                lead lists in seconds.
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Link
                  href="/email-validator"
                  className="spring-transition group inline-flex w-full items-center justify-between gap-3 rounded-full bg-background py-2 pr-2 pl-5 text-sm font-extrabold text-foreground shadow-lg hover:scale-[1.02] active:scale-[0.98] @sm/content:w-auto"
                >
                  <span>Validate an Email</span>
                  <span className="spring-transition flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <ArrowUpRight className="size-4" />
                  </span>
                </Link>

                <Link
                  href="/spam-checker"
                  className="spring-transition group inline-flex w-full items-center justify-between gap-3 rounded-full bg-card/90 py-2 pr-2 pl-5 text-sm font-bold text-foreground ring-1 ring-border hover:bg-card active:scale-[0.98] @sm/content:w-auto"
                >
                  <span>Check Spam Score</span>
                  <span className="spring-transition flex size-9 items-center justify-center rounded-full bg-accent text-accent-foreground group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <ArrowUpRight className="size-4" />
                  </span>
                </Link>
              </div>
            </div>

            {/* Playful big colorful icon playground */}
            <div className="grid grid-cols-3 gap-2 @xl/content:gap-3 @4xl/content:col-span-5">
              {TOOL_ITEMS.slice(0, 6).map((tool, index) => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  title={tool.title}
                  className={cn(
                    "spring-transition group flex min-w-0 flex-col items-center gap-1.5 rounded-2xl bg-background/85 px-1 py-2.5 text-center text-foreground ring-1 ring-border/70 backdrop-blur-xs hover:-translate-y-1.5 hover:bg-background @xl/content:gap-2 @xl/content:p-4",
                    index % 2 === 1 && "@4xl/content:translate-y-2",
                  )}
                >
                  <div
                    className={cn(
                      "spring-transition flex size-10 items-center justify-center rounded-xl shadow-lg group-hover:scale-110 group-hover:rotate-3 @xl/content:size-14 @xl/content:rounded-2xl @5xl/content:size-16",
                      tool.gradientClass,
                    )}
                  >
                    <tool.icon className="size-5 @xl/content:size-7 @5xl/content:size-8" strokeWidth={2.2} />
                  </div>
                  <span className="text-xs leading-tight font-bold text-balance text-foreground">
                    {tool.title}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Asymmetric Bento Tool Grid */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Pick a Tool &amp; Jump Right In
            </h2>
            <span className="text-xs font-bold tracking-wider uppercase text-muted-foreground">
              8 Free Utilities · Zero Signup
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ColorThemeSelector />
            <ThemeToggle />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 @xl/content:grid-cols-2 @xl/content:gap-5 @4xl/content:grid-cols-12">
          {TOOL_ITEMS.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className={cn(
                "spring-transition group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-3xl border border-border/80 bg-card p-4 shadow-sm hover:-translate-y-1 hover:border-primary/60 hover:shadow-md @xl/content:p-6",
                BENTO_SPANS[tool.href] ?? "@4xl/content:col-span-4",
              )}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={cn(
                      "spring-transition flex size-12 shrink-0 items-center justify-center rounded-2xl shadow-md group-hover:scale-108 group-hover:-rotate-3 @xl/content:size-16",
                      tool.gradientClass,
                    )}
                  >
                    <tool.icon className="size-6 @xl/content:size-8" strokeWidth={2.1} />
                  </div>
                  <Badge
                    variant="outline"
                    className={cn(
                      "border-transparent px-2.5 py-0.5 text-[11px] font-bold",
                      tool.softBgClass,
                    )}
                  >
                    {tool.badgeText}
                  </Badge>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-xl font-extrabold tracking-tight text-foreground">
                    {tool.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {tool.description}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-border/60 pt-3 @xl/content:mt-6 @xl/content:pt-4">
                <span className="text-xs font-semibold text-muted-foreground">
                  {tool.tagline}
                </span>
                <span className="spring-transition inline-flex shrink-0 items-center gap-2 text-sm font-bold text-foreground">
                  <span>Open</span>
                  <span className="spring-transition flex size-8 items-center justify-center rounded-full bg-muted text-foreground group-hover:bg-primary group-hover:text-primary-foreground">
                    <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
