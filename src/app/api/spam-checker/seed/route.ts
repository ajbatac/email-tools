import { NextResponse } from "next/server";

import {
  checkIpRateLimit,
  extractClientIp,
} from "@/lib/email-validator/rate-limit";
import { createPendingReport, saveReport } from "@/lib/spam-checker/store";

export async function POST(request: Request) {
  const clientIp = extractClientIp(request.headers);
  const rateLimit = checkIpRateLimit(`spam-seed:${clientIp}`);

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: `Rate limit exceeded. Please wait ${rateLimit.retryAfterSeconds}s before creating another seed address.`,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      },
    );
  }

  const report = createPendingReport();
  await saveReport(report);

  return NextResponse.json({
    id: report.id,
    seedEmail: report.seedEmail,
    reportPath: `/spam-checker/report/${report.id}`,
    expiresAt: report.expiresAt,
  });
}
