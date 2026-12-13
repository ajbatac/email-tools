import type { MetadataRoute } from "next";

import { CANONICAL_URL } from "@/lib/site-config";

export default function sitemap(): MetadataRoute.Sitemap {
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
  ];
}
