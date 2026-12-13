import { resolve4 } from "node:dns/promises";

import type { BlacklistCheckResult, BlacklistEntry } from "./types";

const DNSBL_TIMEOUT_MS = 4000;

const DNSBL_ZONES = [
  { zone: "zen.spamhaus.org", name: "Spamhaus ZEN" },
  { zone: "b.barracudacentral.org", name: "Barracuda BRBL" },
  { zone: "bl.spamcop.net", name: "SpamCop" },
  { zone: "cbl.abuseat.org", name: "Abuseat CBL" },
  { zone: "dnsbl.sorbs.net", name: "SORBS DNSBL" },
] as const;

function reverseIpv4(ip: string): string | null {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  return [...parts].reverse().join(".");
}

async function querySingleDnsbl(
  reversedIp: string,
  zone: string,
  name: string,
): Promise<BlacklistEntry> {
  const queryHost = `${reversedIp}.${zone}`;
  let timer: ReturnType<typeof setTimeout> | undefined;

  try {
    const records = await Promise.race([
      resolve4(queryHost),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("DNSBL_TIMEOUT")), DNSBL_TIMEOUT_MS);
      }),
    ]);

    const returnCode = records[0] ?? null;

    // Spamhaus and several DNSBLs return 127.255.255.* when queried via open/public DNS resolvers.
    if (returnCode && returnCode.startsWith("127.255.255.")) {
      return {
        zone,
        name,
        status: "error",
        returnCode,
        reason: `Resolver query refused by ${name} (${returnCode}; open/shared DNS resolver rate limit).`,
      };
    }

    return {
      zone,
      name,
      status: "listed",
      returnCode,
      reason: `IP is listed on ${name}${returnCode ? ` (code ${returnCode})` : ""}.`,
    };
  } catch (error) {
    const code = (error as NodeJS.ErrnoException)?.code;
    if (code === "ENOTFOUND" || code === "ENODATA") {
      return {
        zone,
        name,
        status: "clean",
        returnCode: null,
        reason: `Not listed on ${name}.`,
      };
    }

    return {
      zone,
      name,
      status: "error",
      returnCode: null,
      reason: `Lookup timed out or failed (${code ?? "timeout"}).`,
    };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function runBlacklistCheck(
  sendingIp: string | null,
): Promise<BlacklistCheckResult> {
  if (!sendingIp) {
    return {
      checkedIp: null,
      listedCount: 0,
      entries: [],
      summary:
        "Skipped DNSBL blacklist check because no public sending IPv4 was found in Received headers.",
    };
  }

  const reversed = reverseIpv4(sendingIp);
  if (!reversed) {
    return {
      checkedIp: sendingIp,
      listedCount: 0,
      entries: [],
      summary: `Could not reverse IPv4 '${sendingIp}' for DNSBL lookup.`,
    };
  }

  const entries = await Promise.all(
    DNSBL_ZONES.map((item) => querySingleDnsbl(reversed, item.zone, item.name)),
  );
  const listedCount = entries.filter((entry) => entry.status === "listed").length;

  return {
    checkedIp: sendingIp,
    listedCount,
    entries,
    summary:
      listedCount > 0
        ? `Sending IP ${sendingIp} is listed on ${listedCount} of ${entries.length} checked DNSBLs.`
        : `Sending IP ${sendingIp} is clean across checked DNSBLs.`,
  };
}
