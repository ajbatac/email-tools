import { randomBytes } from "node:crypto";

import { extractOtpCodes } from "./otp";
import { classifyAttachment, sanitizeEmailHtml } from "./sanitizer";
import type { TempAttachmentInfo, TempEmailMessage } from "./types";

function splitHeaderAndBody(rawEmail: string): {
  rawHeaders: string;
  rawBody: string;
} {
  const normalized = rawEmail.replace(/\r\n/g, "\n");
  const idx = normalized.indexOf("\n\n");
  if (idx === -1) return { rawHeaders: normalized, rawBody: "" };
  return {
    rawHeaders: normalized.slice(0, idx),
    rawBody: normalized.slice(idx + 2),
  };
}

function parseHeaders(rawHeaders: string): Record<string, string[]> {
  const unfolded = rawHeaders.replace(/\n[ \t]+/g, " ");
  const headers: Record<string, string[]> = {};
  for (const line of unfolded.split("\n")) {
    const colon = line.indexOf(":");
    if (colon <= 0) continue;
    const key = line.slice(0, colon).trim().toLowerCase();
    const val = line.slice(colon + 1).trim();
    if (!headers[key]) headers[key] = [];
    headers[key].push(val);
  }
  return headers;
}

function decodeQuotedPrintable(input: string): string {
  return input
    .replace(/=\n/g, "")
    .replace(/=([0-9A-Fa-f]{2})/g, (_, hex: string) =>
      String.fromCharCode(Number.parseInt(hex, 16)),
    );
}

function decodeContent(body: string, encoding: string | undefined): string {
  const enc = (encoding ?? "").trim().toLowerCase();
  if (enc === "base64") {
    try {
      return Buffer.from(body.replace(/\s+/g, ""), "base64").toString("utf8");
    } catch {
      return body;
    }
  }
  if (enc === "quoted-printable") {
    return decodeQuotedPrintable(body);
  }
  return body;
}

function extractFilename(
  disposition: string,
  contentType: string,
): string | null {
  const dispMatch = /filename\*?=(?:UTF-8''|"([^"]+)"|([^;\s]+))/i.exec(
    disposition,
  );
  if (dispMatch?.[1] || dispMatch?.[2]) {
    return (dispMatch[1] ?? dispMatch[2]).trim();
  }
  const typeMatch = /name\*?=(?:UTF-8''|"([^"]+)"|([^;\s]+))/i.exec(
    contentType,
  );
  return (typeMatch?.[1] ?? typeMatch?.[2])?.trim() ?? null;
}

function walkParts(
  headers: Record<string, string[]>,
  body: string,
  depth = 0,
): {
  plainParts: string[];
  htmlParts: string[];
  attachments: TempAttachmentInfo[];
} {
  const out = {
    plainParts: [] as string[],
    htmlParts: [] as string[],
    attachments: [] as TempAttachmentInfo[],
  };
  if (depth > 6) return out;

  const contentTypeRaw = headers["content-type"]?.[0] ?? "text/plain";
  const contentType = contentTypeRaw.toLowerCase();
  const disposition = headers["content-disposition"]?.[0] ?? "";
  const encoding = headers["content-transfer-encoding"]?.[0];

  const filename = extractFilename(disposition, contentTypeRaw);
  const isAttachment =
    disposition.toLowerCase().startsWith("attachment") || Boolean(filename);

  if (isAttachment && !contentType.startsWith("multipart/")) {
    out.attachments.push(
      classifyAttachment(
        filename ?? "attachment",
        contentTypeRaw,
        Buffer.byteLength(body, "utf8"),
      ),
    );
    return out;
  }

  if (contentType.startsWith("multipart/")) {
    const boundaryMatch = /boundary\s*=\s*(?:"([^"]+)"|([^;\s]+))/i.exec(
      contentTypeRaw,
    );
    const boundary = boundaryMatch?.[1] ?? boundaryMatch?.[2];
    if (!boundary) return out;

    const parts = body.split(`--${boundary}`).slice(1);
    for (const part of parts) {
      const trimmed = part.replace(/^\n/, "");
      if (trimmed.startsWith("--")) break;
      const { rawHeaders, rawBody } = splitHeaderAndBody(trimmed);
      const child = walkParts(parseHeaders(rawHeaders), rawBody, depth + 1);
      out.plainParts.push(...child.plainParts);
      out.htmlParts.push(...child.htmlParts);
      out.attachments.push(...child.attachments);
    }
    return out;
  }

  const decoded = decodeContent(body, encoding);
  if (contentType.startsWith("text/html")) {
    out.htmlParts.push(decoded);
  } else if (contentType.startsWith("text/plain")) {
    out.plainParts.push(decoded);
  }

  return out;
}

function htmlToPlainText(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(?:p|div|li|tr|h[1-6])>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function buildSanitizedMessageFromRaw(
  rawEmail: string,
  fallbackTo = "",
): TempEmailMessage {
  const { rawHeaders, rawBody } = splitHeaderAndBody(rawEmail);
  const headers = parseHeaders(rawHeaders);

  const from = headers["from"]?.[0] ?? "unknown@sender";
  const to =
    headers["to"]?.[0] ??
    headers["x-original-to"]?.[0] ??
    headers["delivered-to"]?.[0] ??
    fallbackTo;
  const subject = headers["subject"]?.[0] ?? "(No Subject)";

  const walked = walkParts(headers, rawBody);
  const rawHtml = walked.htmlParts.join("\n").trim();
  const rawText = walked.plainParts.join("\n").trim();

  const { safeHtml, stats } = rawHtml
    ? sanitizeEmailHtml(rawHtml)
    : {
        safeHtml: "",
        stats: {
          strippedScripts: 0,
          strippedTrackers: 0,
          blockedExternalImages: 0,
          strippedDangerousAttrs: 0,
        },
      };

  const textBody = rawText || (safeHtml ? htmlToPlainText(safeHtml) : "");
  const otpCodes = extractOtpCodes(subject, textBody, rawHtml);
  const blockedAttachments = walked.attachments.filter((a) => a.blocked).length;

  return {
    id: `msg-${randomBytes(5).toString("hex")}`,
    from,
    to,
    subject,
    receivedAt: new Date().toISOString(),
    textBody,
    safeHtml,
    otpCodes,
    attachments: walked.attachments,
    sanitization: {
      ...stats,
      blockedAttachments,
    },
  };
}

export function extractLocalPartFromAddress(address: string): string | null {
  const angleMatch = /<([^<>\s]+@[^<>\s]+)>/.exec(address);
  const target = angleMatch?.[1] ?? address;
  const match = /\b([a-z0-9._+-]+)@[a-z0-9.-]+\.[a-z]{2,}\b/i.exec(target);
  return match?.[1]?.toLowerCase() ?? null;
}
