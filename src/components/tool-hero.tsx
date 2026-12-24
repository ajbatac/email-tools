import type { LucideIcon } from "lucide-react";
import { cn } from "cn";

import { ToolDemo } from "@/components/tool-demo";
import { ToolStatus } from "@/components/tool-status";
import { ToolPrivacy } from "@/components/tool-privacy";
import type { ToolPath } from "@/config/tool-privacy";
import { Badge } from "@/components/ui/badge";

interface ToolHeroProps {
  toolPath?: ToolPath;
  title: string;
  description: string;
  icon: LucideIcon;
  gradientClass: string;
  badgeText?: string;
  extra?: React.ReactNode;
}

export function ToolHero({
  toolPath,
  title,
  description,
  icon: Icon,
  gradientClass,
  badgeText,
  extra,
}: ToolHeroProps) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-border/80 bg-card p-4 shadow-sm @xl/content:p-6 @3xl/content:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-20 size-64 rounded-full bg-gradient-to-br from-primary/20 via-chart-2/20 to-accent/20 blur-2xl"
      />
      <div className="relative flex flex-col gap-4 @3xl/content:flex-row @3xl/content:items-center @3xl/content:justify-between">
        <div className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 @xl/content:gap-x-5">
          <div
            className={cn(
              "spring-transition flex size-12 items-center justify-center rounded-2xl shadow-lg hover:scale-105 hover:-rotate-3 @xl/content:row-span-2 @xl/content:size-16 @3xl/content:size-20",
              gradientClass,
            )}
          >
            <Icon
              className="size-6 @xl/content:size-8 @3xl/content:size-10"
              strokeWidth={2}
            />
          </div>

          <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <h1 className="text-2xl leading-tight font-extrabold tracking-tight text-balance text-foreground @xl/content:text-4xl @3xl/content:text-5xl">
              {title}
            </h1>
            {badgeText && (
              <Badge className="bg-primary px-2.5 py-0.5 text-xs font-bold text-primary-foreground">
                {badgeText}
              </Badge>
            )}
          </div>
          <p className="col-span-full max-w-2xl text-sm leading-relaxed text-pretty text-muted-foreground @xl/content:col-span-1 @xl/content:col-start-2 @xl/content:text-base">
            {description}
          </p>
          {toolPath && (
            <div className="col-span-full @xl/content:col-start-2">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <ToolPrivacy path={toolPath} />
                <ToolDemo path={toolPath} />
              </div>
              <ToolStatus path={toolPath} />
            </div>
          )}
        </div>

        {extra && <div className="shrink-0">{extra}</div>}
      </div>
    </div>
  );
}
