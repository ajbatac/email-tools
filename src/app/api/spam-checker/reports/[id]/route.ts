import { NextResponse } from "next/server";

import {
  buildRateLimitHeaders,
  checkIpRateLimit,
  extractClientIp,
} from "@/lib/email-validator/rate-limit";
import { analyzeRawEmailIntoReport } from "@/lib/spam-checker/scorecard";
import { getReport, saveReport } from "@/lib/spam-checker/store";

const MAX_RAW_EMAIL_BYTES = 512 * 1024; // 512 KB

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const clientIp = extractClientIp(request.headers);
  const rateLimit = checkIpRateLimit(`spam-report-read:${clientIp}`, {
    limit: 60,
  });
  const rateHeaders = buildRateLimitHeaders(rateLimit);

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: `Rate limit exceeded. Please wait ${rateLimit.retryAfterSeconds}s before polling again.`,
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

  const { id } = await context.params;
  const report = await getReport(id);

  if (!report) {
    return NextResponse.json(
      { error: "Deliverability report not found or expired (7-day retention)." },
      { status: 404, headers: rateHeaders },
    );
  }

  return NextResponse.json(report, { headers: rateHeaders });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const clientIp = extractClientIp(request.headers);
  const rateLimit = checkIpRateLimit(`spam-direct:${clientIp}`);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: `Rate limit exceeded. Please wait ${rateLimit.retryAfterSeconds}s before trying again.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
      },
    );
  }

  const { id } = await context.params;
  const existing = await getReport(id);
  if (!existing) {
    return NextResponse.json(
      { error: "Seed session not found or expired." },
      { status: 404 },
    );
  }

  let body: { rawEmail?: unknown };
  try {
    body = (await request.json()) as { rawEmail?: unknown };
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 },
    );
  }

  if (
    typeof body.rawEmail !== "string" ||
    body.rawEmail.trim().length === 0 ||
    body.rawEmail.length > MAX_RAW_EMAIL_BYTES
  ) {
    return NextResponse.json(
      { error: "Provide a valid raw RFC 5322 email message (max 512 KB)." },
      { status: 400 },
    );
  }

  const completed = await analyzeRawEmailIntoReport(existing, body.rawEmail);
  await saveReport(completed);

  return NextResponse.json(completed);
}
