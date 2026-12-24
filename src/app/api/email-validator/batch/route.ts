import { NextResponse } from "next/server";

import {
  getCachedValidationResult,
  setCachedValidationResult,
} from "@/lib/email-validator/cache";
import {
  buildRateLimitHeaders,
  checkIpRateLimit,
  extractClientIp,
} from "@/lib/email-validator/rate-limit";
import { checkEmailSyntax } from "@/lib/email-validator/syntax";
import { verifyTurnstileToken } from "@/lib/email-validator/turnstile";
import type { EmailValidationResult } from "@/lib/email-validator/types";
import { verifyEmailAddress } from "@/lib/email-validator/verify";

import { prepareBatch } from "@/lib/email-validator/batch";

const BATCH_CONCURRENCY = 5;

async function verifySingleWithCache(
  rawEmail: string,
): Promise<EmailValidationResult> {
  const trimmed = rawEmail.trim();
  const syntaxPreview = checkEmailSyntax(trimmed);
  const cacheKey = syntaxPreview.normalizedEmail ?? trimmed.toLowerCase();

  const cached = getCachedValidationResult(cacheKey);
  if (cached) return cached;

  const result = await verifyEmailAddress(trimmed);
  setCachedValidationResult(cacheKey, result);
  return result;
}

export async function POST(request: Request) {
  const clientIp = extractClientIp(request.headers);
  const rateLimit = checkIpRateLimit(`batch-verify:${clientIp}`);

  const rateHeaders = buildRateLimitHeaders(rateLimit);

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: `Rate limit exceeded. Please wait ${rateLimit.retryAfterSeconds}s before running another batch.`,
      },
      {
        status: 429,
        headers: {
          ...rateHeaders,
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      },
    );
  }

  let body: { emails?: unknown; turnstileToken?: unknown };
  try {
    body = (await request.json()) as {
      emails?: unknown;
      turnstileToken?: unknown;
    };
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400, headers: rateHeaders },
    );
  }

  if (!Array.isArray(body?.emails) || body.emails.length === 0) {
    return NextResponse.json(
      { error: "Provide a non-empty list of email addresses to verify." },
      { status: 400, headers: rateHeaders },
    );
  }

  const { emails: uniqueEmails, limitError } = prepareBatch(body.emails);
  if (limitError) {
    return NextResponse.json(
      { error: limitError },
      { status: 400, headers: rateHeaders },
    );
  }

  if (uniqueEmails.length === 0) {
    return NextResponse.json(
      { error: "No valid email strings were provided." },
      { status: 400, headers: rateHeaders },
    );
  }

  const turnstileCheck = await verifyTurnstileToken(
    body.turnstileToken,
    clientIp,
  );
  if (!turnstileCheck.ok) {
    return NextResponse.json(
      { error: turnstileCheck.error ?? "Forbidden" },
      { status: 403, headers: rateHeaders },
    );
  }

  const results: EmailValidationResult[] = new Array(uniqueEmails.length);
  let cursor = 0;

  async function worker() {
    while (cursor < uniqueEmails.length) {
      const idx = cursor++;
      results[idx] = await verifySingleWithCache(uniqueEmails[idx]);
    }
  }

  const workerCount = Math.min(BATCH_CONCURRENCY, uniqueEmails.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));

  const summary = {
    total: results.length,
    valid: results.filter((r) => r.status === "valid").length,
    risky: results.filter((r) => r.status === "risky").length,
    unknown: results.filter((r) => r.status === "unknown").length,
    invalid: results.filter((r) => r.status === "invalid").length,
  };

  return NextResponse.json({ results, summary }, { headers: rateHeaders });
}
