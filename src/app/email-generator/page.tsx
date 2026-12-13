import { EmailGeneratorTool } from "@/components/email-generator-tool";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "Business Email Name Generator",
  description:
    "Generate clean personal executive, departmental, and short business email naming conventions with live domain availability checks and policy exports.",
  path: "/email-generator",
});

export default function EmailGeneratorPage() {
  return <EmailGeneratorTool />;
}
