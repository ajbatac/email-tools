import { MailtoGeneratorTool } from "@/components/mailto-generator-tool";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "Mailto Link Generator",
  description:
    "Build percent-encoded mailto links, HTML anchor snippets, and inline-CSS buttons with live mail client testing.",
  path: "/mailto-generator",
});

export default function MailtoGeneratorPage() {
  return <MailtoGeneratorTool />;
}
