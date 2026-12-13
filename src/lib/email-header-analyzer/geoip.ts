import type { GeoIpLookupResult } from "./types";

function isPrivateIp(ip: string): boolean {
  const trimmed = ip.trim().toLowerCase();
  if (!trimmed) return true;
  if (trimmed.includes(":")) {
    return (
      trimmed === "::1" ||
      trimmed === "::" ||
      trimmed.startsWith("fe80:") ||
      trimmed.startsWith("fc") ||
      trimmed.startsWith("fd")
    );
  }
  const parts = trimmed.split(".").map((n) => Number.parseInt(n, 10));
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 10 || a === 127 || a === 0) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  return a >= 224;
}

const GEOIP_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_IPS_PER_BATCH = 15;

interface CacheEntry {
  value: GeoIpLookupResult;
  expiresAt: number;
}

const globalForGeoCache = globalThis as unknown as {
  __emailHeaderGeoCache?: Map<string, CacheEntry>;
};

function getGeoCache(): Map<string, CacheEntry> {
  if (!globalForGeoCache.__emailHeaderGeoCache) {
    globalForGeoCache.__emailHeaderGeoCache = new Map();
  }
  return globalForGeoCache.__emailHeaderGeoCache;
}

interface IpWhoIsResponse {
  success?: boolean;
  country?: string;
  country_code?: string;
  city?: string;
  connection?: {
    asn?: number;
    org?: string;
    isp?: string;
  };
  message?: string;
}

export async function lookupSingleGeoIp(
  rawIp: string,
  fetchFn: typeof fetch = fetch,
): Promise<GeoIpLookupResult> {
  const ip = rawIp.trim();

  if (isPrivateIp(ip)) {
    return {
      ip,
      isPrivate: true,
      country: null,
      countryCode: null,
      city: null,
      asn: null,
      org: "Private / Internal Network",
    };
  }

  const cache = getGeoCache();
  const cached = cache.get(ip);
  const now = Date.now();
  if (cached && cached.expiresAt > now) {
    return cached.value;
  }

  try {
    const response = await fetchFn(
      `https://ipwho.is/${encodeURIComponent(ip)}`,
      {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(4000),
      },
    );

    if (!response.ok) {
      return {
        ip,
        isPrivate: false,
        country: null,
        countryCode: null,
        city: null,
        asn: null,
        org: null,
        error: `GeoIP provider returned HTTP ${response.status}`,
      };
    }

    const payload = (await response.json()) as IpWhoIsResponse;
    if (payload.success === false) {
      return {
        ip,
        isPrivate: false,
        country: null,
        countryCode: null,
        city: null,
        asn: null,
        org: null,
        error: payload.message ?? "GeoIP lookup unavailable",
      };
    }

    const asnValue = payload.connection?.asn
      ? `AS${payload.connection.asn}`
      : null;
    const orgValue =
      payload.connection?.org || payload.connection?.isp || null;

    const result: GeoIpLookupResult = {
      ip,
      isPrivate: false,
      country: payload.country ?? null,
      countryCode: payload.country_code ?? null,
      city: payload.city ?? null,
      asn: asnValue,
      org: orgValue,
    };

    cache.set(ip, { value: result, expiresAt: now + GEOIP_CACHE_TTL_MS });
    return result;
  } catch {
    return {
      ip,
      isPrivate: false,
      country: null,
      countryCode: null,
      city: null,
      asn: null,
      org: null,
      error: "GeoIP lookup timed out or is offline.",
    };
  }
}

export async function lookupBatchGeoIp(
  rawIps: string[],
  fetchFn: typeof fetch = fetch,
): Promise<Record<string, GeoIpLookupResult>> {
  const uniqueIps = Array.from(
    new Set(rawIps.map((ip) => ip.trim()).filter(Boolean)),
  ).slice(0, MAX_IPS_PER_BATCH);

  const entries = await Promise.all(
    uniqueIps.map(async (ip) => [ip, await lookupSingleGeoIp(ip, fetchFn)] as const),
  );

  return Object.fromEntries(entries);
}
