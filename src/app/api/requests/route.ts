import {
  buildRateLimitHeaders,
  checkIpRateLimit,
  extractClientIp,
} from "@/lib/email-validator/rate-limit";
import {
  validateAction,
  validKey,
  type BoardAction,
} from "@/lib/requests/board";
import { getDatabase } from "@/lib/requests/database";
import { applyAction, listRequests } from "@/lib/requests/store";

async function handle(request: Request) {
  const write = request.method === "POST";
  const ip = extractClientIp(request.headers);
  const rate = checkIpRateLimit(`requests:${request.method}:${ip}`, {
    limit: write ? 45 : 120,
  });
  const headers = new Headers(buildRateLimitHeaders(rate));
  headers.set("Cache-Control", "private, no-store");
  function error(message: string, status: number) {
    return Response.json({ error: message }, { status, headers });
  }
  if (!rate.allowed) {
    headers.set("Retry-After", String(rate.retryAfterSeconds));
    return error("Too many requests. Please wait a minute and try again.", 429);
  }
  const key = request.headers.get("X-Board-Key");
  if ((write || key !== null) && !validKey(key))
    return error("Enable browser storage to participate.", 400);
  const viewer = key
    ? Buffer.from(
        await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key)),
      ).toString("hex")
    : "";
  try {
    let action: BoardAction | undefined;
    if (write) {
      if (
        request.headers.get("content-type")?.split(";")[0] !==
        "application/json"
      )
        return error("Expected JSON.", 415);
      if (Number(request.headers.get("content-length")) > 4096)
        return error("Request is too large.", 413);
      const text = await request.text();
      if (text.length > 4096) return error("Request is too large.", 413);
      let input: unknown;
      try {
        input = JSON.parse(text);
      } catch {
        return error("Invalid JSON.", 400);
      }
      const parsed = validateAction(input);
      if (typeof parsed === "string") return error(parsed, 400);
      action = parsed;
      if (
        action.action === "suggest" &&
        !checkIpRateLimit(`suggest:${ip}`, { limit: 4 }).allowed
      )
        return error(
          "Please wait a minute before suggesting another request.",
          429,
        );
    }
    const query = await getDatabase();
    if (action) {
      const conflict = await applyAction(query, viewer, action);
      if (conflict) return error(conflict, 409);
    }
    const items = await listRequests(query, viewer);
    if (
      action?.action === "vote" &&
      !items.some((item) => item.id === action.id && item.published)
    )
      return error("This request is not open for votes.", 404);
    return Response.json({ items }, { headers });
  } catch {
    return error("The board is temporarily unavailable. Please retry.", 503);
  }
}

export function GET(request: Request) {
  return handle(request);
}
export function POST(request: Request) {
  return handle(request);
}
