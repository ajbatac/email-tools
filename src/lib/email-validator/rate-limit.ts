const WINDOW_MS = 60 * 1000; // 1 minute sliding window
const MAX_REQUESTS_PER_WINDOW = 10;
const MAX_TRACKED_IPS = 10_000;

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
}

const globalForRateLimit = globalThis as typeof globalThis & {
  __emailValidatorRateLimit?: Map<string, number[]>;
};

function getRateLimitStore(): Map<string, number[]> {
  if (!globalForRateLimit.__emailValidatorRateLimit) {
    globalForRateLimit.__emailValidatorRateLimit = new Map<string, number[]>();
  }
  return globalForRateLimit.__emailValidatorRateLimit;
}

export function extractClientIp(headers: Headers): string {
  const cfConnectingIp = headers.get("cf-connecting-ip")?.trim();
  if (cfConnectingIp) return cfConnectingIp;

  const forwardedFor = headers.get("x-forwarded-for");
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) return first;
  }

  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  return "127.0.0.1";
}

export function checkIpRateLimit(ip: string): RateLimitResult {
  const store = getRateLimitStore();
  const now = Date.now();
  const windowStart = now - WINDOW_MS;

  const existing = (store.get(ip) ?? []).filter((ts) => ts > windowStart);

  if (existing.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldestInWindow = existing[0] ?? now;
    const resetAt = oldestInWindow + WINDOW_MS;
    const retryAfterSeconds = Math.max(1, Math.ceil((resetAt - now) / 1000));

    store.set(ip, existing);
    return {
      allowed: false,
      limit: MAX_REQUESTS_PER_WINDOW,
      remaining: 0,
      resetAt,
      retryAfterSeconds,
    };
  }

  if (!store.has(ip) && store.size >= MAX_TRACKED_IPS) {
    const oldestIp = store.keys().next().value;
    if (oldestIp) store.delete(oldestIp);
  }

  existing.push(now);
  store.set(ip, existing);

  return {
    allowed: true,
    limit: MAX_REQUESTS_PER_WINDOW,
    remaining: Math.max(0, MAX_REQUESTS_PER_WINDOW - existing.length),
    resetAt: now + WINDOW_MS,
    retryAfterSeconds: 0,
  };
}
