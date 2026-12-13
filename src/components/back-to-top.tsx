"use client";

import { ChevronsUp } from "lucide-react";
import { cn } from "cn";

import {
  scrollViewportToTop,
  useScrollThreshold,
} from "@/hooks/use-scroll-threshold";

export interface BackToTopProps {
  thresholdPx?: number;
  minOverflowPx?: number;
  label?: string;
  className?: string;
}

const CHEVRON_LAYERS = [
  {
    id: "back-contrast",
    className: "translate-y-[1.5px] text-black drop-shadow-none",
    strokeWidth: 3,
  },
  {
    id: "front-crisp",
    className: "-translate-y-[0.5px] text-white",
    strokeWidth: 2.5,
  },
] as const;

function StackedDualChevronUp() {
  return (
    <span
      aria-hidden="true"
      className="relative flex size-4 items-center justify-center"
    >
      {CHEVRON_LAYERS.map((layer) => (
        <ChevronsUp
          key={layer.id}
          strokeWidth={layer.strokeWidth}
          className={cn("absolute size-4", layer.className)}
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
}: BackToTopProps) {
  const isVisible = useScrollThreshold(thresholdPx, minOverflowPx);

  if (!isVisible) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={scrollViewportToTop}
      aria-label={label}
      title={label}
      className={cn(
        "spring-transition fixed right-5 bottom-5 z-40 flex size-8 cursor-pointer items-center justify-center rounded-full border border-black/30 bg-gradient-to-br from-[#10B981] to-[#7C3AED] ring-2 ring-white/95 shadow-[0_8px_20px_-4px_rgba(17,24,39,0.55)] hover:-translate-y-0.5 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFDD00] active:scale-95 dark:ring-white/90 sm:right-6 sm:bottom-6",
        className,
      )}
    >
      <StackedDualChevronUp />
    </button>
  );
}
