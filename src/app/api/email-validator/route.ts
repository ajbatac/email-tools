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
import {
  getTurnstileConfigStatus,
  verifyTurnstileToken,
} from "@/lib/email-validator/turnstile";
import { verifyEmailAddress } from "@/lib/email-validator/verify";

export async function GET(request: Request) {
  const clientIp = extractClientIp(request.headers);
  const rateLimit = checkIpRateLimit(`validator-config:${clientIp}`, {
    limit: 60,
  });
  const rateHeaders = buildRateLimitHeaders(rateLimit);

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: `Rate limit exceeded. Please wait ${rateLimit.retryAfterSeconds}s before trying again.`,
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

  const turnstile = getTurnstileConfigStatus();
  return NextResponse.json({ turnstile }, { headers: rateHeaders });
}

export async function POST(request: Request) {
  const clientIp = extractClientIp(request.headers);
  const rateLimit = checkIpRateLimit(clientIp);

  const rateLimitHeaders: Record<string, string> = {
    "X-RateLimit-Limit": String(rateLimit.limit),
    "X-RateLimit-Remaining": String(rateLimit.remaining),
    "X-RateLimit-Reset": String(Math.ceil(rateLimit.resetAt / 1000)),
  };

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: `Rate limit exceeded. Please wait ${rateLimit.retryAfterSeconds}s before trying again.`,
      },
      {
        status: 429,
        headers: {
          ...rateLimitHeaders,
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      },
    );
  }

  let body: { email?: unknown; turnstileToken?: unknown };
  try {
    body = (await request.json()) as {
      email?: unknown;
      turnstileToken?: unknown;
    };
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400, headers: rateLimitHeaders },
    );
  }

  const turnstileCheck = await verifyTurnstileToken(
    body.turnstileToken,
    clientIp,
  );
  if (!turnstileCheck.ok) {
    return NextResponse.json(
      { error: turnstileCheck.error ?? "Forbidden" },
      { status: 403, headers: rateLimitHeaders },
    );
  }

  if (typeof body.email !== "string" || body.email.trim().length === 0) {
    return NextResponse.json(
      { error: "Please enter an email address to verify." },
      { status: 400, headers: rateLimitHeaders },
    );
  }

  const rawEmail = body.email.trim();
  const syntaxPreview = checkEmailSyntax(rawEmail);
  const cacheKey = syntaxPreview.normalizedEmail ?? rawEmail.toLowerCase();

  const cachedResult = getCachedValidationResult(cacheKey);
  if (cachedResult) {
    return NextResponse.json(cachedResult, { headers: rateLimitHeaders });
  }

  const result = await verifyEmailAddress(rawEmail);
  setCachedValidationResult(cacheKey, result);

  return NextResponse.json(result, { headers: rateLimitHeaders });
}
