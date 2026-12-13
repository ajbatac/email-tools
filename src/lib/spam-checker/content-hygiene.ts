import type {
  BrokenLinkInfo,
  ContentHygieneResult,
  ParsedEmail,
} from "./types";

const MAX_LINKS_TO_CHECK = 12;
const LINK_CHECK_TIMEOUT_MS = 4000;

const SPAM_TRIGGER_PHRASES = [
  "act now",
  "limited time offer",
  "urgent response",
  "100% free",
  "click here immediately",
  "claim your prize",
  "congratulations you won",
  "guaranteed winner",
  "no obligation",
  "risk-free",
  "wire transfer",
  "double your income",
  "make money fast",
  "buy direct",
  "dear friend",
  "verify your account immediately",
  "suspended account",
] as const;

function stripHtmlTags(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isAllCapsSubject(subject: string): boolean {
  const letters = subject.replace(/[^a-zA-Z]/g, "");
  if (letters.length < 5) return false;
  const upperCount = (letters.match(/[A-Z]/g) ?? []).length;
  return upperCount / letters.length >= 0.85;
}

function isSafePublicHttpUrl(rawUrl: string): boolean {
  try {
    const url = new URL(rawUrl);
    if (url.protocol !== "http:" && url.protocol !== "https:") return false;
    const host = url.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "0.0.0.0" ||
      host === "::1" ||
      host.endsWith(".local") ||
      host.endsWith(".internal") ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
      /^169\.254\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

async function checkSingleUrl(url: string): Promise<BrokenLinkInfo | null> {
  if (!isSafePublicHttpUrl(url)) {
    return {
      url,
      statusCode: null,
      reason: "URL targets a non-public or local host.",
    };
  }

  try {
    let response = await fetch(url, {
      method: "HEAD",
      redirect: "follow",
      signal: AbortSignal.timeout(LINK_CHECK_TIMEOUT_MS),
    });

    if (response.status === 405 || response.status === 403) {
      response = await fetch(url, {
        method: "GET",
        redirect: "follow",
        signal: AbortSignal.timeout(LINK_CHECK_TIMEOUT_MS),
      });
    }

    if (response.status >= 400) {
      return {
        url,
        statusCode: response.status,
        reason: `Returned HTTP ${response.status}`,
      };
    }

    return null;
  } catch (error) {
    const message = (error as Error)?.message ?? "Request failed";
    return {
      url,
      statusCode: null,
      reason: message.includes("abort") ? "Timed out" : message,
    };
  }
}

export async function runContentHygieneCheck(
  parsed: ParsedEmail,
): Promise<ContentHygieneResult> {
  const allCapsSubject = isAllCapsSubject(parsed.subject);
  const excessivePunctuation = /[!?]{3,}/.test(parsed.subject);
  const missingPlainTextFallback = parsed.hasHtml && !parsed.hasPlainText;

  const combinedText = [
    parsed.subject,
    parsed.textBody,
    parsed.htmlBody ? stripHtmlTags(parsed.htmlBody) : "",
  ]
    .join(" ")
    .toLowerCase();

  const spamTriggerMatches = SPAM_TRIGGER_PHRASES.filter((phrase) =>
    combinedText.includes(phrase),
  );

  const linksToCheck = parsed.links.slice(0, MAX_LINKS_TO_CHECK);
  const linkResults = await Promise.all(
    linksToCheck.map((url) => checkSingleUrl(url)),
  );
  const brokenLinks = linkResults.filter(
    (item): item is BrokenLinkInfo => item !== null,
  );

  const issues: string[] = [];
  if (allCapsSubject) {
    issues.push("Subject line is mostly ALL CAPS, which triggers spam filters.");
  }
  if (excessivePunctuation) {
    issues.push("Subject contains excessive punctuation (e.g., '!!!' or '???').");
  }
  if (missingPlainTextFallback) {
    issues.push(
      "HTML email is missing a plain-text (text/plain) MIME fallback part.",
    );
  }
  if (spamTriggerMatches.length > 0) {
    issues.push(
      `Detected ${spamTriggerMatches.length} common spam-trigger phrase(s): ${spamTriggerMatches.slice(0, 4).join(", ")}.`,
    );
  }
  if (brokenLinks.length > 0) {
    issues.push(
      `Found ${brokenLinks.length} broken or unreachable URL(s) in message body.`,
    );
  }

  return {
    allCapsSubject,
    excessivePunctuation,
    missingPlainTextFallback,
    spamTriggerMatches,
    checkedLinksCount: linksToCheck.length,
    brokenLinks,
    issues,
  };
}
