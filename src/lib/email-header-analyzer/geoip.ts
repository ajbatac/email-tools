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
const PROVIDER_TIMEOUT_MS = 4000;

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

interface FreeIpApiResponse {
  countryName?: string;
  countryCode?: string;
  cityName?: string;
  asn?: string | number;
  asnOrganization?: string;
}

interface GeoJsResponse {
  country?: string;
  country_code?: string;
  city?: string;
  asn?: number | string;
  organization_name?: string;
  organization?: string;
}

interface GeoProviderAttempt {
  result?: GeoIpLookupResult;
  error?: string;
}

function normalizeAsn(raw: number | string | undefined): string | null {
  if (raw === undefined || raw === null) return null;
  const text = String(raw).trim();
  if (!text) return null;
  return /^AS/i.test(text) ? text.toUpperCase() : `AS${text}`;
}

async function queryIpWhoIs(
  ip: string,
  fetchFn: typeof fetch,
): Promise<GeoProviderAttempt> {
  const response = await fetchFn(
    `https://ipwho.is/${encodeURIComponent(ip)}`,
    {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
    },
  );
  if (!response.ok) {
    return { error: `GeoIP provider returned HTTP ${response.status}` };
  }
  const payload = (await response.json()) as IpWhoIsResponse;
  if (payload.success === false) {
    return { error: payload.message ?? "GeoIP lookup unavailable" };
  }
  return {
    result: {
      ip,
      isPrivate: false,
      country: payload.country ?? null,
      countryCode: payload.country_code ?? null,
      city: payload.city ?? null,
      asn: normalizeAsn(payload.connection?.asn),
      org: payload.connection?.org || payload.connection?.isp || null,
    },
  };
}

async function queryFreeIpApi(
  ip: string,
  fetchFn: typeof fetch,
): Promise<GeoProviderAttempt> {
  const response = await fetchFn(
    `https://freeipapi.com/api/json/${encodeURIComponent(ip)}`,
    {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
    },
  );
  if (!response.ok) {
    return { error: `GeoIP fallback returned HTTP ${response.status}` };
  }
  const payload = (await response.json()) as FreeIpApiResponse;
  if (!payload.countryCode && !payload.countryName) {
    return { error: "GeoIP fallback returned empty location." };
  }
  return {
    result: {
      ip,
      isPrivate: false,
      country: payload.countryName ?? null,
      countryCode: payload.countryCode ?? null,
      city: payload.cityName ?? null,
      asn: normalizeAsn(payload.asn),
      org: payload.asnOrganization ?? null,
    },
  };
}

async function queryGeoJs(
  ip: string,
  fetchFn: typeof fetch,
): Promise<GeoProviderAttempt> {
  const response = await fetchFn(
    `https://get.geojs.io/v1/ip/geo/${encodeURIComponent(ip)}.json`,
    {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
    },
  );
  if (!response.ok) {
    return { error: `GeoIP fallback returned HTTP ${response.status}` };
  }
  const payload = (await response.json()) as GeoJsResponse;
  if (!payload.country_code && !payload.country) {
    return { error: "GeoIP fallback returned empty location." };
  }
  return {
    result: {
      ip,
      isPrivate: false,
      country: payload.country ?? null,
      countryCode: payload.country_code ?? null,
      city: payload.city ?? null,
      asn: normalizeAsn(payload.asn),
      org: payload.organization_name || payload.organization || null,
    },
  };
}

const GEO_PROVIDERS = [queryIpWhoIs, queryFreeIpApi, queryGeoJs] as const;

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

  let lastError = "GeoIP lookup timed out or is offline.";

  for (const queryProvider of GEO_PROVIDERS) {
    try {
      const attempt = await queryProvider(ip, fetchFn);
      if (attempt.result) {
        cache.set(ip, {
          value: attempt.result,
          expiresAt: now + GEOIP_CACHE_TTL_MS,
        });
        return attempt.result;
      }
      if (attempt.error) {
        lastError = attempt.error;
      }
    } catch {
      // Fall through to the next GeoIP provider on timeout or network failure.
    }
  }

  return {
    ip,
    isPrivate: false,
    country: null,
    countryCode: null,
    city: null,
    asn: null,
    org: null,
    error: lastError,
  };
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
