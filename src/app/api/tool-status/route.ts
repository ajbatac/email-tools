import {
  buildRateLimitHeaders,
  checkIpRateLimit,
  extractClientIp,
} from "@/lib/email-validator/rate-limit";
import { getTurnstileConfigStatus } from "@/lib/email-validator/turnstile";
import { configuredStatus } from "@/lib/tool-status";

export function GET(request: Request) {
  const limit = checkIpRateLimit(
    `tool-status:${extractClientIp(request.headers)}`,
    { limit: 60 },
  );
  const headers = new Headers(buildRateLimitHeaders(limit));
  headers.set("Cache-Control", "no-store");
  if (!limit.allowed) {
    headers.set("Retry-After", String(limit.retryAfterSeconds));
    return Response.json(
      { error: "Try again shortly." },
      { status: 429, headers },
    );
  }
  const status = configuredStatus({
    validatorReady: getTurnstileConfigStatus().ready,
    mailboxLimited:
      globalThis.navigator?.userAgent === "Cloudflare-Workers" &&
      !process.env.SMTP_PROBE_URL?.trim(),
    scoringEnabled: Boolean(process.env.SPAMASSASSIN_URL?.trim()),
    outages: process.env.TOOL_OUTAGES,
    limited: process.env.TOOL_LIMITATIONS,
  });
  return Response.json({ status }, { headers });
}
