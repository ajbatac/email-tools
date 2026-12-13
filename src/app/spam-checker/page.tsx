import type { Metadata } from "next";

import { SpamCheckerTool } from "@/components/spam-checker-tool";

export const metadata: Metadata = {
  title: "Spam & Deliverability Checker",
  description:
    "Send a test email to a unique seed address for a 0–10 deliverability scorecard covering SPF, DKIM, DMARC, PTR, blacklists, content hygiene, and SpamAssassin.",
  alternates: {
    canonical: "/spam-checker",
  },
};

export default function SpamCheckerPage() {
  return <SpamCheckerTool />;
}
