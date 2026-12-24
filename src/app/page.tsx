import { TOOL_PRIVACY } from "@/config/tool-privacy";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "cn";

import { FavoriteTools } from "@/components/favorite-tools";
import { RecentTools } from "@/components/recent-tools";
import { GuidedShortcuts } from "@/components/tool-guides";
import { ToolStatus } from "@/components/tool-status";
import { ToolSearch } from "@/components/tool-search";
import { ColorThemeSelector } from "@/components/ui/color-theme-selector";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { TOOL_ITEMS } from "@/config/navigation";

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

            <div className="grid auto-rows-fr grid-cols-3 gap-2 @xl/content:gap-3 @4xl/content:col-span-5">
              {TOOL_ITEMS.slice(0, 6).map((tool) => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  title={`${tool.title} · ${TOOL_PRIVACY[tool.href].label}`}
                  className="group relative @container/tile flex min-w-0 flex-col items-center gap-1.5 rounded-2xl bg-background/85 px-1 py-2.5 text-center text-foreground ring-1 ring-border/70 backdrop-blur-xs transition-colors hover:bg-background focus-visible:ring-2 focus-visible:ring-foreground @xl/content:gap-2 @xl/content:p-4"
                >
                  <ToolStatus path={tool.href} compact />
                  <div
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-xl shadow-lg transition-shadow group-hover:shadow-xl @xl/content:size-14 @xl/content:rounded-2xl @5xl/content:size-16",
                      tool.gradientClass,
                    )}
                  >
                    <tool.icon className="size-5 @xl/content:size-7 @5xl/content:size-8" strokeWidth={2.2} />
                  </div>
                  <span className="w-min text-xs leading-tight font-bold text-balance text-foreground @min-[8rem]/tile:w-full">
                    {tool.title}
                  </span>
                  <span className="mt-auto text-[11px] leading-tight font-medium whitespace-nowrap">{TOOL_PRIVACY[tool.href].short}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      <FavoriteTools />
      <RecentTools />
      <GuidedShortcuts />

      {/* Asymmetric Bento Tool Grid */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Pick a Tool &amp; Jump Right In
            </h2>
            <span className="text-xs font-bold tracking-wider uppercase text-muted-foreground">
              {TOOL_ITEMS.length} Free Utilities · Zero Signup
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ColorThemeSelector />
            <ThemeToggle />
          </div>
        </div>

        <ToolSearch />
        <Link href="/requests" className="flex min-h-14 items-center justify-between gap-3 rounded-2xl border bg-card p-4 text-sm font-semibold hover:border-primary/60 focus-visible:ring-2 focus-visible:ring-ring">
          Suggest a feature or vote on ideas
          <ArrowUpRight aria-hidden="true" className="size-5 shrink-0" />
        </Link>
      </div>
    </section>
  );
}
