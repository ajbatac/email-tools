import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { cn } from "cn";

import { AppShell } from "@/components/app-shell";
import { CANONICAL_URL } from "@/lib/site-config";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  metadataBase: new URL(CANONICAL_URL),
  title: {
    default: "Email Tools by emailsig.website",
    template: "%s | Email Tools",
  },
  description:
    "Playful, privacy-first suite of free email tools: validator, deliverability & spam checker, business name generator, temp inbox, permutator, mailto builder, and extractor.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: CANONICAL_URL,
    siteName: "Email Tools",
    title: "Email Tools by emailsig.website",
    description:
      "Playful, privacy-first suite of free email tools for marketers, founders, and developers.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={cn("font-sans", inter.variable)}>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
