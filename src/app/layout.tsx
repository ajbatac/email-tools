import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { cn } from "cn";

import { AppShell } from "@/components/app-shell";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Email Tools",
  description: "Workspace for email utilities and tools.",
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
