import { SpamCheckerTool } from "@/components/spam-checker-tool";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "Spam & Deliverability Checker",
  description:
    "Send a test email to a unique seed address for a 0-10 deliverability scorecard covering SPF, DKIM, DMARC, PTR, blacklists, content hygiene, and SpamAssassin.",
  path: "/spam-checker",
});

export default function SpamCheckerPage() {
  return <SpamCheckerTool />;
}
