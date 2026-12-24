"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search, X } from "lucide-react";
import { cn } from "cn";

import { ToolStatus } from "@/components/tool-status";
import { ToolPrivacy } from "@/components/tool-privacy";
import { FavoriteButton } from "@/components/favorite-tools";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { searchTools, TOOL_TASKS, type ToolTask } from "@/config/navigation";

const BENTO_SPANS: Record<string, string> = {
  "/email-validator": "@4xl/content:col-span-7",
  "/spam-checker": "@4xl/content:col-span-5",
};

export function ToolSearch() {
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const [task, setTask] = useState<ToolTask>();
  const results = searchTools(query, task);
  const filtering = Boolean(task || query.trim());

  function clearSearch() {
    setQuery("");
    input.current?.focus();
  }

  return (
    <>
      <div
        role="group"
        aria-label="Filter tools by task"
        className="grid grid-cols-3 gap-1 rounded-2xl bg-muted p-1 @xl/content:grid-cols-6"
      >
        {[undefined, ...TOOL_TASKS].map((option) => (
          <Button
            key={option ?? "all"}
            type="button"
            variant="ghost"
            aria-pressed={task === option}
            aria-controls="tool-results"
            onClick={() => setTask(option)}
            className="h-11 rounded-xl px-1 hover:bg-background/70 aria-pressed:bg-background aria-pressed:font-semibold aria-pressed:shadow-sm"
          >
            {option ?? "All tools"}
          </Button>
        ))}
      </div>
      <div role="search" aria-label="Tools" className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          ref={input}
          type="search"
          aria-label="Search tools by name or task"
          aria-controls="tool-results"
          autoComplete="off"
          placeholder="Search tools or tasks…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape" && !event.nativeEvent.isComposing)
              clearSearch();
          }}
          className="h-12 rounded-2xl bg-card pr-12 pl-12 shadow-sm [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Clear search"
            className="absolute top-1/2 right-1 size-10 -translate-y-1/2 rounded-xl"
            onClick={clearSearch}
          >
            <X />
          </Button>
        )}
      </div>
      <p role="status" className="text-sm text-muted-foreground empty:sr-only">
        {filtering &&
          (results.length
            ? `${results.length} ${results.length === 1 ? "tool" : "tools"} found`
            : task
              ? `No matches in ${task}. Select All tools or clear your search.`
              : "No tools found. Try “verify”, “OTP” or “headers”, or clear your search.")}
      </p>
      <div
        id="tool-results"
        className={cn(
          "grid grid-cols-1 gap-3 @xl/content:gap-5",
          !filtering && "@xl/content:grid-cols-2 @4xl/content:grid-cols-12",
          filtering && results.length > 1 && "@xl/content:grid-cols-2",
          filtering && results.length > 2 && "@4xl/content:grid-cols-3",
        )}
      >
        {results.map((tool) => (
          <article
            key={tool.href}
            className={cn(
              "spring-transition group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-3xl border border-border/80 bg-card p-4 shadow-sm hover:-translate-y-1 hover:border-primary/60 hover:shadow-md @xl/content:p-6",
              !filtering &&
                (BENTO_SPANS[tool.href] ?? "@4xl/content:col-span-4"),
            )}
          >
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-1">
                <div
                  className={cn(
                    "spring-transition flex size-12 shrink-0 items-center justify-center rounded-2xl shadow-md group-hover:scale-108 group-hover:-rotate-3 @xl/content:size-16",
                    tool.gradientClass,
                  )}
                >
                  <tool.icon
                    className="size-6 @xl/content:size-8"
                    strokeWidth={2.1}
                  />
                </div>
                <Badge
                  variant="outline"
                  className={cn(
                    "ml-auto border-transparent px-2.5 py-0.5 text-[11px] font-bold",
                    tool.softBgClass,
                  )}
                >
                  {tool.badgeText}
                </Badge>
                <FavoriteButton tool={tool} />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-xl font-extrabold tracking-tight text-foreground">
                  <Link href={tool.href} className="after:absolute after:inset-0 after:rounded-3xl focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-ring">{tool.title}</Link>
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {tool.description}
                </p>
                <ToolPrivacy path={tool.href} />
                <ToolStatus path={tool.href} />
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
          </article>
        ))}
      </div>
    </>
  );
}
