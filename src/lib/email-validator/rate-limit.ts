const DEFAULT_WINDOW_MS = 60 * 1000; // 1 minute sliding window
const DEFAULT_MAX_REQUESTS_PER_WINDOW = 10;
const MAX_TRACKED_IPS = 10_000;

export interface RateLimitOptions {
  limit?: number;
  windowMs?: number;
}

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

export function checkIpRateLimit(
  key: string,
  options: RateLimitOptions = {},
): RateLimitResult {
  const limit = options.limit ?? DEFAULT_MAX_REQUESTS_PER_WINDOW;
  const windowMs = options.windowMs ?? DEFAULT_WINDOW_MS;
  const store = getRateLimitStore();
  const now = Date.now();
  const windowStart = now - windowMs;

  const existing = (store.get(key) ?? []).filter((ts) => ts > windowStart);

  if (existing.length >= limit) {
    const oldestInWindow = existing[0] ?? now;
    const resetAt = oldestInWindow + windowMs;
    const retryAfterSeconds = Math.max(1, Math.ceil((resetAt - now) / 1000));

    store.set(key, existing);
    return {
      allowed: false,
      limit,
      remaining: 0,
      resetAt,
      retryAfterSeconds,
    };
  }

  if (!store.has(key) && store.size >= MAX_TRACKED_IPS) {
    const oldestIp = store.keys().next().value;
    if (oldestIp) store.delete(oldestIp);
  }

  existing.push(now);
  store.set(key, existing);

  return {
    allowed: true,
    limit,
    remaining: Math.max(0, limit - existing.length),
    resetAt: now + windowMs,
    retryAfterSeconds: 0,
  };
}

export function buildRateLimitHeaders(
  rateLimit: RateLimitResult,
): Record<string, string> {
  return {
    "X-RateLimit-Limit": String(rateLimit.limit),
    "X-RateLimit-Remaining": String(rateLimit.remaining),
    "X-RateLimit-Reset": String(Math.ceil(rateLimit.resetAt / 1000)),
  };
}
