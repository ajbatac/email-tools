import type { Metadata } from "next";

import { EmailPermutatorTool } from "@/components/email-permutator-tool";

export const metadata: Metadata = {
  title: "Email Permutator",
  description:
    "Generate 30+ corporate B2B email permutations across up to 3 domains, export to CSV, or verify directly in the Email Validator.",
  alternates: {
    canonical: "/email-permutator",
  },
};

export default function EmailPermutatorPage() {
  return <EmailPermutatorTool />;
}
