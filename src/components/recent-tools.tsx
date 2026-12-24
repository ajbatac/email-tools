"use client";

import { useEffect, useSyncExternalStore } from "react";
import { ToolLabel } from "@/components/tool-privacy";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, History } from "lucide-react";

import { Button } from "@/components/ui/button";
import { TOOL_ITEMS } from "@/config/navigation";
import { recentToolIds } from "@/lib/recent-tools";

import { historyList, toolIds as allowed } from "@/hooks/use-tool-list";

export function RecentToolTracker() {
  const pathname = usePathname();
  useEffect(() => {
    if (!allowed.includes(pathname)) return;
    const previous = historyList.read();
    const next = recentToolIds(previous, allowed, pathname);
    if (previous !== JSON.stringify(next)) historyList.write(next);
  }, [pathname]);

  return null;
}

export function RecentTools() {
  const raw = useSyncExternalStore(historyList.subscribe, historyList.read, () => null);
  const ids = recentToolIds(raw, allowed);
  if (!ids.length) return null;

  return (
    <nav aria-label="Recently used tools" className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-base font-bold">
          <History
            aria-hidden="true"
            className="size-4 text-muted-foreground"
          />
          Recently used
        </h2>
        <Button
          variant="ghost"
          className="h-11 text-muted-foreground"
          aria-label="Clear recently used tools"
          onClick={() => historyList.write([])}
        >
          Clear
        </Button>
      </div>
      <div className="flex flex-col gap-2 @2xl/content:flex-row">
        {ids.map((id) => {
          const tool = TOOL_ITEMS.find((item) => item.href === id)!;
          return (
            <Link
              key={id}
              href={tool.href}
              className="group flex min-h-12 min-w-0 items-center gap-2.5 rounded-xl border bg-card px-3 text-sm font-semibold text-card-foreground transition-colors hover:border-primary/60 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring @2xl/content:flex-1"
            >
              <tool.icon aria-hidden="true" className="size-4 shrink-0" />
              <ToolLabel tool={tool} />
              <ArrowUpRight
                aria-hidden="true"
                className="ml-auto size-4 shrink-0 text-muted-foreground group-hover:text-foreground"
              />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
