import { buildLlmsTxt } from "@/lib/llms-txt";
import { CANONICAL_URL, PARENT_SITE_URL } from "@/lib/site-config";

export function GET() {
  return new Response(buildLlmsTxt(CANONICAL_URL, PARENT_SITE_URL), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
