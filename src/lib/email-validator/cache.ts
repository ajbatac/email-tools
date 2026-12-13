import type { EmailValidationResult } from "./types";

const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const MAX_CACHE_ENTRIES = 5000;

interface CacheEntry {
  value: EmailValidationResult;
  expiresAt: number;
}

const globalForCache = globalThis as typeof globalThis & {
  __emailValidatorCache?: Map<string, CacheEntry>;
};

function getCacheStore(): Map<string, CacheEntry> {
  if (!globalForCache.__emailValidatorCache) {
    globalForCache.__emailValidatorCache = new Map<string, CacheEntry>();
  }
  return globalForCache.__emailValidatorCache;
}

export function getCachedValidationResult(
  normalizedEmail: string,
): EmailValidationResult | null {
  const store = getCacheStore();
  const key = normalizedEmail.trim().toLowerCase();
  const entry = store.get(key);

  if (!entry) return null;

  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return null;
  }

  // Refresh insertion order for LRU eviction
  store.delete(key);
  store.set(key, entry);

  return {
    ...entry.value,
    cached: true,
  };
}

export function setCachedValidationResult(
  normalizedEmail: string,
  result: EmailValidationResult,
): void {
  const store = getCacheStore();
  const key = normalizedEmail.trim().toLowerCase();

  if (store.has(key)) {
    store.delete(key);
  } else if (store.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = store.keys().next().value;
    if (oldestKey) store.delete(oldestKey);
  }

  store.set(key, {
    value: { ...result, cached: false },
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
}
