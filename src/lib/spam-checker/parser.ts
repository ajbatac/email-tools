import type { ParsedEmail } from "./types";

const IPV4_REGEX = /\b((?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3})\b/g;
const URL_REGEX = /https?:\/\/[^\s<>"'`)\]]+/gi;

function isPrivateOrReservedIpv4(ip: string): boolean {
  const parts = ip.split(".").map((n) => Number.parseInt(n, 10));
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
  const [a, b] = parts;
  if (a === 10 || a === 127 || a === 0) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a >= 224) return true;
  return false;
}

function splitHeaderAndBody(rawEmail: string): {
  rawHeaders: string;
  rawBody: string;
} {
  const normalized = rawEmail.replace(/\r\n/g, "\n");
  const separatorIndex = normalized.indexOf("\n\n");
  if (separatorIndex === -1) {
    return { rawHeaders: normalized, rawBody: "" };
  }
  return {
    rawHeaders: normalized.slice(0, separatorIndex),
    rawBody: normalized.slice(separatorIndex + 2),
  };
}

function parseHeaders(rawHeaders: string): Record<string, string[]> {
  const unfolded = rawHeaders.replace(/\n[ \t]+/g, " ");
  const headers: Record<string, string[]> = {};

  for (const line of unfolded.split("\n")) {
    const colonIdx = line.indexOf(":");
    if (colonIdx <= 0) continue;
    const name = line.slice(0, colonIdx).trim().toLowerCase();
    const value = line.slice(colonIdx + 1).trim();
    if (!headers[name]) headers[name] = [];
    headers[name].push(value);
  }

  return headers;
}

function decodeQuotedPrintable(input: string): string {
  const softJoined = input.replace(/=\n/g, "");
  return softJoined.replace(/=([0-9A-Fa-f]{2})/g, (_, hex: string) =>
    String.fromCharCode(Number.parseInt(hex, 16)),
  );
}

function decodeBodyContent(
  body: string,
  transferEncoding: string | undefined,
): string {
  const encoding = (transferEncoding ?? "").trim().toLowerCase();
  if (encoding === "base64") {
    try {
      const cleaned = body.replace(/\s+/g, "");
      return Buffer.from(cleaned, "base64").toString("utf8");
    } catch {
      return body;
    }
  }
  if (encoding === "quoted-printable") {
    return decodeQuotedPrintable(body);
  }
  return body;
}

function extractBoundary(contentType: string): string | null {
  const match = /boundary\s*=\s*(?:"([^"]+)"|([^;\s]+))/i.exec(contentType);
  return match ? (match[1] ?? match[2] ?? null) : null;
}

function extractEmailAddress(headerValue: string | undefined): string | null {
  if (!headerValue) return null;
  const angleMatch = /<([^<>\s]+@[^<>\s]+)>/.exec(headerValue);
  if (angleMatch?.[1]) return angleMatch[1].trim().toLowerCase();
  const bareMatch = /\b([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\b/.exec(
    headerValue,
  );
  return bareMatch?.[1]?.trim().toLowerCase() ?? null;
}

function extractSendingIp(
  headers: Record<string, string[]>,
  explicitSourceIp?: string | null,
): string | null {
  if (explicitSourceIp && !isPrivateOrReservedIpv4(explicitSourceIp.trim())) {
    return explicitSourceIp.trim();
  }

  const xOrig = headers["x-originating-ip"]?.[0];
  if (xOrig) {
    const match = xOrig.match(IPV4_REGEX);
    const publicIp = match?.find((ip) => !isPrivateOrReservedIpv4(ip));
    if (publicIp) return publicIp;
  }

  const receivedHeaders = headers["received"] ?? [];
  // Received headers are top-down (newest first). Check bottom-up to find the originating sender IP.
  for (let i = receivedHeaders.length - 1; i >= 0; i--) {
    const matches = receivedHeaders[i].match(IPV4_REGEX);
    if (!matches) continue;
    const publicIp = matches.find((ip) => !isPrivateOrReservedIpv4(ip));
    if (publicIp) return publicIp;
  }

  const spfHeaders = headers["received-spf"] ?? [];
  for (const spf of spfHeaders) {
    const clientIpMatch = /client-ip=([0-9.]+)/i.exec(spf);
    if (clientIpMatch?.[1] && !isPrivateOrReservedIpv4(clientIpMatch[1])) {
      return clientIpMatch[1];
    }
  }

  return null;
}

interface MimeWalkResult {
  plainParts: string[];
  htmlParts: string[];
  attachmentCount: number;
}

function walkMimeEntity(
  entityHeaders: Record<string, string[]>,
  entityBody: string,
  depth = 0,
): MimeWalkResult {
  const result: MimeWalkResult = {
    plainParts: [],
    htmlParts: [],
    attachmentCount: 0,
  };

  if (depth > 6) return result;

  const contentType = (
    entityHeaders["content-type"]?.[0] ?? "text/plain"
  ).toLowerCase();
  const disposition = (
    entityHeaders["content-disposition"]?.[0] ?? ""
  ).toLowerCase();
  const transferEncoding = entityHeaders["content-transfer-encoding"]?.[0];

  if (disposition.startsWith("attachment")) {
    result.attachmentCount += 1;
    return result;
  }

  if (contentType.startsWith("multipart/")) {
    const boundary = extractBoundary(
      entityHeaders["content-type"]?.[0] ?? "",
    );
    if (!boundary) return result;

    const delimiter = `--${boundary}`;
    const rawParts = entityBody.split(delimiter);
    for (const part of rawParts.slice(1)) {
      const trimmedPart = part.replace(/^\n/, "");
      if (trimmedPart.startsWith("--")) break;
      const { rawHeaders, rawBody } = splitHeaderAndBody(trimmedPart);
      const partHeaders = parseHeaders(rawHeaders);
      const child = walkMimeEntity(partHeaders, rawBody, depth + 1);
      result.plainParts.push(...child.plainParts);
      result.htmlParts.push(...child.htmlParts);
      result.attachmentCount += child.attachmentCount;
    }
    return result;
  }

  const decoded = decodeBodyContent(entityBody, transferEncoding);
  if (contentType.startsWith("text/html")) {
    result.htmlParts.push(decoded);
  } else if (contentType.startsWith("text/plain")) {
    result.plainParts.push(decoded);
  } else if (!contentType.startsWith("text/")) {
    result.attachmentCount += 1;
  }

  return result;
}

function extractLinks(textBody: string, htmlBody: string): string[] {
  const seen = new Set<string>();
  const sources = [textBody, htmlBody];

  for (const source of sources) {
    const matches = source.match(URL_REGEX) ?? [];
    for (const rawUrl of matches) {
      const cleaned = rawUrl.replace(/[.,;!?]+$/, "");
      try {
        const parsed = new URL(cleaned);
        if (parsed.protocol === "http:" || parsed.protocol === "https:") {
          seen.add(parsed.toString());
        }
      } catch {
        // Ignore malformed URLs
      }
    }
  }

  return Array.from(seen);
}

export function parseRawEmail(
  rawEmail: string,
  explicitSourceIp?: string | null,
): ParsedEmail {
  const { rawHeaders, rawBody } = splitHeaderAndBody(rawEmail);
  const headers = parseHeaders(rawHeaders);

  const subject = headers["subject"]?.[0] ?? "(No Subject)";
  const from = headers["from"]?.[0] ?? "";
  const fromAddress = extractEmailAddress(from);
  const fromDomain = fromAddress ? fromAddress.split("@")[1] ?? null : null;
  const to =
    headers["to"]?.[0] ??
    headers["x-original-to"]?.[0] ??
    headers["delivered-to"]?.[0] ??
    "";
  const messageId = headers["message-id"]?.[0] ?? null;
  const date = headers["date"]?.[0] ?? null;
  const sendingIp = extractSendingIp(headers, explicitSourceIp);

  const mime = walkMimeEntity(headers, rawBody);
  const textBody = mime.plainParts.join("\n").trim();
  const htmlBody = mime.htmlParts.join("\n").trim();
  const links = extractLinks(textBody, htmlBody);

  return {
    subject,
    from,
    fromAddress,
    fromDomain,
    to,
    messageId,
    date,
    sendingIp,
    hasHtml: htmlBody.length > 0,
    hasPlainText: textBody.length > 0,
    textBody,
    htmlBody,
    links,
    attachmentCount: mime.attachmentCount,
    rawHeaders,
    headers,
  };
}

export function extractSeedTokenFromAddress(address: string): string | null {
  const match = /\b(check-[a-z0-9]{6,24})@/i.exec(address);
  return match ? match[1].toLowerCase() : null;
}
