import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, History, Rss, ShieldCheck } from "lucide-react";

import { WizardIcon } from "@/components/icons/wizard-icon";
import { ToolHero } from "@/components/tool-hero";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  CHANGELOG_RELEASES,
  LATEST_CHANGELOG_RELEASE,
  type ChangelogSection,
} from "@/lib/changelog";
import { buildPageMetadata, CANONICAL_URL } from "@/lib/site-config";

const baseMetadata = buildPageMetadata({
  title: "Changelog",
  description:
    "Product updates, new features, improvements, and security fixes for Email Tools by emailsig.website.",
  path: "/changelog",
});

export const metadata: Metadata = {
  ...baseMetadata,
  alternates: {
    ...baseMetadata.alternates,
    types: {
      "application/rss+xml": `${CANONICAL_URL}/changelog/rss`,
    },
  },
};

function SectionBadge({ heading }: { heading: ChangelogSection["heading"] }) {
  if (heading === "New Features") {
    return (
      <Badge className="gap-1.5 bg-emerald-500/15 text-emerald-800 hover:bg-emerald-500/20 dark:text-emerald-300">
        <WizardIcon className="size-3.5" />
        New Features
      </Badge>
    );
  }

  if (heading === "Security & Fixes") {
    return (
      <Badge className="gap-1.5 bg-violet-500/15 text-violet-800 hover:bg-violet-500/20 dark:text-violet-300">
        <ShieldCheck className="size-3.5" />
        Security &amp; Fixes
      </Badge>
    );
  }

  return (
    <Badge className="gap-1.5 bg-amber-400/25 text-amber-950 hover:bg-amber-400/35 dark:text-amber-200">
      <CheckCircle2 className="size-3.5" />
      Improvements
    </Badge>
  );
}

export default function ChangelogPage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6">
      <ToolHero
        title="Changelog"
        description="Follow new features, design polish, reliability improvements, and security updates shipped to Email Tools."
        icon={History}
        gradientClass="bg-gradient-to-br from-[#10B981] to-[#7C3AED] text-white"
        badgeText={`Latest: v${LATEST_CHANGELOG_RELEASE.version}`}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card/80 px-4 py-3 shadow-xs">
        <p className="text-sm text-muted-foreground">
          Every update listed chronologically. Bookmark this page or follow via RSS.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/changelog/rss"
            className="spring-transition inline-flex items-center gap-1.5 rounded-full bg-[#FFDD00] px-3.5 py-1.5 text-xs font-extrabold text-[#111827] shadow-xs ring-1 ring-[#111827]/15 hover:scale-[1.03] hover:bg-[#f5d400]"
          >
            <Rss className="size-3.5" />
            Subscribe to this feed
          </a>
          <Link
            href="/"
            className="inline-flex items-center rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
          >
            Explore all tools
          </Link>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        {CHANGELOG_RELEASES.map((release, index) => (
          <Card
            key={release.version}
            id={`v${release.version}`}
            className="scroll-mt-20 rounded-3xl border-border/80 shadow-sm"
          >
            <CardHeader className="border-b border-border/60 pb-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Badge className="bg-primary px-3 py-1 font-mono text-xs font-bold text-primary-foreground">
                    v{release.version}
                  </Badge>
                  {index === 0 ? (
                    <Badge
                      variant="outline"
                      className="border-emerald-500/40 bg-emerald-500/10 text-xs font-bold text-emerald-700 dark:text-emerald-300"
                    >
                      Current Release
                    </Badge>
                  ) : null}
                </div>
                <time
                  dateTime={release.isoDate}
                  className="text-xs font-semibold text-muted-foreground"
                >
                  {release.date}
                </time>
              </div>
              <CardTitle className="pt-2 text-xl font-extrabold tracking-tight sm:text-2xl">
                {release.title}
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-6 pt-6">
              {release.sections.map((section) => (
                <div key={section.heading} className="space-y-3">
                  <SectionBadge heading={section.heading} />
                  <ul className="space-y-2.5 pl-1 text-sm leading-relaxed text-foreground/90">
                    {section.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-2 size-1.5 shrink-0 rounded-full bg-primary"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
