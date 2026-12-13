import type { LucideIcon } from "lucide-react";
import { cn } from "cn";

import { Badge } from "@/components/ui/badge";

interface ToolHeroProps {
  title: string;
  description: string;
  icon: LucideIcon;
  gradientClass: string;
  badgeText?: string;
  extra?: React.ReactNode;
}

export function ToolHero({
  title,
  description,
  icon: Icon,
  gradientClass,
  badgeText,
  extra,
}: ToolHeroProps) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-border/80 bg-card p-6 shadow-[0_20px_50px_-20px_rgba(16,185,129,0.22)] sm:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-20 size-64 rounded-full bg-gradient-to-br from-[#10B981]/15 via-[#7C3AED]/15 to-[#FFDD00]/15 blur-2xl"
      />
      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
          <div
            className={cn(
              "spring-transition flex size-16 shrink-0 items-center justify-center rounded-2xl shadow-lg hover:scale-105 hover:-rotate-3 sm:size-20",
              gradientClass,
            )}
          >
            <Icon className="size-8 sm:size-10" strokeWidth={2} />
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                {title}
              </h1>
              {badgeText && (
                <Badge className="bg-[#FFDD00] px-2.5 py-0.5 text-xs font-bold text-[#111827]">
                  {badgeText}
                </Badge>
              )}
            </div>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {description}
            </p>
          </div>
        </div>

        {extra && <div className="shrink-0">{extra}</div>}
      </div>
    </div>
  );
}
