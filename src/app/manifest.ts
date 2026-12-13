import type { MetadataRoute } from "next";

import {
  ANDROID_192_URL,
  ANDROID_512_URL,
  APPLE_ICON_URL,
  FAVICON_16_URL,
  FAVICON_32_URL,
} from "@/lib/site-config";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Email Tools by emailsig.website",
    short_name: "Email Tools",
    description:
      "Free, privacy-first suite of 8 email tools: validator, deliverability & spam checker, business name generator, temp inbox, permutator, mailto builder, extractor, and header analyzer.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#10b981",
    categories: ["developer tools", "productivity", "utilities"],
    lang: "en",
    icons: [
      {
        src: ANDROID_192_URL,
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: ANDROID_512_URL,
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: APPLE_ICON_URL,
        sizes: "180x180",
        type: "image/png",
      },
      {
        src: FAVICON_32_URL,
        sizes: "32x32",
        type: "image/png",
      },
      {
        src: FAVICON_16_URL,
        sizes: "16x16",
        type: "image/png",
      },
    ],
  };
}
