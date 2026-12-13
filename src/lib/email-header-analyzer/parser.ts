import type {
  AuthMechanism,
  AuthResultStatus,
  AuthSummaryItem,
  HeaderAnalysisResult,
  HeaderEntry,
  HeaderMetadata,
  ReceivedHop,
} from "./types";

const IPV4_REGEX =
  /\b((?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3})\b/;
const IPV6_REGEX =
  /\b((?:[0-9a-fA-F]{1,4}:){2,7}[0-9a-fA-F]{0,4}|::1)\b/;

export function isPrivateOrReservedIp(ip: string): boolean {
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
  if (a >= 224) return true;
  return false;
}

export function extractFirstIp(text: string): string | null {
  const bracketV4 = /\[((?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3})\]/.exec(
    text,
  );
  if (bracketV4?.[1]) return bracketV4[1];

  const v4 = IPV4_REGEX.exec(text);
  if (v4?.[1]) return v4[1];

  const ipv6Tagged = /\[?(?:IPv6:)?([0-9a-fA-F:]{3,39})\]?/i.exec(text);
  if (ipv6Tagged?.[1] && ipv6Tagged[1].includes(":")) {
    const candidate = ipv6Tagged[1];
    if (IPV6_REGEX.test(candidate)) return candidate;
  }

  return null;
}

function extractHeaderBlock(rawInput: string): string {
  const normalized = rawInput.replace(/\r\n/g, "\n").trim();
  if (!normalized) return "";
  const blankLineIndex = normalized.indexOf("\n\n");
  if (blankLineIndex === -1) return normalized;
  return normalized.slice(0, blankLineIndex);
}

export function parseHeaderEntries(rawInput: string): HeaderEntry[] {
  const headerBlock = extractHeaderBlock(rawInput);
  if (!headerBlock) return [];

  const unfolded = headerBlock.replace(/\n[ \t]+/g, " ");
  const entries: HeaderEntry[] = [];

  for (const line of unfolded.split("\n")) {
    const colonIdx = line.indexOf(":");
    if (colonIdx <= 0) continue;
    const name = line.slice(0, colonIdx).trim();
    const value = line.slice(colonIdx + 1).trim();
    if (!name) continue;
    entries.push({ name, value });
  }

  return entries;
}

function parseEmailAddress(rawValue: string | null): string | null {
  if (!rawValue) return null;
  const angle = /<([^<>\s]+@[^<>\s]+)>/.exec(rawValue);
  if (angle?.[1]) return angle[1].trim().toLowerCase();
  const bare = /\b([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\b/.exec(
    rawValue,
  );
  return bare?.[1]?.trim().toLowerCase() ?? null;
}

function getDomain(email: string | null): string | null {
  if (!email) return null;
  const atIdx = email.lastIndexOf("@");
  return atIdx >= 0 ? email.slice(atIdx + 1).toLowerCase() : null;
}

function parseReceivedTimestamp(rawDatePart: string | null): {
  timestamp: string | null;
  timestampMs: number | null;
} {
  if (!rawDatePart) return { timestamp: null, timestampMs: null };
  // Strip trailing parenthetical TZ comments like (UTC) or (PST) for reliable Date.parse
  const cleaned = rawDatePart
    .replace(/\([^)]*\)/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return { timestamp: null, timestampMs: null };

  const parsedMs = Date.parse(cleaned);
  if (Number.isNaN(parsedMs)) {
    return { timestamp: rawDatePart.trim(), timestampMs: null };
  }
  return {
    timestamp: new Date(parsedMs).toISOString(),
    timestampMs: parsedMs,
  };
}

function parseSingleReceivedHeader(raw: string): Omit<
  ReceivedHop,
  "index" | "delaySeconds" | "cumulativeSeconds" | "isDelayBottleneck"
> {
  const semiIdx = raw.lastIndexOf(";");
  const bodyPart = semiIdx >= 0 ? raw.slice(0, semiIdx) : raw;
  const datePart = semiIdx >= 0 ? raw.slice(semiIdx + 1) : null;

  const fromMatch = /\bfrom\s+([^\s(;]+)/i.exec(bodyPart);
  const byMatch = /\bby\s+([^\s(;]+)/i.exec(bodyPart);
  const withMatch = /\bwith\s+([A-Za-z0-9._+-]+)/i.exec(bodyPart);
  const idMatch = /\bid\s+([^\s(;]+)/i.exec(bodyPart);
  const tlsMatch = /(?:version=(TLS[^\s,)]+)|using\s+(TLS[^\s,)]+))/i.exec(
    bodyPart,
  );

  // Extract IP preferring the "from (...)" parenthetical block when available
  const fromBlockMatch = /\bfrom\s+[^\(]*\(([^)]+)\)/i.exec(bodyPart);
  const fromIp =
    (fromBlockMatch?.[1] ? extractFirstIp(fromBlockMatch[1]) : null) ??
    extractFirstIp(bodyPart);

  const { timestamp, timestampMs } = parseReceivedTimestamp(datePart);

  return {
    raw,
    fromHost: fromMatch?.[1] ?? null,
    fromIp,
    byHost: byMatch?.[1] ?? null,
    withProtocol: withMatch?.[1] ?? null,
    id: idMatch?.[1] ?? null,
    tls: tlsMatch?.[1] ?? tlsMatch?.[2] ?? null,
    timestamp,
    timestampMs,
  };
}

export function parseReceivedHops(entries: HeaderEntry[]): {
  hops: ReceivedHop[];
  totalTransitSeconds: number | null;
} {
  // Received headers are prepended top-down; reverse for chronological origin -> destination
  const receivedValues = entries
    .filter((entry) => entry.name.toLowerCase() === "received")
    .map((entry) => entry.value)
    .reverse();

  const parsed = receivedValues.map(parseSingleReceivedHeader);
  const validMs = parsed
    .map((h) => h.timestampMs)
    .filter((ms): ms is number => ms !== null);
  const firstMs = validMs.length > 0 ? validMs[0] : null;

  let prevMs: number | null = null;
  const hops: ReceivedHop[] = parsed.map((hop, idx) => {
    let delaySeconds: number | null = null;
    if (idx === 0) {
      delaySeconds = hop.timestampMs !== null ? 0 : null;
    } else if (hop.timestampMs !== null && prevMs !== null) {
      // Clamp minor NTP clock skew (< 0) to 0s
      delaySeconds = Math.max(0, Math.round((hop.timestampMs - prevMs) / 1000));
    }

    if (hop.timestampMs !== null) {
      prevMs = hop.timestampMs;
    }

    const cumulativeSeconds =
      hop.timestampMs !== null && firstMs !== null
        ? Math.max(0, Math.round((hop.timestampMs - firstMs) / 1000))
        : null;

    return {
      ...hop,
      index: idx + 1,
      delaySeconds,
      cumulativeSeconds,
      isDelayBottleneck: delaySeconds !== null && delaySeconds >= 30,
    };
  });

  // Ensure the slowest hop above 10s is highlighted if none exceeded 30s
  if (!hops.some((h) => h.isDelayBottleneck)) {
    let maxDelay = 0;
    let maxIndex = -1;
    hops.forEach((hop, idx) => {
      if (hop.delaySeconds !== null && hop.delaySeconds > maxDelay) {
        maxDelay = hop.delaySeconds;
        maxIndex = idx;
      }
    });
    if (maxIndex >= 0 && maxDelay >= 10) {
      hops[maxIndex] = { ...hops[maxIndex], isDelayBottleneck: true };
    }
  }

  const lastValidMs =
    validMs.length >= 2 ? validMs[validMs.length - 1] : null;
  const totalTransitSeconds =
    firstMs !== null && lastValidMs !== null
      ? Math.max(0, Math.round((lastValidMs - firstMs) / 1000))
      : null;

  return { hops, totalTransitSeconds };
}

function normalizeAuthStatus(rawStatus: string | undefined): AuthResultStatus {
  const s = (rawStatus ?? "").trim().toLowerCase();
  switch (s) {
    case "pass":
    case "bestguesspass":
      return "pass";
    case "fail":
    case "hardfail":
    case "policy":
      return "fail";
    case "softfail":
      return "softfail";
    case "neutral":
      return "neutral";
    case "temperror":
      return "temperror";
    case "permerror":
      return "permerror";
    case "none":
      return "none";
    default:
      return "missing";
  }
}

function extractAuthClause(
  headers: string[],
  mechanism: AuthMechanism,
): { status: AuthResultStatus; detail: string; domain?: string; selector?: string } | null {
  const mechRegex = new RegExp(
    `\\b${mechanism}\\s*=\\s*(pass|bestguesspass|fail|hardfail|softfail|neutral|temperror|permerror|none|policy)([^;]*)`,
    "i",
  );

  for (const headerValue of headers) {
    const match = mechRegex.exec(headerValue);
    if (!match) continue;
    const status = normalizeAuthStatus(match[1]);
    const tail = match[2]?.trim() ?? "";

    const domainMatch =
      /(?:header\.d|header\.from|smtp\.mailfrom|header\.i)\s*=\s*@?([^\s;)]+)/i.exec(
        tail,
      );
    const selectorMatch = /header\.s\s*=\s*([^\s;)]+)/i.exec(tail);

    const domain = domainMatch?.[1];
    const selector = selectorMatch?.[1];
    const detailParts = [`${mechanism.toUpperCase()}=${match[1].toLowerCase()}`];
    if (tail) detailParts.push(tail.replace(/\s+/g, " "));

    return {
      status,
      detail: detailParts.join(" ").slice(0, 180),
      domain,
      selector,
    };
  }

  return null;
}

export function parseAuthSummary(entries: HeaderEntry[]): AuthSummaryItem[] {
  const authResultHeaders = entries
    .filter((e) => {
      const n = e.name.toLowerCase();
      return (
        n === "authentication-results" || n === "arc-authentication-results"
      );
    })
    .map((e) => e.value);

  const receivedSpfHeaders = entries
    .filter((e) => e.name.toLowerCase() === "received-spf")
    .map((e) => e.value);

  const arcSealHeaders = entries
    .filter((e) => e.name.toLowerCase() === "arc-seal")
    .map((e) => e.value);

  const items: AuthSummaryItem[] = [];

  // 1. SPF
  const spfClause = extractAuthClause(authResultHeaders, "spf");
  if (spfClause) {
    items.push({ mechanism: "spf", label: "SPF", ...spfClause });
  } else if (receivedSpfHeaders.length > 0) {
    const rawSpf = receivedSpfHeaders[0];
    const spfWord = /^(pass|fail|softfail|neutral|temperror|permerror|none)\b/i.exec(
      rawSpf.trim(),
    );
    items.push({
      mechanism: "spf",
      label: "SPF",
      status: normalizeAuthStatus(spfWord?.[1]),
      detail: rawSpf.slice(0, 160),
    });
  } else {
    items.push({
      mechanism: "spf",
      label: "SPF",
      status: "missing",
      detail: "No SPF evaluation found in Authentication-Results or Received-SPF.",
    });
  }

  // 2. DKIM
  const dkimClause = extractAuthClause(authResultHeaders, "dkim");
  if (dkimClause) {
    items.push({ mechanism: "dkim", label: "DKIM", ...dkimClause });
  } else {
    const hasDkimSig = entries.some(
      (e) => e.name.toLowerCase() === "dkim-signature",
    );
    items.push({
      mechanism: "dkim",
      label: "DKIM",
      status: hasDkimSig ? "none" : "missing",
      detail: hasDkimSig
        ? "DKIM-Signature header present, but no Authentication-Results verdict found."
        : "No DKIM signature or verification verdict found.",
    });
  }

  // 3. DMARC
  const dmarcClause = extractAuthClause(authResultHeaders, "dmarc");
  items.push(
    dmarcClause
      ? { mechanism: "dmarc", label: "DMARC", ...dmarcClause }
      : {
          mechanism: "dmarc",
          label: "DMARC",
          status: "missing",
          detail: "No DMARC evaluation found in Authentication-Results.",
        },
  );

  // 4. ARC
  const arcClause = extractAuthClause(authResultHeaders, "arc");
  if (arcClause) {
    items.push({ mechanism: "arc", label: "ARC", ...arcClause });
  } else if (arcSealHeaders.length > 0) {
    const cvMatch = /\bcv\s*=\s*(pass|fail|none)\b/i.exec(arcSealHeaders[0]);
    const status = normalizeAuthStatus(cvMatch?.[1] ?? "none");
    items.push({
      mechanism: "arc",
      label: "ARC",
      status,
      detail: `ARC-Seal header present (cv=${cvMatch?.[1]?.toLowerCase() ?? "present"}).`,
    });
  } else {
    items.push({
      mechanism: "arc",
      label: "ARC",
      status: "none",
      detail: "Message was not relayed through an ARC-signing forwarder (arc=none).",
    });
  }

  return items;
}

export function analyzeEmailHeaders(rawInput: string): HeaderAnalysisResult {
  const entries = parseHeaderEntries(rawInput);
  const firstOf = (headerName: string): string | null => {
    const target = headerName.toLowerCase();
    return entries.find((e) => e.name.toLowerCase() === target)?.value ?? null;
  };

  const { hops, totalTransitSeconds } = parseReceivedHops(entries);
  const authResults = parseAuthSummary(entries);

  const from = firstOf("from");
  const fromAddress = parseEmailAddress(from);
  const fromDomain = getDomain(fromAddress);

  const returnPath = firstOf("return-path");
  const returnPathAddress = parseEmailAddress(returnPath);
  const returnPathDomain = getDomain(returnPathAddress);

  const replyTo = firstOf("reply-to");
  const replyToAddress = parseEmailAddress(replyTo);
  const replyToDomain = getDomain(replyToAddress);

  let replyToMismatch = false;
  let replyToMismatchReason: string | null = null;
  if (replyToAddress && fromAddress && replyToAddress !== fromAddress) {
    if (replyToDomain && fromDomain && replyToDomain !== fromDomain) {
      replyToMismatch = true;
      replyToMismatchReason = `Reply-To domain (@${replyToDomain}) differs from From domain (@${fromDomain}), a common spoofing/BEC red flag.`;
    } else {
      replyToMismatch = true;
      replyToMismatchReason = `Reply-To address (${replyToAddress}) differs from From address (${fromAddress}).`;
    }
  }

  const returnPathMismatch = Boolean(
    returnPathDomain && fromDomain && returnPathDomain !== fromDomain,
  );

  const mailer =
    firstOf("x-mailer") ?? firstOf("user-agent") ?? firstOf("x-mimeole");

  const xOrigIpRaw =
    firstOf("x-originating-ip") ??
    firstOf("x-sender-ip") ??
    firstOf("x-client-ip");
  const parsedXOrigIp = xOrigIpRaw ? extractFirstIp(xOrigIpRaw) : null;

  const firstPublicHopIp =
    hops.find((h) => h.fromIp && !isPrivateOrReservedIp(h.fromIp))?.fromIp ??
    hops.find((h) => h.fromIp)?.fromIp ??
    null;

  const metadata: HeaderMetadata = {
    subject: firstOf("subject"),
    from,
    fromAddress,
    to: firstOf("to"),
    date: firstOf("date"),
    messageId: firstOf("message-id"),
    returnPath,
    returnPathAddress,
    replyTo,
    replyToAddress,
    replyToMismatch,
    replyToMismatchReason,
    returnPathMismatch,
    mailer,
    originatingIp: parsedXOrigIp ?? firstPublicHopIp,
    contentType: firstOf("content-type"),
  };

  return {
    hops,
    totalTransitSeconds,
    authResults,
    metadata,
    headerEntries: entries,
  };
}
