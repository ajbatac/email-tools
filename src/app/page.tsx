import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "cn";

import { Badge } from "@/components/ui/badge";
import { ColorThemeSelector } from "@/components/ui/color-theme-selector";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { NAV_ITEMS } from "@/config/navigation";

const TOOL_ITEMS = NAV_ITEMS.filter((item) => item.href !== "/");

const BENTO_SPANS: Record<string, string> = {
  "/email-validator": "md:col-span-7",
  "/spam-checker": "md:col-span-5",
  "/email-generator": "md:col-span-4",
  "/temp-mail": "md:col-span-4",
  "/email-permutator": "md:col-span-4",
  "/mailto-generator": "md:col-span-4",
  "/email-extractor": "md:col-span-4",
  "/email-header-analyzer": "md:col-span-4",
};

export default function MainPage() {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10">
      {/* Double-bezel theme-reactive hero */}
      <div className="rounded-[2rem] bg-gradient-to-br from-primary/25 via-chart-2/25 to-accent/30 p-2 shadow-xl ring-1 ring-border/70">
        <div className="relative overflow-hidden rounded-[calc(2rem-0.5rem)] bg-primary p-7 text-primary-foreground sm:p-10 lg:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-16 size-80 rounded-full bg-chart-2/35 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/3 size-72 rounded-full bg-accent/35 blur-3xl"
          />

          <div className="relative grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <h1 className="text-4xl leading-[1.02] font-black tracking-[-0.04em] sm:text-6xl lg:text-[4.5rem]">
                Email tools built to ship &amp; land.
              </h1>

              <p className="max-w-xl text-base leading-relaxed opacity-90 sm:text-lg">
                Verify addresses before they bounce, audit spam &amp; DMARC
                scores, spin up 30-minute OTP burner inboxes, and extract clean
                lead lists in seconds.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/email-validator"
                  className="spring-transition group inline-flex items-center gap-3 rounded-full bg-background py-2 pr-2 pl-6 text-sm font-extrabold text-foreground shadow-lg hover:scale-[1.02] active:scale-[0.98]"
                >
                  <span>Validate an Email</span>
                  <span className="spring-transition flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <ArrowUpRight className="size-4" />
                  </span>
                </Link>

                <Link
                  href="/spam-checker"
                  className="spring-transition group inline-flex items-center gap-3 rounded-full bg-card/90 py-2 pr-2 pl-6 text-sm font-bold text-foreground ring-1 ring-border hover:bg-card active:scale-[0.98]"
                >
                  <span>Check Spam Score</span>
                  <span className="spring-transition flex size-9 items-center justify-center rounded-full bg-accent text-accent-foreground group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <ArrowUpRight className="size-4" />
                  </span>
                </Link>
              </div>
            </div>

            {/* Playful big colorful icon playground */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4 lg:col-span-5">
              {TOOL_ITEMS.slice(0, 6).map((tool, index) => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  title={tool.title}
                  className={cn(
                    "spring-transition group flex flex-col items-center justify-center gap-2 rounded-2xl bg-background/85 p-4 text-center text-foreground ring-1 ring-border/70 backdrop-blur-xs hover:-translate-y-1.5 hover:bg-background",
                    index % 2 === 1 && "sm:translate-y-2",
                  )}
                >
                  <div
                    className={cn(
                      "spring-transition flex size-14 items-center justify-center rounded-2xl shadow-lg group-hover:scale-110 group-hover:rotate-3 sm:size-16",
                      tool.gradientClass,
                    )}
                  >
                    <tool.icon className="size-7 sm:size-8" strokeWidth={2.2} />
                  </div>
                  <span className="line-clamp-1 text-xs font-bold text-foreground">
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

        <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
          {TOOL_ITEMS.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className={cn(
                "spring-transition group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-border/80 bg-card p-6 shadow-sm hover:-translate-y-1 hover:border-primary/60 hover:shadow-md",
                BENTO_SPANS[tool.href] ?? "md:col-span-4",
              )}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={cn(
                      "spring-transition flex size-16 items-center justify-center rounded-2xl shadow-md group-hover:scale-108 group-hover:-rotate-3",
                      tool.gradientClass,
                    )}
                  >
                    <tool.icon className="size-8" strokeWidth={2.1} />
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

              <div className="mt-6 flex items-center justify-between border-t border-border/60 pt-4">
                <span className="text-xs font-semibold text-muted-foreground">
                  {tool.tagline}
                </span>
                <span className="spring-transition inline-flex items-center gap-2 text-sm font-bold text-foreground">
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
