import Link from "next/link";
import type { LucideIcon } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ToolHero } from "@/components/tool-hero";
import { LEGAL_ITEMS } from "@/config/navigation";

export interface LegalSection {
  title: string;
  body: string[];
}

interface LegalPageShellProps {
  title: string;
  description: string;
  icon: LucideIcon;
  gradientClass: string;
  currentPath: string;
  sections: LegalSection[];
}

export function LegalPageShell({
  title,
  description,
  icon,
  gradientClass,
  currentPath,
  sections,
}: LegalPageShellProps) {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6">
      <ToolHero
        title={title}
        description={description}
        icon={icon}
        gradientClass={gradientClass}
        badgeText="Open Source · MIT"
      />

      <Card className="rounded-3xl border-border/80 shadow-sm">
        <CardContent className="space-y-6 p-6 sm:p-8">
          {sections.map((section) => (
            <section key={section.title} className="space-y-2">
              <h2 className="text-lg font-bold tracking-tight text-foreground">
                {section.title}
              </h2>
              {section.body.map((paragraph, idx) => (
                <p
                  key={idx}
                  className="text-sm leading-relaxed text-muted-foreground"
                >
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </CardContent>
      </Card>

      <Card className="rounded-3xl border-border/80 bg-muted/20 shadow-sm">
        <CardHeader>
          <CardTitle className="text-sm font-bold tracking-wider uppercase text-muted-foreground">
            Other Legal &amp; Resource Pages
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {LEGAL_ITEMS.filter((item) => item.href !== currentPath).map(
            (item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-[#10B981]/50 hover:bg-muted"
              >
                {item.title}
              </Link>
            ),
          )}
          <Link
            href="/docs"
            className="rounded-full border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-[#10B981]/50 hover:bg-muted"
          >
            Documentation
          </Link>
          <Link
            href="/faq"
            className="rounded-full border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-[#10B981]/50 hover:bg-muted"
          >
            FAQ
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
