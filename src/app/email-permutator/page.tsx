import { EmailPermutatorTool } from "@/components/email-permutator-tool";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "Email Permutator",
  description:
    "Generate 30+ corporate B2B email permutations across up to 3 domains, export to CSV, or verify directly in the Email Validator.",
  path: "/email-permutator",
});

export default function EmailPermutatorPage() {
  return <EmailPermutatorTool />;
}
