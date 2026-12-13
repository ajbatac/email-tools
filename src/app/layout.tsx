import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { cn } from "cn";

import { AppShell } from "@/components/app-shell";
import { ThemeProvider } from "@/components/theme-provider";
import {
  APPLE_ICON_URL,
  CANONICAL_URL,
  FAVICON_16_URL,
  FAVICON_32_URL,
  FAVICON_URL,
  OG_IMAGE_URL,
  PARENT_SITE_URL,
} from "@/lib/site-config";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#10B981" },
    { media: "(prefers-color-scheme: dark)", color: "#0B0F17" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(CANONICAL_URL),
  applicationName: "Email Tools",
  title: {
    default: "Email Tools by emailsig.website",
    template: "%s | Email Tools",
  },
  description:
    "Free, privacy-first suite of 8 email utilities: email validator, spam & deliverability checker, business name generator, temp inbox, email permutator, mailto generator, email extractor, and header analyzer.",
  keywords: [
    "email validator",
    "email verifier",
    "spam checker",
    "deliverability scorecard",
    "spf dkim dmarc checker",
    "temporary email",
    "disposable inbox",
    "email permutator",
    "mailto link generator",
    "email extractor",
    "email header analyzer",
    "business email name generator",
    "emailsig.website",
  ],
  authors: [{ name: "EmailSig", url: PARENT_SITE_URL }],
  creator: "EmailSig",
  publisher: "Email Tools (emailsig.website)",
  category: "technology",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: FAVICON_URL },
      { url: FAVICON_32_URL, sizes: "32x32", type: "image/png" },
      { url: FAVICON_16_URL, sizes: "16x16", type: "image/png" },
    ],
    shortcut: [FAVICON_URL],
    apple: [{ url: APPLE_ICON_URL, sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: CANONICAL_URL,
    siteName: "Email Tools by emailsig.website",
    title: "Email Tools by emailsig.website",
    description:
      "Free, privacy-first email tools for developers, marketers, and founders: validate addresses, test spam scores, spin up burner OTP inboxes, and trace raw email headers.",
    images: [
      {
        url: OG_IMAGE_URL,
        width: 714,
        height: 706,
        alt: "Email Tools by emailsig.website",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Email Tools by emailsig.website",
    description:
      "Free, privacy-first email tools: validator, spam checker, name generator, temp inbox, permutator, mailto builder, extractor, and header analyzer.",
    images: [OG_IMAGE_URL],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("font-sans", inter.variable)}
    >
      <body>
        <ThemeProvider>
          <AppShell>{children}</AppShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
