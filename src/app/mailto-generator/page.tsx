import type { Metadata } from "next";

import { MailtoGeneratorTool } from "@/components/mailto-generator-tool";

export const metadata: Metadata = {
  title: "Mailto Link Generator",
  description:
    "Build percent-encoded mailto links, HTML anchor snippets, and inline-CSS buttons with live mail client testing.",
  alternates: {
    canonical: "/mailto-generator",
  },
};

export default function MailtoGeneratorPage() {
  return <MailtoGeneratorTool />;
}
