import { EmailHeaderAnalyzerTool } from "@/components/email-header-analyzer-tool";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "Email Header Analyzer",
  description:
    "Trace raw Gmail and Outlook email headers hop-by-hop, calculate SMTP transit latency, audit SPF/DKIM/DMARC/ARC, and look up server GeoIP/ASN details.",
  path: "/email-header-analyzer",
});

export default function EmailHeaderAnalyzerPage() {
  return <EmailHeaderAnalyzerTool />;
}
