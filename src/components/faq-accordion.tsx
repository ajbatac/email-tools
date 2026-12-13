"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp, Search } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export interface FaqItem {
  id: string;
  category:
    | "General & Privacy"
    | "Email Validator"
    | "Spam & Temp Mail"
    | "Headers, Extractor & Permutator"
    | "Self-Hosting & Open Source";
  question: string;
  answer: string;
  relatedHref?: string;
  relatedLabel?: string;
}

const CATEGORIES = [
  "All",
  "General & Privacy",
  "Email Validator",
  "Spam & Temp Mail",
  "Headers, Extractor & Permutator",
  "Self-Hosting & Open Source",
] as const;

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] =
    useState<(typeof CATEGORIES)[number]>("All");
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    [items[0]?.id ?? ""]: true,
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (activeCategory !== "All" && item.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, items, query]);

  function toggleItem(id: string) {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <div className="space-y-5">
      <Card className="rounded-3xl border-border/80 shadow-sm">
        <CardContent className="space-y-4 p-5">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions (e.g., port 25, Turnstile, GeoIP, Temp Mail TTL, MIT)..."
              className="pl-10"
              aria-label="Filter FAQ questions"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((category) => {
              const selected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={
                    selected
                      ? "rounded-full bg-[#111827] px-3 py-1 text-xs font-bold text-white"
                      : "rounded-full border border-border bg-background px-3 py-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
                  }
                >
                  {category}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {filtered.length === 0 ? (
        <Card className="rounded-3xl border-border/80 shadow-sm">
          <CardContent className="p-8 text-center text-sm text-muted-foreground">
            No FAQ entries matched your filter. Try clearing your search query or check the{" "}
            <Link href="/docs" className="font-semibold text-foreground underline">
              Documentation
            </Link>
            .
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const isOpen = Boolean(openIds[item.id]);
            return (
              <Card
                key={item.id}
                className="overflow-hidden rounded-2xl border-border/80 shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-muted/30"
                >
                  <div className="space-y-1">
                    <Badge variant="outline" className="text-[10px] font-semibold">
                      {item.category}
                    </Badge>
                    <p className="text-sm font-bold text-foreground sm:text-base">
                      {item.question}
                    </p>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="size-4 shrink-0 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
                  )}
                </button>
                {isOpen && (
                  <div className="border-t border-border/60 bg-muted/15 px-5 py-4 text-sm leading-relaxed text-muted-foreground">
                    <p>{item.answer}</p>
                    {item.relatedHref && item.relatedLabel && (
                      <div className="mt-3">
                        <Link
                          href={item.relatedHref}
                          className="text-xs font-bold text-[#10B981] underline-offset-4 hover:underline"
                        >
                          Open {item.relatedLabel} →
                        </Link>
                      </div>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
