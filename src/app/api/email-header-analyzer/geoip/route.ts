import { NextResponse } from "next/server";

import { lookupBatchGeoIp } from "@/lib/email-header-analyzer/geoip";
import {
  checkIpRateLimit,
  extractClientIp,
} from "@/lib/email-validator/rate-limit";

export async function POST(request: Request) {
  const clientIp = extractClientIp(request.headers);
  const rateLimit = checkIpRateLimit(`header-geoip:${clientIp}`);

  const rateHeaders = {
    "X-RateLimit-Limit": String(rateLimit.limit),
    "X-RateLimit-Remaining": String(rateLimit.remaining),
    "X-RateLimit-Reset": String(Math.ceil(rateLimit.resetAt / 1000)),
  };

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: `Rate limit exceeded. Please wait ${rateLimit.retryAfterSeconds}s before running another GeoIP batch.`,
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

  let body: { ips?: unknown };
  try {
    body = (await request.json()) as { ips?: unknown };
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body." },
      { status: 400, headers: rateHeaders },
    );
  }

  if (!Array.isArray(body.ips)) {
    return NextResponse.json(
      { error: "Expected an `ips` string array." },
      { status: 400, headers: rateHeaders },
    );
  }

  const ips = body.ips.filter(
    (item): item is string => typeof item === "string" && item.trim().length > 0,
  );

  if (ips.length === 0) {
    return NextResponse.json(
      { results: {} },
      { status: 200, headers: rateHeaders },
    );
  }

  const results = await lookupBatchGeoIp(ips);
  return NextResponse.json({ results }, { status: 200, headers: rateHeaders });
}
