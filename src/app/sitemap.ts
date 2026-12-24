import type { MetadataRoute } from "next";

import { LATEST_CHANGELOG_RELEASE } from "@/lib/changelog";
import { CANONICAL_URL } from "@/lib/site-config";

export default function sitemap(): MetadataRoute.Sitemap {
  const releaseUpdatedAt = LATEST_CHANGELOG_RELEASE.isoDate;

  return [
    {
      url: `${CANONICAL_URL}/`,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${CANONICAL_URL}/email-validator`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${CANONICAL_URL}/spam-checker`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${CANONICAL_URL}/email-generator`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${CANONICAL_URL}/temp-mail`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${CANONICAL_URL}/email-permutator`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${CANONICAL_URL}/mailto-generator`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${CANONICAL_URL}/email-extractor`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${CANONICAL_URL}/email-header-analyzer`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${CANONICAL_URL}/docs`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${CANONICAL_URL}/requests`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${CANONICAL_URL}/faq`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${CANONICAL_URL}/changelog`,
      lastModified: releaseUpdatedAt,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${CANONICAL_URL}/changelog/rss`,
      lastModified: releaseUpdatedAt,
      changeFrequency: "weekly",
      priority: 0.5,
    },
    {
      url: `${CANONICAL_URL}/rss.xml`,
      lastModified: releaseUpdatedAt,
      changeFrequency: "weekly",
      priority: 0.5,
    },
    {
      lastModified: releaseUpdatedAt,
      url: `${CANONICAL_URL}/llms.txt`,
      changeFrequency: "weekly",
      priority: 0.5,
    },
    {
      url: `${CANONICAL_URL}/terms`,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${CANONICAL_URL}/privacy`,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${CANONICAL_URL}/dmca`,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${CANONICAL_URL}/cookies`,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${CANONICAL_URL}/disclaimer`,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${CANONICAL_URL}/ugc-disclaimer`,
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];
}
