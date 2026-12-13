import type { ExtractedOtpCode } from "./types";

const OTP_KEYWORD_PATTERN =
  /(?:verification|verify|otp|one[-\s]?time|passcode|security\s+code|confirmation\s+code|login\s+code|sign[-\s]?in\s+code|auth(?:entication)?\s+code|2fa|two[-\s]?factor|pin|code(?:\s+is)?)\s*[:#\-]?\s*\b(\d{4,8})\b/gi;

const CODE_BEFORE_KEYWORD_PATTERN =
  /\b(\d{4,8})\b\s+(?:is\s+your\s+(?:verification|otp|one[-\s]?time|security|confirmation|login|2fa)\s+code)/gi;

const STANDALONE_DIGIT_LINE_PATTERN = /(?:^|\n)[ \t]*(\d{4,8})[ \t]*(?:\n|$)/g;
const HTML_EMPHASIS_CODE_PATTERN =
  /<(?:strong|b|code|h[1-4]|span|td)[^>]*>\s*(\d{4,8})\s*<\/(?:strong|b|code|h[1-4]|span|td)>/gi;

function isLikelyFalsePositive(code: string, surroundingText: string): boolean {
  const num = Number.parseInt(code, 10);
  // Filter common calendar years (e.g. copyright 2026) when no OTP keyword is nearby
  if (
    code.length === 4 &&
    num >= 1990 &&
    num <= 2039 &&
    /(?:©|copyright|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|\d{1,2},?\s+$)/i.test(
      surroundingText,
    )
  ) {
    return true;
  }

  return false;
}

function getContextWindow(text: string, index: number, len: number): string {
  const start = Math.max(0, index - 35);
  const end = Math.min(text.length, index + len + 35);
  return text.slice(start, end).replace(/\s+/g, " ").trim();
}

export function extractOtpCodes(
  subject: string,
  textBody: string,
  htmlBody: string,
): ExtractedOtpCode[] {
  const found = new Map<string, string>();
  const plainFromHtml = htmlBody
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ");

  const searchableText = [subject, textBody, plainFromHtml]
    .filter(Boolean)
    .join("\n");

  const addCandidate = (
    code: string,
    context: string,
    requireKeyword = false,
  ) => {
    if (!/^\d{4,8}$/.test(code)) return;
    if (found.has(code)) return;

    if (
      requireKeyword &&
      !/(?:code|otp|pin|verify|verification|passcode|login|2fa|auth)/i.test(
        searchableText,
      )
    ) {
      return;
    }

    if (isLikelyFalsePositive(code, context)) return;
    found.set(code, context);
  };

  for (const match of searchableText.matchAll(OTP_KEYWORD_PATTERN)) {
    const code = match[1];
    const idx = match.index ?? 0;
    addCandidate(code, getContextWindow(searchableText, idx, match[0].length));
  }

  for (const match of searchableText.matchAll(CODE_BEFORE_KEYWORD_PATTERN)) {
    const code = match[1];
    const idx = match.index ?? 0;
    addCandidate(code, getContextWindow(searchableText, idx, match[0].length));
  }

  for (const match of htmlBody.matchAll(HTML_EMPHASIS_CODE_PATTERN)) {
    const code = match[1];
    addCandidate(code, "Highlighted code in email body", true);
  }

  for (const match of searchableText.matchAll(STANDALONE_DIGIT_LINE_PATTERN)) {
    const code = match[1];
    const idx = match.index ?? 0;
    addCandidate(
      code,
      getContextWindow(searchableText, idx, match[0].length),
      true,
    );
  }

  return Array.from(found.entries()).map(([code, context]) => ({
    code,
    context,
  }));
}
