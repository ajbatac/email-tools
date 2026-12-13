import type { Metadata } from "next";
import { Scale } from "lucide-react";

import { LegalPageShell } from "@/components/legal-page-shell";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Simple open-source Terms of Service for Email Tools (tools.emailsig.website).",
  alternates: {
    canonical: "/terms",
  },
};

const SECTIONS = [
  {
    title: "1. Open-Source Software & Hosted Access",
    body: [
      "Email Tools is an open-source collection of email utilities released under the MIT License and hosted at tools.emailsig.website as a free public service alongside emailsig.website.",
      "You are welcome to use the hosted tools for testing, debugging, and legitimate email administration, or self-host the source code from GitHub under the MIT License.",
    ],
  },
  {
    title: "2. Acceptable Use",
    body: [
      "Do not use this service to send spam, run abusive bulk harvesting, probe third-party mail servers beyond normal single/batch diagnostic use, bypass IP rate limits or Cloudflare Turnstile checks, or distribute malware or phishing lures.",
      "To protect shared server and IP reputation, automated abuse or traffic spikes may be rate-limited or blocked at any time without notice.",
    ],
  },
  {
    title: "3. Provided As Is",
    body: [
      "Consistent with the MIT License, the software and hosted endpoints are provided \"as is\", without warranty of any kind, express or implied, including uptime guarantees, deliverability outcomes, or fitness for a particular purpose.",
    ],
  },
  {
    title: "4. Changes & Contact",
    body: [
      "We may update these simple terms as features evolve. Questions or concerns about the open-source project can be opened at github.com/ajbatac/email-tools/issues.",
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalPageShell
      title="Terms of Service"
      description="Clear, plain-English terms for using the hosted tools or self-hosting the MIT-licensed codebase."
      icon={Scale}
      gradientClass="bg-gradient-to-br from-[#111827] to-[#374151] text-white"
      currentPath="/terms"
      sections={SECTIONS}
    />
  );
}
