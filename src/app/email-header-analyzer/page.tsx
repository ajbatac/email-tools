import type { Metadata } from "next";

import { EmailHeaderAnalyzerTool } from "@/components/email-header-analyzer-tool";

export const metadata: Metadata = {
  title: "Email Header Analyzer",
  description:
    "Trace raw Gmail and Outlook email headers hop-by-hop, calculate SMTP transit latency, audit SPF/DKIM/DMARC/ARC, and look up server GeoIP/ASN details.",
  alternates: {
    canonical: "/email-header-analyzer",
  },
};

export default function EmailHeaderAnalyzerPage() {
  return <EmailHeaderAnalyzerTool />;
}
