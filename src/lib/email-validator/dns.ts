import { resolve4, resolve6, resolveMx } from "node:dns/promises";

import type { DnsCheckResult, MxRecordInfo } from "./types";

const DNS_TIMEOUT_MS = 5000;

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          reject(new Error("DNS_TIMEOUT"));
        }, ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function checkHostRecordsExist(domain: string): Promise<boolean> {
  const [v4, v6] = await Promise.allSettled([
    withTimeout(resolve4(domain), DNS_TIMEOUT_MS),
    withTimeout(resolve6(domain), DNS_TIMEOUT_MS),
  ]);

  return (
    (v4.status === "fulfilled" && v4.value.length > 0) ||
    (v6.status === "fulfilled" && v6.value.length > 0)
  );
}

export async function lookupDomainAndMx(domain: string): Promise<DnsCheckResult> {
  try {
    const records = await withTimeout(resolveMx(domain), DNS_TIMEOUT_MS);
    const sorted: MxRecordInfo[] = [...records]
      .filter((record) => Boolean(record.exchange))
      .sort((a, b) => a.priority - b.priority)
      .map((record) => ({
        exchange: record.exchange.replace(/\.$/, ""),
        priority: record.priority,
      }));

    if (sorted.length > 0) {
      return {
        checked: true,
        domainExists: true,
        hasMx: true,
        mxRecords: sorted,
        reason: `Found ${sorted.length} active MX ${sorted.length === 1 ? "server" : "servers"} (primary: ${sorted[0].exchange}).`,
      };
    }

    const hostExists = await checkHostRecordsExist(domain);
    return {
      checked: true,
      domainExists: hostExists,
      hasMx: false,
      mxRecords: [],
      reason: hostExists
        ? "Domain exists in DNS, but has no Mail Exchange (MX) records configured."
        : "Domain has no active Mail Exchange (MX) records.",
    };
  } catch (error) {
    const code = (error as NodeJS.ErrnoException)?.code;
    const message = (error as Error)?.message;

    if (code === "ENOTFOUND") {
      return {
        checked: true,
        domainExists: false,
        hasMx: false,
        mxRecords: [],
        reason: `Domain '${domain}' does not exist in DNS (NXDOMAIN).`,
      };
    }

    if (code === "ENODATA") {
      const hostExists = await checkHostRecordsExist(domain);
      return {
        checked: true,
        domainExists: hostExists,
        hasMx: false,
        mxRecords: [],
        reason: hostExists
          ? `Domain '${domain}' resolves in DNS, but has no Mail Exchange (MX) records to receive email.`
          : `Domain '${domain}' has no DNS or MX records.`,
      };
    }

    if (message === "DNS_TIMEOUT" || code === "ETIMEOUT") {
      return {
        checked: true,
        domainExists: false,
        hasMx: false,
        mxRecords: [],
        reason: "DNS lookup timed out while querying MX records.",
      };
    }

    return {
      checked: true,
      domainExists: false,
      hasMx: false,
      mxRecords: [],
      reason: `DNS lookup failed (${code ?? "unknown error"}).`,
    };
  }
}
