import type { Metadata } from "next";

export const CANONICAL_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://tools.emailsig.website"
).replace(/\/+$/, "");

export const CANONICAL_HOSTNAME = new URL(CANONICAL_URL).hostname;

export const PARENT_SITE_URL = "https://www.emailsig.website";

export const BRAND_LOGO_URL = `${PARENT_SITE_URL}/images/email-sig-logo.png`;
export const OG_IMAGE_URL = BRAND_LOGO_URL;

export const FAVICON_URL = `${PARENT_SITE_URL}/favicon.ico`;
export const FAVICON_16_URL = `${PARENT_SITE_URL}/favicon-16x16.png`;
export const FAVICON_32_URL = `${PARENT_SITE_URL}/favicon-32x32.png`;
export const APPLE_ICON_URL = `${PARENT_SITE_URL}/apple-icon.png`;
export const ANDROID_192_URL = `${PARENT_SITE_URL}/android-chrome-192x192.png`;
export const ANDROID_512_URL = `${PARENT_SITE_URL}/android-chrome-512x512.png`;

// Donation profiles. The sidebar only links to them; the floating support
// widgets load the provider's page inside a panel, and only after a click.
export const KOFI_PAGE_ID = "N4N11N420X";
export const KOFI_URL = `https://ko-fi.com/${KOFI_PAGE_ID}`;

export const BUY_ME_A_COFFEE_PAGE_ID = "emailsig";
export const BUY_ME_A_COFFEE_URL = `https://www.buymeacoffee.com/${BUY_ME_A_COFFEE_PAGE_ID}`;

export function buildPageMetadata({
  title,
  description,
  path,
  noIndex = false,
}: {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
}): Metadata {
  const fullTitle = `${title} | Email Tools`;
  const url = `${CANONICAL_URL}${path}`;

  return {
    title,
    description,
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {
          alternates: {
            canonical: path,
          },
        }),
    openGraph: {
      type: "website",
      locale: "en_US",
      url,
      siteName: "Email Tools by emailsig.website",
      title: fullTitle,
      description,
      images: [
        {
          url: OG_IMAGE_URL,
          width: 714,
          height: 706,
          alt: `${title} - Email Tools by emailsig.website`,
        },
      ],
    },
    twitter: {
      card: "summary",
      title: fullTitle,
      description,
      images: [OG_IMAGE_URL],
    },
  };
}
