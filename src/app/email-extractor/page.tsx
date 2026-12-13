import { EmailExtractorTool } from "@/components/email-extractor-tool";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "Email Extractor",
  description:
    "Extract, deduplicate, sort, and filter email addresses from messy text, HTML, CSVs, or log files entirely in your browser.",
  path: "/email-extractor",
});

export default function EmailExtractorPage() {
  return <EmailExtractorTool />;
}
