import type { Service, Signal, Status } from "./tool-status";

const interval = 60_000;
const listeners = new Set<() => void>();
let status: Status | null = {};
let offline = false;
let checkedAt = 0;
let request: AbortController | undefined;
let timer: ReturnType<typeof setInterval> | undefined;

// Never retain requests, URLs, report identifiers or input values.
const failures = new Map<
  Service,
  { signal: "failed" | "throttled" | "limited" }
>();

function notify() {
  listeners.forEach((listener) => listener());
}

export function signalFor(path: Service): Signal | undefined {
  if (offline) return "offline";
  if (status?.[path] === "outage") return "outage";
  const failure = failures.get(path);
  if (failure) return failure.signal;
  return status === null ? "unknown" : status[path];
}

async function refresh() {
  if (
    document.hidden ||
    offline ||
    request ||
    Date.now() - checkedAt < interval
  )
    return;
  const controller = new AbortController();
  request = controller;
  try {
    const response = await fetch("/api/tool-status", {
      cache: "no-store",
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]),
    });
    if (!response.ok) throw new Error();
    const data = (await response.json()) as { status?: Status };
    if (
      !data?.status ||
      typeof data.status !== "object" ||
      Array.isArray(data.status)
    )
      throw new Error();
    if (!controller.signal.aborted) status = data.status;
  } catch {
    if (!controller.signal.aborted) status = null;
  } finally {
    if (request === controller) {
      request = undefined;
      checkedAt = Date.now();
      notify();
    }
  }
}

function connectivity() {
  offline = !navigator.onLine;
  request?.abort();
  request = undefined;
  checkedAt = 0;
  notify();
  void refresh();
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    offline = !navigator.onLine;
    window.addEventListener("offline", connectivity);
    window.addEventListener("online", connectivity);
    document.addEventListener("visibilitychange", refresh);
    timer = setInterval(refresh, 15_000);
    void refresh();
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      window.removeEventListener("offline", connectivity);
      window.removeEventListener("online", connectivity);
      document.removeEventListener("visibilitychange", refresh);
      clearInterval(timer);
      request?.abort();
      request = undefined;
    }
  };
}

function recordFailure(
  path: Service,
  signal: "failed" | "throttled" | "limited",
  duration = interval,
) {
  const failure = { signal };
  failures.set(path, failure);
  notify();
  setTimeout(() => {
    if (failures.get(path) === failure) {
      failures.delete(path);
      notify();
    }
  }, duration);
}

export function reportLimited(path: Service) {
  recordFailure(path, "limited");
}

export async function serviceFetch(
  path: Service,
  url: string,
  init?: RequestInit,
) {
  try {
    const response = await fetch(url, init);
    if (response.status === 429) {
      const seconds = Number(response.headers.get("Retry-After"));
      recordFailure(
        path,
        "throttled",
        seconds > 0 ? Math.min(seconds, 3600) * 1000 : interval,
      );
    } else if (response.status >= 500) {
      recordFailure(path, "failed");
    } else if (response.ok && failures.delete(path)) {
      notify();
    }
    return response;
  } catch (error) {
    if (!init?.signal?.aborted && navigator.onLine)
      recordFailure(path, "failed");
    throw error;
  }
}
