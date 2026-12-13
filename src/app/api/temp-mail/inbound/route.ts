import { NextResponse } from "next/server";

import {
  buildRateLimitHeaders,
  checkIpRateLimit,
  extractClientIp,
} from "@/lib/email-validator/rate-limit";
import {
  buildSanitizedMessageFromRaw,
  extractLocalPartFromAddress,
} from "@/lib/temp-mail/ingest";
import {
  appendMessageToTempInbox,
  findTempInboxByLocalPart,
} from "@/lib/temp-mail/store";

const MAX_INBOUND_BYTES = 1024 * 1024; // 1 MB

function verifyWebhookAuth(request: Request): boolean {
  const configuredSecret =
    process.env.TEMP_MAIL_WEBHOOK_SECRET?.trim() ||
    process.env.SPAM_CHECKER_WEBHOOK_SECRET?.trim();

  if (!configuredSecret) {
    return true;
  }

  const authHeader = request.headers.get("authorization") ?? "";
  const bearer = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : "";
  const headerSecret = request.headers.get("x-webhook-secret")?.trim() ?? "";

  return bearer === configuredSecret || headerSecret === configuredSecret;
}

export async function POST(request: Request) {
  const clientIp = extractClientIp(request.headers);
  const rateLimit = checkIpRateLimit(`temp-mail-inbound:${clientIp}`, {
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

  const contentType = (request.headers.get("content-type") ?? "").toLowerCase();
  let rawEmail = "";
  let explicitTo = "";

  if (contentType.includes("application/json")) {
    try {
      const json = (await request.json()) as {
        to?: unknown;
        rawEmail?: unknown;
        raw?: unknown;
      };
      explicitTo = typeof json.to === "string" ? json.to : "";
      rawEmail =
        typeof json.rawEmail === "string"
          ? json.rawEmail
          : typeof json.raw === "string"
            ? json.raw
            : "";
    } catch {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }
  } else {
    rawEmail = await request.text();
  }

  if (!rawEmail.trim() || rawEmail.length > MAX_INBOUND_BYTES) {
    return NextResponse.json(
      { error: "Missing or oversized RFC 5322 email payload." },
      { status: 400 },
    );
  }

  const sanitized = buildSanitizedMessageFromRaw(rawEmail, explicitTo);
  const localPart =
    extractLocalPartFromAddress(explicitTo) ||
    extractLocalPartFromAddress(sanitized.to);

  if (!localPart) {
    return NextResponse.json(
      { error: "Could not determine recipient alias from email headers." },
      { status: 400 },
    );
  }

  const inbox = await findTempInboxByLocalPart(localPart);
  if (!inbox) {
    return NextResponse.json(
      { error: `Temporary inbox for '${localPart}' not found or expired.` },
      { status: 404 },
    );
  }

  const updated = await appendMessageToTempInbox(inbox, sanitized);

  return NextResponse.json({
    ok: true,
    inboxId: updated.id,
    messageId: sanitized.id,
    otpCount: sanitized.otpCodes.length,
  });
}
