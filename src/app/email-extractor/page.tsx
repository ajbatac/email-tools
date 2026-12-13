import type { Metadata } from "next";

import { EmailExtractorTool } from "@/components/email-extractor-tool";

export const metadata: Metadata = {
  title: "Email Extractor",
  description:
    "Extract, deduplicate, sort, and filter email addresses from messy text, HTML, CSVs, or log files entirely in your browser.",
  alternates: {
    canonical: "/email-extractor",
  },
};

export default function EmailExtractorPage() {
  return <EmailExtractorTool />;
}
