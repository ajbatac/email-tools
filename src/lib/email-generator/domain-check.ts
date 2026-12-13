import { resolve4, resolve6, resolveMx, resolveNs } from "node:dns/promises";

import type { DomainCheckResult } from "./types";

const DNS_TIMEOUT_MS = 4000;
const RDAP_TIMEOUT_MS = 5000;
const DOMAIN_CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const MAX_CACHE_ENTRIES = 2000;

const DOMAIN_REGEX =
  /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;

interface CacheEntry {
  result: DomainCheckResult;
  expiresAt: number;
}

const globalForDomainCache = globalThis as typeof globalThis & {
  __emailGeneratorDomainCache?: Map<string, CacheEntry>;
};

function getCache(): Map<string, CacheEntry> {
  if (!globalForDomainCache.__emailGeneratorDomainCache) {
    globalForDomainCache.__emailGeneratorDomainCache = new Map<
      string,
      CacheEntry
    >();
  }
  return globalForDomainCache.__emailGeneratorDomainCache;
}

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("TIMEOUT")), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function lookupDnsPresence(domain: string): Promise<{
  hasDnsRecords: boolean;
  nameServers: string[];
}> {
  const [ns, mx, v4, v6] = await Promise.allSettled([
    withTimeout(resolveNs(domain), DNS_TIMEOUT_MS),
    withTimeout(resolveMx(domain), DNS_TIMEOUT_MS),
    withTimeout(resolve4(domain), DNS_TIMEOUT_MS),
    withTimeout(resolve6(domain), DNS_TIMEOUT_MS),
  ]);

  const nameServers =
    ns.status === "fulfilled"
      ? ns.value.map((n) => n.replace(/\.$/, ""))
      : [];

  const hasDnsRecords =
    nameServers.length > 0 ||
    (mx.status === "fulfilled" && mx.value.length > 0) ||
    (v4.status === "fulfilled" && v4.value.length > 0) ||
    (v6.status === "fulfilled" && v6.value.length > 0);

  return { hasDnsRecords, nameServers };
}

interface RdapEntity {
  roles?: string[];
  vcardArray?: [string, unknown[]];
}

interface RdapEvent {
  eventAction?: string;
  eventDate?: string;
}

interface RdapPayload {
  entities?: RdapEntity[];
  events?: RdapEvent[];
  nameservers?: { ldhName?: string }[];
}

function extractRegistrarName(entities: RdapEntity[] | undefined): string | null {
  if (!Array.isArray(entities)) return null;
  const registrar = entities.find((entity) =>
    entity.roles?.some((role) => role.toLowerCase() === "registrar"),
  );
  const vcardProps = registrar?.vcardArray?.[1];
  if (!Array.isArray(vcardProps)) return null;

  for (const prop of vcardProps) {
    if (
      Array.isArray(prop) &&
      prop[0] === "fn" &&
      typeof prop[3] === "string" &&
      prop[3].trim()
    ) {
      return prop[3].trim();
    }
  }
  return null;
}

function extractRdapEventDate(
  events: RdapEvent[] | undefined,
  action: string,
): string | null {
  if (!Array.isArray(events)) return null;
  const match = events.find(
    (ev) => ev.eventAction?.toLowerCase() === action.toLowerCase(),
  );
  return typeof match?.eventDate === "string" ? match.eventDate : null;
}

async function lookupRdap(domain: string): Promise<{
  outcome: "registered" | "not_found" | "inconclusive";
  registrar: string | null;
  registeredAt: string | null;
  expiresAt: string | null;
  nameServers: string[];
}> {
  try {
    const response = await fetch(
      `https://rdap.org/domain/${encodeURIComponent(domain)}`,
      {
        headers: {
          Accept: "application/rdap+json, application/json",
        },
        signal: AbortSignal.timeout(RDAP_TIMEOUT_MS),
      },
    );

    if (response.status === 404) {
      return {
        outcome: "not_found",
        registrar: null,
        registeredAt: null,
        expiresAt: null,
        nameServers: [],
      };
    }

    if (!response.ok) {
      return {
        outcome: "inconclusive",
        registrar: null,
        registeredAt: null,
        expiresAt: null,
        nameServers: [],
      };
    }

    const payload = (await response.json()) as RdapPayload;
    const nameServers = Array.isArray(payload.nameservers)
      ? payload.nameservers
          .map((ns) => ns.ldhName?.trim().toLowerCase())
          .filter((ns): ns is string => Boolean(ns))
      : [];

    return {
      outcome: "registered",
      registrar: extractRegistrarName(payload.entities),
      registeredAt: extractRdapEventDate(payload.events, "registration"),
      expiresAt: extractRdapEventDate(payload.events, "expiration"),
      nameServers,
    };
  } catch {
    return {
      outcome: "inconclusive",
      registrar: null,
      registeredAt: null,
      expiresAt: null,
      nameServers: [],
    };
  }
}

export function isValidDomainName(domain: string): boolean {
  return domain.length <= 253 && DOMAIN_REGEX.test(domain);
}

export async function checkDomainAvailability(
  rawDomain: string,
): Promise<DomainCheckResult> {
  const domain = rawDomain.trim().toLowerCase();
  const cache = getCache();
  const cached = cache.get(domain);

  if (cached && Date.now() < cached.expiresAt) {
    return {
      ...cached.result,
      cached: true,
    };
  }

  const [dns, rdap] = await Promise.all([
    lookupDnsPresence(domain),
    lookupRdap(domain),
  ]);

  const combinedNs = Array.from(
    new Set([...dns.nameServers, ...rdap.nameServers]),
  ).slice(0, 6);

  let status: DomainCheckResult["status"];
  let reason: string;

  if (rdap.outcome === "registered" || dns.hasDnsRecords) {
    status = "registered";
    reason = rdap.registrar
      ? `Domain '${domain}' is registered (${rdap.registrar}).`
      : `Domain '${domain}' is already registered in DNS/RDAP.`;
  } else if (rdap.outcome === "not_found" && !dns.hasDnsRecords) {
    status = "available";
    reason = `Domain '${domain}' has no active DNS records and no RDAP registration, so it appears available to register.`;
  } else {
    status = "unknown";
    reason = `No DNS records found for '${domain}', but the RDAP/WHOIS registry could not confirm availability.`;
  }

  const result: DomainCheckResult = {
    domain,
    status,
    registrar: rdap.registrar,
    registeredAt: rdap.registeredAt,
    expiresAt: rdap.expiresAt,
    hasDnsRecords: dns.hasDnsRecords,
    nameServers: combinedNs,
    reason,
    checkedAt: new Date().toISOString(),
    cached: false,
  };

  if (cache.size >= MAX_CACHE_ENTRIES) {
    const oldest = cache.keys().next().value;
    if (oldest) cache.delete(oldest);
  }
  cache.set(domain, {
    result,
    expiresAt: Date.now() + DOMAIN_CACHE_TTL_MS,
  });

  return result;
}
