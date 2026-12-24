"use client";

import { ToolLabel } from "@/components/tool-privacy";
import Link from "next/link";
import { Star } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { TOOL_ITEMS, type NavItem } from "@/config/navigation";
import { toggleFavorite, useFavoriteIds } from "@/hooks/use-tool-list";

export function FavoriteButton({ tool }: { tool: NavItem }) {
  const pinned = useFavoriteIds().includes(tool.href);
  const [failed, setFailed] = useState(false);
  const label = pinned ? `Unpin ${tool.title}` : `Pin ${tool.title}`;
  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="relative z-10 size-11 rounded-full text-muted-foreground aria-pressed:text-amber-700 dark:aria-pressed:text-amber-400"
        aria-label={label}
        title={label}
        aria-pressed={pinned}
        onClick={() => setFailed(!toggleFavorite(tool.href))}
      >
        <Star className="size-5" fill={pinned ? "currentColor" : "none"} />
      </Button>
      {failed && (
        <span
          role="alert"
          className="relative z-10 basis-full text-xs text-destructive"
        >
          Couldn’t update favorites. Check browser storage.
        </span>
      )}
    </>
  );
}

export function FavoriteTools() {
  const ids = useFavoriteIds();
  if (!ids.length) return null;
  return (
    <nav aria-label="Favorite tools" className="space-y-3">
      <h2 className="flex items-center gap-2 text-base font-bold">
        <Star
          aria-hidden="true"
          className="size-4 text-amber-700 dark:text-amber-400"
          fill="currentColor"
        />
        Favorites
      </h2>
      <div className="grid gap-2 @lg/content:grid-cols-2 @4xl/content:grid-cols-3">
        {ids.map((id) => {
          const tool = TOOL_ITEMS.find((item) => item.href === id)!;
          return (
            <div
              key={id}
              className="flex flex-wrap items-center rounded-xl border bg-card px-1 text-card-foreground"
            >
              <Link
                className="flex min-h-12 flex-1 items-center gap-2 rounded-lg px-2 text-sm font-semibold hover:bg-muted"
                href={id}
              >
                <tool.icon className="size-4 shrink-0" aria-hidden="true" />
                <ToolLabel tool={tool} />
              </Link>
              <FavoriteButton tool={tool} />
            </div>
          );
        })}
      </div>
    </nav>
  );
}
