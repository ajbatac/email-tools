import { NextResponse } from "next/server";

import {
  buildRateLimitHeaders,
  checkIpRateLimit,
  extractClientIp,
} from "@/lib/email-validator/rate-limit";
import { buildSanitizedMessageFromRaw } from "@/lib/temp-mail/ingest";
import {
  appendMessageToTempInbox,
  deleteTempInbox,
  getTempInbox,
} from "@/lib/temp-mail/store";

const MAX_TEST_EMAIL_BYTES = 256 * 1024;

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const clientIp = extractClientIp(request.headers);
  const rateLimit = checkIpRateLimit(`temp-mail-read:${clientIp}`, {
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
  const inbox = await getTempInbox(id);

  if (!inbox) {
    return NextResponse.json(
      { error: "Temporary inbox expired or purged." },
      { status: 404, headers: rateHeaders },
    );
  }

  return NextResponse.json(inbox, { headers: rateHeaders });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const clientIp = extractClientIp(request.headers);
  const rateLimit = checkIpRateLimit(`temp-mail-delete:${clientIp}`, {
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

  const { id } = await context.params;
  await deleteTempInbox(id);
  return NextResponse.json({ ok: true, purged: true }, { headers: rateHeaders });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const clientIp = extractClientIp(request.headers);
  const rateLimit = checkIpRateLimit(`temp-mail-test:${clientIp}`);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: `Rate limit exceeded. Please wait ${rateLimit.retryAfterSeconds}s.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
      },
    );
  }

  const { id } = await context.params;
  const inbox = await getTempInbox(id);
  if (!inbox) {
    return NextResponse.json(
      { error: "Temporary inbox expired or purged." },
      { status: 404 },
    );
  }

  let body: {
    rawEmail?: unknown;
    from?: unknown;
    subject?: unknown;
    html?: unknown;
    text?: unknown;
  };

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  let rawEmail = "";
  if (typeof body.rawEmail === "string" && body.rawEmail.trim()) {
    rawEmail = body.rawEmail;
  } else {
    const from =
      typeof body.from === "string" && body.from.trim()
        ? body.from.trim()
        : "Security Team <security@example.com>";
    const subject =
      typeof body.subject === "string" && body.subject.trim()
        ? body.subject.trim()
        : "Your verification code is 482910";
    const text =
      typeof body.text === "string" && body.text.trim()
        ? body.text
        : "Use verification code 482910 to sign in. This code expires in 10 minutes.";
    const html =
      typeof body.html === "string" && body.html.trim()
        ? body.html
        : `<div style="font-family:sans-serif;padding:16px"><h2>Verify your sign-in</h2><p>Your one-time verification code is:</p><p style="font-size:24px;font-weight:bold;letter-spacing:3px"><strong>482910</strong></p><img src="https://tracker.example.com/pixel?id=123" width="1" height="1" alt="" /><script>alert("xss")</script><p>If you didn't request this, ignore this message.</p></div>`;

    rawEmail = [
      `From: ${from}`,
      `To: ${inbox.address}`,
      `Subject: ${subject}`,
      'Content-Type: multipart/alternative; boundary="tm-sample"',
      "",
      "--tm-sample",
      "Content-Type: text/plain; charset=utf-8",
      "",
      text,
      "--tm-sample",
      "Content-Type: text/html; charset=utf-8",
      "",
      html,
      "--tm-sample--",
    ].join("\r\n");
  }

  if (rawEmail.length > MAX_TEST_EMAIL_BYTES) {
    return NextResponse.json(
      { error: "Message exceeds 256 KB limit." },
      { status: 400 },
    );
  }

  const message = buildSanitizedMessageFromRaw(rawEmail, inbox.address);
  const updated = await appendMessageToTempInbox(inbox, message);

  return NextResponse.json(updated);
}
