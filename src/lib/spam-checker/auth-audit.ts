import { resolve4, resolveTxt, reverse } from "node:dns/promises";

import type {
  AuthenticationAudit,
  DkimAuditResult,
  DmarcAuditResult,
  ParsedEmail,
  PtrAuditResult,
  SpfAuditResult,
} from "./types";

const DNS_TIMEOUT_MS = 4500;

async function withTimeout<T>(promise: Promise<T>, ms = DNS_TIMEOUT_MS): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("DNS_TIMEOUT")), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function fetchTxtRecords(domain: string): Promise<string[]> {
  try {
    const records = await withTimeout(resolveTxt(domain));
    return records.map((chunks) => chunks.join(""));
  } catch {
    return [];
  }
}

function ipv4ToInt(ip: string): number | null {
  const parts = ip.split(".").map((p) => Number.parseInt(p, 10));
  if (parts.length !== 4 || parts.some((p) => Number.isNaN(p) || p < 0 || p > 255)) {
    return null;
  }
  return (
    ((parts[0] << 24) >>> 0) +
    ((parts[1] << 16) >>> 0) +
    ((parts[2] << 8) >>> 0) +
    (parts[3] >>> 0)
  );
}

function ipMatchesCidr(ip: string, cidrOrIp: string): boolean {
  const [network, prefixRaw] = cidrOrIp.split("/");
  const ipInt = ipv4ToInt(ip);
  const netInt = ipv4ToInt(network);
  if (ipInt === null || netInt === null) return false;
  const prefix = prefixRaw ? Number.parseInt(prefixRaw, 10) : 32;
  if (Number.isNaN(prefix) || prefix < 0 || prefix > 32) return false;
  if (prefix === 0) return true;
  const mask = (~0 << (32 - prefix)) >>> 0;
  return (ipInt & mask) === (netInt & mask);
}

async function spfAuthorizesIp(
  domain: string,
  ip: string,
  depth = 0,
  lookups = { count: 0 },
): Promise<boolean | null> {
  if (depth > 4 || lookups.count >= 10) return null;
  lookups.count += 1;

  const txts = await fetchTxtRecords(domain);
  const spfRecord = txts.find((txt) => /^v=spf1\b/i.test(txt.trim()));
  if (!spfRecord) return null;

  const tokens = spfRecord.trim().split(/\s+/).slice(1);
  for (const token of tokens) {
    if (token.startsWith("ip4:")) {
      const range = token.slice(4);
      if (ipMatchesCidr(ip, range)) return true;
    } else if (token.startsWith("include:")) {
      const target = token.slice(8);
      const included = await spfAuthorizesIp(target, ip, depth + 1, lookups);
      if (included === true) return true;
    } else if (token === "a" || token.startsWith("a:")) {
      const target = token.includes(":") ? token.split(":")[1] : domain;
      if (lookups.count < 10) {
        lookups.count += 1;
        try {
          const addrs = await withTimeout(resolve4(target));
          if (addrs.includes(ip)) return true;
        } catch {
          // ignore
        }
      }
    }
  }

  return false;
}

function extractAuthHeaderToken(
  headers: Record<string, string[]>,
  mechanism: "spf" | "dkim" | "dmarc",
): string | null {
  const authHeaders = headers["authentication-results"] ?? [];
  const pattern = new RegExp(`\\b${mechanism}=(pass|fail|softfail|neutral|none|temperror|permerror)\\b`, "i");
  for (const header of authHeaders) {
    const match = pattern.exec(header);
    if (match?.[1]) return match[1].toLowerCase();
  }
  return null;
}

async function auditSpf(parsed: ParsedEmail): Promise<SpfAuditResult> {
  const headerResult =
    extractAuthHeaderToken(parsed.headers, "spf") ??
    (() => {
      const spfHeader = parsed.headers["received-spf"]?.[0];
      if (!spfHeader) return null;
      const m = /^(pass|fail|softfail|neutral|none)\b/i.exec(spfHeader.trim());
      return m?.[1]?.toLowerCase() ?? null;
    })();

  if (!parsed.fromDomain) {
    return {
      status: "unknown",
      record: null,
      headerResult,
      reason: "Could not determine the sender domain from the From header.",
    };
  }

  const txts = await fetchTxtRecords(parsed.fromDomain);
  const record = txts.find((t) => /^v=spf1\b/i.test(t.trim())) ?? null;

  if (!record) {
    return {
      status: "missing",
      record: null,
      headerResult,
      reason: `No SPF TXT record (v=spf1) found for '${parsed.fromDomain}'.`,
    };
  }

  if (/\+all\b/i.test(record)) {
    return {
      status: "fail",
      record,
      headerResult,
      reason:
        "SPF record uses '+all', which allows any server on the internet to spoof this domain.",
    };
  }

  if (headerResult === "pass") {
    return {
      status: "pass",
      record,
      headerResult,
      reason: `SPF record exists and inbound Authentication-Results reported spf=pass.`,
    };
  }

  if (headerResult === "fail" || headerResult === "softfail") {
    return {
      status: "fail",
      record,
      headerResult,
      reason: `Inbound headers reported spf=${headerResult} for this sender IP.`,
    };
  }

  if (parsed.sendingIp) {
    const authorized = await spfAuthorizesIp(parsed.fromDomain, parsed.sendingIp);
    if (authorized === true) {
      return {
        status: "pass",
        record,
        headerResult,
        reason: `SPF record found and authorizes sending IP ${parsed.sendingIp}.`,
      };
    }
    if (authorized === false) {
      return {
        status: "warn",
        record,
        headerResult,
        reason: `SPF record exists for '${parsed.fromDomain}', but sending IP ${parsed.sendingIp} was not directly matched in evaluated ip4/include ranges.`,
      };
    }
  }

  const hasStrictAll = /[-~]all\b/i.test(record);
  return {
    status: hasStrictAll ? "pass" : "warn",
    record,
    headerResult,
    reason: hasStrictAll
      ? `Valid SPF policy found for '${parsed.fromDomain}'.`
      : `SPF record found for '${parsed.fromDomain}', but consider ending with '~all' or '-all'.`,
  };
}

function parseDkimTags(signatureHeader: string): {
  domain: string | null;
  selector: string | null;
} {
  const domainMatch = /(?:^|;\s*)d=([^;\s]+)/i.exec(signatureHeader);
  const selectorMatch = /(?:^|;\s*)s=([^;\s]+)/i.exec(signatureHeader);
  return {
    domain: domainMatch?.[1]?.trim().toLowerCase() ?? null,
    selector: selectorMatch?.[1]?.trim() ?? null,
  };
}

async function auditDkim(parsed: ParsedEmail): Promise<DkimAuditResult> {
  const headerResult = extractAuthHeaderToken(parsed.headers, "dkim");
  const dkimHeaders = parsed.headers["dkim-signature"] ?? [];

  if (dkimHeaders.length === 0) {
    return {
      status: headerResult === "pass" ? "pass" : "missing",
      domain: null,
      selector: null,
      publicKeyRecord: null,
      headerResult,
      reason:
        headerResult === "pass"
          ? "Inbound Authentication-Results reported dkim=pass."
          : "No DKIM-Signature header found on this email.",
    };
  }

  const { domain, selector } = parseDkimTags(dkimHeaders[0]);
  if (!domain || !selector) {
    return {
      status: "fail",
      domain,
      selector,
      publicKeyRecord: null,
      headerResult,
      reason: "DKIM-Signature header is missing required 'd=' domain or 's=' selector tags.",
    };
  }

  const dkimName = `${selector}._domainkey.${domain}`;
  const txts = await fetchTxtRecords(dkimName);
  const publicKeyRecord = txts.find((t) => /p=/i.test(t)) ?? null;

  if (!publicKeyRecord) {
    return {
      status: "fail",
      domain,
      selector,
      publicKeyRecord: null,
      headerResult,
      reason: `No DKIM public key DNS TXT record found at '${dkimName}'.`,
    };
  }

  if (/\bp=\s*(?:;|$)/i.test(publicKeyRecord)) {
    return {
      status: "fail",
      domain,
      selector,
      publicKeyRecord,
      headerResult,
      reason: `DKIM key at '${dkimName}' has an empty 'p=' tag (revoked key).`,
    };
  }

  if (headerResult === "fail") {
    return {
      status: "fail",
      domain,
      selector,
      publicKeyRecord,
      headerResult,
      reason: `DKIM public key exists at '${dkimName}', but inbound verification reported dkim=fail (signature mismatch).`,
    };
  }

  return {
    status: "pass",
    domain,
    selector,
    publicKeyRecord,
    headerResult,
    reason: `DKIM-Signature present and public key verified at '${dkimName}'.`,
  };
}

async function auditDmarc(
  parsed: ParsedEmail,
  dkim: DkimAuditResult,
): Promise<DmarcAuditResult> {
  if (!parsed.fromDomain) {
    return {
      status: "unknown",
      record: null,
      policy: null,
      alignment: "unknown",
      reason: "Could not determine sender domain for DMARC lookup.",
    };
  }

  let txts = await fetchTxtRecords(`_dmarc.${parsed.fromDomain}`);
  let checkedDomain = parsed.fromDomain;

  if (txts.length === 0) {
    const labels = parsed.fromDomain.split(".");
    if (labels.length > 2) {
      const orgDomain = labels.slice(-2).join(".");
      txts = await fetchTxtRecords(`_dmarc.${orgDomain}`);
      checkedDomain = orgDomain;
    }
  }

  const record = txts.find((t) => /^v=DMARC1\b/i.test(t.trim())) ?? null;
  if (!record) {
    return {
      status: "missing",
      record: null,
      policy: null,
      alignment: "unknown",
      reason: `No DMARC TXT record found at '_dmarc.${parsed.fromDomain}'.`,
    };
  }

  const policyMatch = /(?:^|;\s*)p=([^;\s]+)/i.exec(record);
  const policy = policyMatch?.[1]?.toLowerCase() ?? null;

  const aligned = dkim.domain
    ? dkim.domain === parsed.fromDomain ||
      dkim.domain.endsWith(`.${parsed.fromDomain}`) ||
      parsed.fromDomain.endsWith(`.${dkim.domain}`)
    : false;
  const alignment: DmarcAuditResult["alignment"] = dkim.domain
    ? aligned
      ? "aligned"
      : "unaligned"
    : "unknown";

  if (policy === "quarantine" || policy === "reject") {
    return {
      status: "pass",
      record,
      policy,
      alignment,
      reason: `DMARC record found at '_dmarc.${checkedDomain}' with enforcing policy 'p=${policy}'.`,
    };
  }

  return {
    status: "warn",
    record,
    policy,
    alignment,
    reason: `DMARC record exists at '_dmarc.${checkedDomain}', but policy is 'p=${policy ?? "none"}' (monitoring only; consider 'quarantine' or 'reject').`,
  };
}

async function auditPtr(sendingIp: string | null): Promise<PtrAuditResult> {
  if (!sendingIp) {
    return {
      status: "unknown",
      ip: null,
      hostname: null,
      forwardConfirmed: false,
      reason:
        "No public originating IPv4 address was found in the Received headers.",
    };
  }

  try {
    const ptrRecords = await withTimeout(reverse(sendingIp));
    const hostname = ptrRecords[0]?.replace(/\.$/, "") ?? null;

    if (!hostname) {
      return {
        status: "fail",
        ip: sendingIp,
        hostname: null,
        forwardConfirmed: false,
        reason: `No Reverse DNS (PTR) record found for sending IP ${sendingIp}.`,
      };
    }

    let forwardConfirmed = false;
    try {
      const forwardIps = await withTimeout(resolve4(hostname));
      forwardConfirmed = forwardIps.includes(sendingIp);
    } catch {
      forwardConfirmed = false;
    }

    return {
      status: forwardConfirmed ? "pass" : "warn",
      ip: sendingIp,
      hostname,
      forwardConfirmed,
      reason: forwardConfirmed
        ? `PTR record '${hostname}' forward-confirms back to ${sendingIp}.`
        : `PTR record '${hostname}' exists for ${sendingIp}, but forward DNS (A record) did not match.`,
    };
  } catch {
    return {
      status: "fail",
      ip: sendingIp,
      hostname: null,
      forwardConfirmed: false,
      reason: `Reverse DNS (PTR) lookup failed for ${sendingIp}.`,
    };
  }
}

export async function runAuthenticationAudit(
  parsed: ParsedEmail,
): Promise<AuthenticationAudit> {
  const [spf, dkim, ptr] = await Promise.all([
    auditSpf(parsed),
    auditDkim(parsed),
    auditPtr(parsed.sendingIp),
  ]);
  const dmarc = await auditDmarc(parsed, dkim);

  return { spf, dkim, dmarc, ptr };
}
