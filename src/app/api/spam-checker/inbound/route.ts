import { NextResponse } from "next/server";

import {
  buildRateLimitHeaders,
  checkIpRateLimit,
  extractClientIp,
} from "@/lib/email-validator/rate-limit";
import {
  extractSeedTokenFromAddress,
  parseRawEmail,
} from "@/lib/spam-checker/parser";
import { analyzeRawEmailIntoReport } from "@/lib/spam-checker/scorecard";
import { getReport, saveReport } from "@/lib/spam-checker/store";

const MAX_RAW_EMAIL_BYTES = 1024 * 1024; // 1 MB

function verifyWebhookAuth(request: Request): boolean {
  const configuredSecret = process.env.SPAM_CHECKER_WEBHOOK_SECRET?.trim();
  if (!configuredSecret) {
    return true;
  }

  const authHeader = request.headers.get("authorization") ?? "";
  const bearerToken = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : "";
  const headerSecret = request.headers.get("x-webhook-secret")?.trim() ?? "";

  return bearerToken === configuredSecret || headerSecret === configuredSecret;
}

export async function POST(request: Request) {
  const clientIp = extractClientIp(request.headers);
  const rateLimit = checkIpRateLimit(`spam-inbound:${clientIp}`, {
    limit: 30,
  });
  const rateHeaders = buildRateLimitHeaders(rateLimit);

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: `Rate limit exceeded. Please wait ${rateLimit.retryAfterSeconds}s.`,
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

  if (!verifyWebhookAuth(request)) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: rateHeaders },
    );
  }

  const url = new URL(request.url);
  const queryId = url.searchParams.get("id")?.trim().toLowerCase() || null;
  const contentType = (request.headers.get("content-type") ?? "").toLowerCase();

  let rawEmail = "";
  let toAddress = "";
  let explicitReportId: string | null = queryId;
  let sourceIp: string | null = null;

  if (contentType.includes("application/json")) {
    try {
      const json = (await request.json()) as {
        rawEmail?: unknown;
        raw?: unknown;
        to?: unknown;
        reportId?: unknown;
        sourceIp?: unknown;
      };
      rawEmail =
        typeof json.rawEmail === "string"
          ? json.rawEmail
          : typeof json.raw === "string"
            ? json.raw
            : "";
      toAddress = typeof json.to === "string" ? json.to : "";
      if (typeof json.reportId === "string" && json.reportId.trim()) {
        explicitReportId = json.reportId.trim().toLowerCase();
      }
      if (typeof json.sourceIp === "string" && json.sourceIp.trim()) {
        sourceIp = json.sourceIp.trim();
      }
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON body." },
        { status: 400 },
      );
    }
  } else {
    rawEmail = await request.text();
  }

  if (!rawEmail.trim() || rawEmail.length > MAX_RAW_EMAIL_BYTES) {
    return NextResponse.json(
      { error: "Missing or oversized raw RFC 5322 email message (max 1 MB)." },
      { status: 400 },
    );
  }

  const parsedPreview = parseRawEmail(rawEmail, sourceIp);
  const targetId =
    explicitReportId ||
    extractSeedTokenFromAddress(toAddress) ||
    extractSeedTokenFromAddress(parsedPreview.to);

  if (!targetId) {
    return NextResponse.json(
      {
        error:
          "Could not match a check-<id> seed recipient from query param, JSON payload, or To headers.",
      },
      { status: 400 },
    );
  }

  const existing = await getReport(targetId);
  if (!existing) {
    return NextResponse.json(
      { error: `Seed session '${targetId}' was not found or has expired.` },
      { status: 404 },
    );
  }

  const completed = await analyzeRawEmailIntoReport(
    existing,
    rawEmail,
    sourceIp,
  );
  await saveReport(completed);

  return NextResponse.json({
    ok: true,
    id: completed.id,
    status: completed.status,
    score: completed.score,
    reportPath: `/spam-checker/report/${completed.id}`,
  });
}
