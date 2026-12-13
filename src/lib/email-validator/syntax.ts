import type { SyntaxCheckResult } from "./types";

const LOCAL_PART_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+$/;
const DOMAIN_LABEL_REGEX = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/;
const TLD_REGEX = /^[a-zA-Z]{2,63}$/;

const COMMON_DOMAINS = [
  "gmail.com",
  "yahoo.com",
  "outlook.com",
  "hotmail.com",
  "icloud.com",
  "proton.me",
  "protonmail.com",
  "aol.com",
  "live.com",
  "msn.com",
  "me.com",
  "comcast.net",
  "verizon.net",
  "att.net",
  "sbcglobal.net",
  "ymail.com",
] as const;

const EXPLICIT_DOMAIN_TYPOS: Record<string, string> = {
  "gamil.com": "gmail.com",
  "gmial.com": "gmail.com",
  "gmaill.com": "gmail.com",
  "gmal.com": "gmail.com",
  "gmali.com": "gmail.com",
  "gnail.com": "gmail.com",
  "gmsil.com": "gmail.com",
  "gmeil.com": "gmail.com",
  "gmail.con": "gmail.com",
  "gmail.cmo": "gmail.com",
  "gmail.ocm": "gmail.com",
  "gmail.co": "gmail.com",
  "gmail.cm": "gmail.com",
  "gmail.om": "gmail.com",
  "yaho.com": "yahoo.com",
  "yahooo.com": "yahoo.com",
  "yhaoo.com": "yahoo.com",
  "yaoo.com": "yahoo.com",
  "yahoo.con": "yahoo.com",
  "yahoo.cmo": "yahoo.com",
  "hotmal.com": "hotmail.com",
  "hotmial.com": "hotmail.com",
  "hotamil.com": "hotmail.com",
  "hotmaill.com": "hotmail.com",
  "hotmail.con": "hotmail.com",
  "outlok.com": "outlook.com",
  "outllok.com": "outlook.com",
  "outloook.com": "outlook.com",
  "outlook.con": "outlook.com",
  "iclod.com": "icloud.com",
  "icluod.com": "icloud.com",
  "icoud.com": "icloud.com",
  "icloud.con": "icloud.com",
  "protomail.com": "protonmail.com",
  "protonmal.com": "protonmail.com",
  "protonmial.com": "protonmail.com",
};

const TLD_TYPOS: Record<string, string> = {
  con: "com",
  cmo: "com",
  cpm: "com",
  ocm: "com",
  vom: "com",
  xom: "com",
  ney: "net",
  nte: "net",
  ogr: "org",
  rog: "org",
};

function damerauLevenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array<number>(n + 1).fill(0),
  );

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost,
      );
      if (
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + cost);
      }
    }
  }

  return dp[m][n];
}

export function suggestDomainTypo(domain: string): string | null {
  const normalized = domain.toLowerCase();

  if (EXPLICIT_DOMAIN_TYPOS[normalized]) {
    return EXPLICIT_DOMAIN_TYPOS[normalized];
  }

  if ((COMMON_DOMAINS as readonly string[]).includes(normalized)) {
    return null;
  }

  const parts = normalized.split(".");
  if (parts.length >= 2) {
    const tld = parts[parts.length - 1];
    const fixedTld = TLD_TYPOS[tld];
    if (fixedTld) {
      const candidate = [...parts.slice(0, -1), fixedTld].join(".");
      if (candidate !== normalized) {
        return candidate;
      }
    }
  }

  let bestMatch: string | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (const known of COMMON_DOMAINS) {
    const maxAllowed = known.length >= 9 ? 2 : 1;
    const distance = damerauLevenshtein(normalized, known);
    if (distance > 0 && distance <= maxAllowed && distance < bestDistance) {
      bestDistance = distance;
      bestMatch = known;
    }
  }

  return bestMatch;
}

export function checkEmailSyntax(rawInput: string): SyntaxCheckResult {
  const trimmed = rawInput.trim();

  if (!trimmed) {
    return {
      valid: false,
      normalizedEmail: null,
      localPart: null,
      domain: null,
      reason: "Email address is empty.",
      suggestion: null,
    };
  }

  if (trimmed.length > 254) {
    return {
      valid: false,
      normalizedEmail: null,
      localPart: null,
      domain: null,
      reason: "Email address exceeds the RFC 5321 maximum length of 254 characters.",
      suggestion: null,
    };
  }

  if (/[\s\r\n\t]/.test(trimmed)) {
    return {
      valid: false,
      normalizedEmail: null,
      localPart: null,
      domain: null,
      reason: "Email address cannot contain whitespace or line breaks.",
      suggestion: null,
    };
  }

  const atIndex = trimmed.indexOf("@");
  if (atIndex === -1 || atIndex !== trimmed.lastIndexOf("@")) {
    return {
      valid: false,
      normalizedEmail: null,
      localPart: null,
      domain: null,
      reason: "Email address must contain exactly one '@' symbol.",
      suggestion: null,
    };
  }

  const localPart = trimmed.slice(0, atIndex);
  const domain = trimmed.slice(atIndex + 1).toLowerCase();

  if (!localPart || localPart.length > 64) {
    return {
      valid: false,
      normalizedEmail: null,
      localPart: null,
      domain: null,
      reason: "Local part before '@' must be between 1 and 64 characters.",
      suggestion: null,
    };
  }

  if (
    localPart.startsWith(".") ||
    localPart.endsWith(".") ||
    localPart.includes("..") ||
    !LOCAL_PART_REGEX.test(localPart)
  ) {
    return {
      valid: false,
      normalizedEmail: null,
      localPart: null,
      domain: null,
      reason: "Local part contains invalid characters or misplaced dots.",
      suggestion: null,
    };
  }

  if (!domain || domain.length > 253 || !domain.includes(".")) {
    return {
      valid: false,
      normalizedEmail: null,
      localPart,
      domain: domain || null,
      reason: "Domain part must include a valid hostname and top-level domain.",
      suggestion: null,
    };
  }

  const labels = domain.split(".");
  const tld = labels[labels.length - 1];

  const hasValidLabels =
    labels.every((label) => DOMAIN_LABEL_REGEX.test(label)) &&
    TLD_REGEX.test(tld);

  if (!hasValidLabels) {
    return {
      valid: false,
      normalizedEmail: null,
      localPart,
      domain,
      reason: "Domain contains invalid characters, labels, or top-level domain.",
      suggestion: null,
    };
  }

  const normalizedEmail = `${localPart}@${domain}`;
  const suggestedDomain = suggestDomainTypo(domain);
  const suggestion = suggestedDomain ? `${localPart}@${suggestedDomain}` : null;

  return {
    valid: true,
    normalizedEmail,
    localPart,
    domain,
    reason: suggestion
      ? `Valid syntax, though '${domain}' looks like a typo for '${suggestedDomain}'.`
      : "Passes RFC-compliant email syntax checks.",
    suggestion,
  };
}
