"use client";

import { useSyncExternalStore } from "react";

export interface ScrollMetrics {
  scrollY: number;
  scrollHeight: number;
  clientHeight: number;
}

export function isBeyondScrollThreshold(
  metrics: ScrollMetrics,
  thresholdPx: number,
  minOverflowPx = 120,
): boolean {
  const isLongPage = metrics.scrollHeight - metrics.clientHeight > minOverflowPx;
  return isLongPage && metrics.scrollY >= thresholdPx;
}

export function scrollViewportToTop(): void {
  if (typeof window === "undefined") return;
  const prefersReducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  window.scrollTo({
    top: 0,
    behavior: prefersReducedMotion ? "auto" : "smooth",
  });
}

function subscribeToScroll(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  window.addEventListener("scroll", onStoreChange, { passive: true });
  window.addEventListener("resize", onStoreChange, { passive: true });

  return () => {
    window.removeEventListener("scroll", onStoreChange);
    window.removeEventListener("resize", onStoreChange);
  };
}

function getWindowScrollMetrics(): ScrollMetrics {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return { scrollY: 0, scrollHeight: 0, clientHeight: 0 };
  }

  return {
    scrollY: window.scrollY || document.documentElement.scrollTop || 0,
    scrollHeight: document.documentElement.scrollHeight,
    clientHeight: window.innerHeight,
  };
}

export function useScrollThreshold(
  thresholdPx = 280,
  minOverflowPx = 120,
): boolean {
  return useSyncExternalStore(
    subscribeToScroll,
    () =>
      isBeyondScrollThreshold(
        getWindowScrollMetrics(),
        thresholdPx,
        minOverflowPx,
      ),
    () => false,
  );
}
