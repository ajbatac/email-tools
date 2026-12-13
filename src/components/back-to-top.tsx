"use client";

import { ChevronUp } from "lucide-react";
import { cn } from "cn";

import {
  type ScrollAdapter,
  useScrollThreshold,
  windowScrollAdapter,
} from "@/hooks/use-scroll-threshold";

export interface BackToTopProps {
  thresholdPx?: number;
  minOverflowPx?: number;
  label?: string;
  className?: string;
  adapter?: ScrollAdapter;
}

const DUAL_CHEVRON_STACK = [
  { id: "top-white", colorClass: "text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.75)]" },
  { id: "bottom-black", colorClass: "text-black drop-shadow-[0_1px_0_rgba(255,255,255,0.65)]" },
] as const;

export function StackedDualChevronUp() {
  return (
    <span
      aria-hidden="true"
      className="flex flex-col items-center justify-center -space-y-2.5"
    >
      {DUAL_CHEVRON_STACK.map((chevron) => (
        <ChevronUp
          key={chevron.id}
          strokeWidth={2.9}
          className={cn("size-3.5", chevron.colorClass)}
        />
      ))}
    </span>
  );
}

export function BackToTop({
  thresholdPx = 280,
  minOverflowPx = 120,
  label = "Back to top",
  className,
  adapter = windowScrollAdapter,
}: BackToTopProps) {
  const isVisible = useScrollThreshold(thresholdPx, minOverflowPx, adapter);

  if (!isVisible) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={adapter.scrollToTop}
      aria-label={label}
      title={label}
      className={cn(
        "spring-transition fixed right-5 bottom-5 z-40 flex size-8 cursor-pointer items-center justify-center rounded-full border-2 border-[#111827] bg-gradient-to-br from-[#10B981] via-[#0EA5E9] to-[#7C3AED] ring-2 ring-white shadow-[0_10px_24px_-4px_rgba(0,0,0,0.65)] hover:-translate-y-0.5 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFDD00] active:scale-95 sm:right-6 sm:bottom-6",
        className,
      )}
    >
      <StackedDualChevronUp />
    </button>
  );
}
