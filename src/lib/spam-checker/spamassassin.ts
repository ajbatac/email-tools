import type { SpamAssassinResult, SpamAssassinRule } from "./types";

const SPAMASSASSIN_TIMEOUT_MS = 10_000;

export async function runSpamAssassinCheck(
  rawEmail: string,
): Promise<SpamAssassinResult> {
  const endpoint = process.env.SPAMASSASSIN_URL?.trim();
  const secret = process.env.SPAMASSASSIN_SECRET?.trim();

  if (!endpoint) {
    return {
      status: "unconfigured",
      score: null,
      threshold: null,
      isSpam: null,
      rules: [],
      reason:
        "Containerized SpamAssassin (SPAMASSASSIN_URL) is not configured. Deploy docker/spamassassin/ to enable live SpamAssassin scoring.",
    };
  }

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "message/rfc822",
        ...(secret ? { Authorization: `Bearer ${secret}` } : {}),
      },
      signal: AbortSignal.timeout(SPAMASSASSIN_TIMEOUT_MS),
      body: rawEmail,
    });

    if (!response.ok) {
      return {
        status: "unavailable",
        score: null,
        threshold: null,
        isSpam: null,
        rules: [],
        reason: `SpamAssassin service returned HTTP ${response.status}.`,
      };
    }

    const data = (await response.json()) as {
      score?: number;
      threshold?: number;
      isSpam?: boolean;
      rules?: SpamAssassinRule[];
    };

    if (typeof data.score !== "number") {
      return {
        status: "unavailable",
        score: null,
        threshold: null,
        isSpam: null,
        rules: [],
        reason: "SpamAssassin service returned an invalid payload.",
      };
    }

    const threshold = typeof data.threshold === "number" ? data.threshold : 5.0;
    const isSpam =
      typeof data.isSpam === "boolean" ? data.isSpam : data.score >= threshold;
    const rules = Array.isArray(data.rules) ? data.rules : [];

    return {
      status: "scored",
      score: Math.round(data.score * 10) / 10,
      threshold,
      isSpam,
      rules,
      reason: isSpam
        ? `SpamAssassin flagged this message (${data.score} >= threshold ${threshold}).`
        : `SpamAssassin passed this message (${data.score} < threshold ${threshold}).`,
    };
  } catch (error) {
    const message = (error as Error)?.message ?? "connection failed";
    return {
      status: "unavailable",
      score: null,
      threshold: null,
      isSpam: null,
      rules: [],
      reason: `Could not reach SpamAssassin service (${message}).`,
    };
  }
}
