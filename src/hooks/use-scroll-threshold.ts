"use client";

import { useSyncExternalStore } from "react";

export interface ScrollMetrics {
  scrollY: number;
  scrollHeight: number;
  clientHeight: number;
}

export interface ScrollAdapter {
  subscribe: (onChange: () => void) => () => void;
  getMetrics: () => ScrollMetrics;
  scrollToTop: () => void;
}

const ZERO_METRICS: ScrollMetrics = {
  scrollY: 0,
  scrollHeight: 0,
  clientHeight: 0,
};

export function isBeyondScrollThreshold(
  metrics: ScrollMetrics,
  thresholdPx: number,
  minOverflowPx = 120,
): boolean {
  const isLongPage = metrics.scrollHeight - metrics.clientHeight > minOverflowPx;
  return isLongPage && metrics.scrollY >= thresholdPx;
}

export const windowScrollAdapter: ScrollAdapter = {
  subscribe(onChange) {
    if (typeof window === "undefined") {
      return () => {};
    }

    window.addEventListener("scroll", onChange, { passive: true });
    window.addEventListener("resize", onChange, { passive: true });

    return () => {
      window.removeEventListener("scroll", onChange);
      window.removeEventListener("resize", onChange);
    };
  },
  getMetrics() {
    if (typeof window === "undefined" || typeof document === "undefined") {
      return ZERO_METRICS;
    }

    return {
      scrollY: window.scrollY || document.documentElement.scrollTop || 0,
      scrollHeight: document.documentElement.scrollHeight,
      clientHeight: window.innerHeight,
    };
  },
  scrollToTop() {
    if (typeof window === "undefined") return;
    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  },
};

export function useScrollThreshold(
  thresholdPx = 280,
  minOverflowPx = 120,
  adapter: ScrollAdapter = windowScrollAdapter,
): boolean {
  return useSyncExternalStore(
    adapter.subscribe,
    () =>
      isBeyondScrollThreshold(
        adapter.getMetrics(),
        thresholdPx,
        minOverflowPx,
      ),
    () => false,
  );
}
