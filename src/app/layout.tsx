import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { cn } from "cn";

import { AppShell } from "@/components/app-shell";
import { CANONICAL_URL } from "@/lib/site-config";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  metadataBase: new URL(CANONICAL_URL),
  title: {
    default: "Email Tools",
    template: "%s | Email Tools",
  },
  description:
    "Open-source email utilities workspace featuring real-time single-email verification.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: CANONICAL_URL,
    siteName: "Email Tools",
    title: "Email Tools",
    description:
      "Open-source email utilities workspace featuring real-time single-email verification.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
