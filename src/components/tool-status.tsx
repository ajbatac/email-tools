"use client";

import { useSyncExternalStore } from "react";
import { TriangleAlert } from "lucide-react";
import { signalFor, subscribe } from "@/lib/service-monitor";
import { isService, serviceMessage, type Service } from "@/lib/tool-status";
import type { ToolPath } from "@/config/tool-privacy";

function ServiceNotice({
  path,
  compact,
}: {
  path: Service;
  compact?: boolean;
}) {
  const signal = useSyncExternalStore(
    subscribe,
    () => signalFor(path),
    () => undefined,
  );
  const message = signal && serviceMessage(path, signal);
  if (!message) return null;
  if (compact)
    return (
      <span
        title={message}
        className="absolute right-0.5 top-0.5 inline-flex rounded-full bg-amber-100 p-0.5 text-amber-950 ring-1 ring-amber-700/40"
      >
        <TriangleAlert className="size-3.5" aria-hidden="true" />
        <span className="sr-only">{message}</span>
      </span>
    );
  return (
    <span
      role="status"
      className="flex items-start gap-2 rounded-xl border border-amber-600/35 bg-amber-50 px-3 py-2 text-sm leading-relaxed text-amber-950 dark:bg-amber-950 dark:text-amber-100"
    >
      <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      {message}
    </span>
  );
}

export function ToolStatus({
  path,
  compact,
}: {
  path: ToolPath;
  compact?: boolean;
}) {
  return isService(path) ? (
    <ServiceNotice path={path} compact={compact} />
  ) : null;
}
