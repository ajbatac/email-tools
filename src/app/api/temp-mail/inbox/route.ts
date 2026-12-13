import { NextResponse } from "next/server";

import {
  buildRateLimitHeaders,
  checkIpRateLimit,
  extractClientIp,
} from "@/lib/email-validator/rate-limit";
import {
  createTempInboxRecord,
  saveTempInbox,
  TEMP_MAIL_TTL_SECONDS,
} from "@/lib/temp-mail/store";

export async function POST(request: Request) {
  const clientIp = extractClientIp(request.headers);
  const rateLimit = checkIpRateLimit(`temp-mail-create:${clientIp}`);
  const rateHeaders = buildRateLimitHeaders(rateLimit);

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: `Rate limit exceeded. Please wait ${rateLimit.retryAfterSeconds}s before allocating another inbox.`,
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

  const inbox = createTempInboxRecord();
  await saveTempInbox(inbox);

  return NextResponse.json(
    {
      id: inbox.id,
      address: inbox.address,
      localPart: inbox.localPart,
      domain: inbox.domain,
      createdAt: inbox.createdAt,
      expiresAt: inbox.expiresAt,
      ttlSeconds: TEMP_MAIL_TTL_SECONDS,
    },
    { headers: rateHeaders },
  );
}
