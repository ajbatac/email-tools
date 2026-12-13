import { NextResponse } from "next/server";

import {
  checkIpRateLimit,
  extractClientIp,
} from "@/lib/email-validator/rate-limit";
import {
  checkDomainAvailability,
  isValidDomainName,
} from "@/lib/email-generator/domain-check";
import { deriveBrandDomain } from "@/lib/email-generator/generator";

export async function POST(request: Request) {
  const clientIp = extractClientIp(request.headers);
  const rateLimit = checkIpRateLimit(`domain-check:${clientIp}`);

  const rateHeaders = {
    "X-RateLimit-Limit": String(rateLimit.limit),
    "X-RateLimit-Remaining": String(rateLimit.remaining),
    "X-RateLimit-Reset": String(Math.ceil(rateLimit.resetAt / 1000)),
  };

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: `Rate limit exceeded. Please wait ${rateLimit.retryAfterSeconds}s before checking another domain.`,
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

  let body: { domain?: unknown };
  try {
    body = (await request.json()) as { domain?: unknown };
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body." },
      { status: 400, headers: rateHeaders },
    );
  }

  if (typeof body.domain !== "string" || !body.domain.trim()) {
    return NextResponse.json(
      { error: "Please enter a brand name or domain to check." },
      { status: 400, headers: rateHeaders },
    );
  }

  const normalizedDomain = deriveBrandDomain(body.domain);
  if (!isValidDomainName(normalizedDomain)) {
    return NextResponse.json(
      { error: `'${body.domain.trim()}' is not a valid domain name.` },
      { status: 400, headers: rateHeaders },
    );
  }

  const result = await checkDomainAvailability(normalizedDomain);
  return NextResponse.json(result, { headers: rateHeaders });
}
