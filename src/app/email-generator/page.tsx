import type { Metadata } from "next";

import { EmailGeneratorTool } from "@/components/email-generator-tool";

export const metadata: Metadata = {
  title: "Business Email Name Generator",
  description:
    "Generate clean personal executive, departmental, and short business email naming conventions with live domain availability checks and policy exports.",
  alternates: {
    canonical: "/email-generator",
  },
};

export default function EmailGeneratorPage() {
  return <EmailGeneratorTool />;
}
