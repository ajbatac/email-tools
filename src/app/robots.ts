import type { MetadataRoute } from "next";

import { CANONICAL_URL } from "@/lib/site-config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/changelog", "/changelog/rss", "/rss.xml", "/sitemap.xml", "/docs", "/faq", "/requests", "/llms.txt"],
      disallow: "/api/",
    },
    sitemap: `${CANONICAL_URL}/sitemap.xml`,
  };
}
