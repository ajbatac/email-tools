import { buildChangelogRssXml } from "@/lib/changelog";
import { CANONICAL_URL } from "@/lib/site-config";

export function GET() {
  const xml = buildChangelogRssXml(CANONICAL_URL, "/changelog/rss");

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
