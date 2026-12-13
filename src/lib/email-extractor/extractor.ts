import type {
  DomainStat,
  ExportDelimiterFormat,
  ExtractionResult,
  ExtractorOptions,
} from "./types";

const EMAIL_CANDIDATE_REGEX =
  /[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+/g;

const NON_EMAIL_ASSET_TLDS = new Set([
  "png",
  "jpg",
  "jpeg",
  "gif",
  "webp",
  "svg",
  "ico",
  "css",
  "js",
  "mjs",
  "cjs",
  "map",
  "woff",
  "woff2",
  "ttf",
  "eot",
  "mp4",
  "webm",
  "pdf",
]);

const ROLE_ACCOUNT_PREFIXES = new Set([
  "abuse",
  "account",
  "accounting",
  "accounts",
  "admin",
  "administration",
  "administrator",
  "billing",
  "bookings",
  "careers",
  "compliance",
  "contact",
  "customer-service",
  "customerservice",
  "devnull",
  "devops",
  "donotreply",
  "do-not-reply",
  "enquiries",
  "feedback",
  "finance",
  "hello",
  "help",
  "helpdesk",
  "hostmaster",
  "hr",
  "info",
  "inquiries",
  "inquiry",
  "it",
  "jobs",
  "legal",
  "mail",
  "marketing",
  "media",
  "news",
  "newsletter",
  "no-reply",
  "noc",
  "noreply",
  "office",
  "ops",
  "orders",
  "postmaster",
  "press",
  "privacy",
  "recruiting",
  "sales",
  "security",
  "service",
  "support",
  "sysadmin",
  "team",
  "webmaster",
]);

function normalizeInputText(raw: string): string {
  return raw
    .replace(/&#64;|&#x40;/gi, "@")
    .replace(/&lt;|&gt;|&quot;|&apos;|&amp;/gi, " ");
}

function isValidExtractedCandidate(email: string): boolean {
  const atIndex = email.indexOf("@");
  if (atIndex <= 0) return false;
  const local = email.slice(0, atIndex);
  const domain = email.slice(atIndex + 1).toLowerCase();

  if (local.length > 64 || domain.length > 253) return false;
  if (local.startsWith(".") || local.endsWith(".") || local.includes("..")) {
    return false;
  }

  const tld = domain.split(".").pop() ?? "";
  if (!/^[a-z]{2,63}$/.test(tld)) return false;
  if (NON_EMAIL_ASSET_TLDS.has(tld)) return false;

  return true;
}

export function parseDomainFilterTokens(rawList: string): Set<string> {
  return new Set(
    rawList
      .split(/[\s,;]+/)
      .map((token) => token.trim().toLowerCase().replace(/^@/, ""))
      .filter(Boolean),
  );
}

function isRoleAccount(email: string): boolean {
  const localPart = email.split("@")[0] ?? "";
  const basePrefix = localPart.split("+")[0].toLowerCase();
  return ROLE_ACCOUNT_PREFIXES.has(basePrefix);
}

export function extractAndFilterEmails(
  rawText: string,
  options: ExtractorOptions,
): ExtractionResult {
  const normalized = normalizeInputText(rawText);
  const rawMatches = (normalized.match(EMAIL_CANDIDATE_REGEX) ?? []).filter(
    isValidExtractedCandidate,
  );

  const totalRawMatches = rawMatches.length;
  let working = rawMatches.map((email) => {
    const atIdx = email.indexOf("@");
    const local = email.slice(0, atIdx);
    const domain = email.slice(atIdx + 1).toLowerCase();
    return options.lowercaseAll
      ? `${local.toLowerCase()}@${domain}`
      : `${local}@${domain}`;
  });

  let duplicatesRemoved = 0;
  if (options.deduplicate) {
    const seen = new Set<string>();
    const deduped: string[] = [];
    for (const email of working) {
      const key = email.toLowerCase();
      if (seen.has(key)) {
        duplicatesRemoved += 1;
      } else {
        seen.add(key);
        deduped.push(email);
      }
    }
    working = deduped;
  }

  let roleExcludedCount = 0;
  if (options.excludeRoleAccounts) {
    const kept: string[] = [];
    for (const email of working) {
      if (isRoleAccount(email)) {
        roleExcludedCount += 1;
      } else {
        kept.push(email);
      }
    }
    working = kept;
  }

  let domainFilteredCount = 0;
  const filterSet = parseDomainFilterTokens(options.domainFilterList);
  if (options.domainFilterMode !== "none" && filterSet.size > 0) {
    const kept: string[] = [];
    for (const email of working) {
      const domain = (email.split("@")[1] ?? "").toLowerCase();
      const matched = filterSet.has(domain);
      const keep =
        options.domainFilterMode === "include" ? matched : !matched;
      if (keep) {
        kept.push(email);
      } else {
        domainFilteredCount += 1;
      }
    }
    working = kept;
  }

  if (options.sortAlphabetically) {
    working = [...working].sort((a, b) =>
      a.toLowerCase().localeCompare(b.toLowerCase()),
    );
  }

  const domainCounts = new Map<string, number>();
  for (const email of working) {
    const domain = (email.split("@")[1] ?? "").toLowerCase();
    domainCounts.set(domain, (domainCounts.get(domain) ?? 0) + 1);
  }

  const finalTotal = working.length;
  const topDomains: DomainStat[] = Array.from(domainCounts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 8)
    .map(([domain, count]) => ({
      domain,
      count,
      percentage:
        finalTotal > 0 ? Math.round((count / finalTotal) * 1000) / 10 : 0,
    }));

  return {
    emails: working,
    totalRawMatches,
    duplicatesRemoved,
    roleExcludedCount,
    domainFilteredCount,
    topDomains,
  };
}

export function formatExtractedEmails(
  emails: string[],
  format: ExportDelimiterFormat,
): string {
  switch (format) {
    case "comma":
      return emails.join(", ");
    case "semicolon":
      return emails.join("; ");
    case "newline":
      return emails.join("\n");
    case "csv": {
      const rows = emails.map((email) =>
        /[",\n\r]/.test(email) ? `"${email.replace(/"/g, '""')}"` : email,
      );
      return ["email", ...rows].join("\n");
    }
  }
}
