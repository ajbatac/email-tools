import type { Metadata } from "next";
import { FileText } from "lucide-react";

import { LegalPageShell } from "@/components/legal-page-shell";

export const metadata: Metadata = {
  title: "DMCA Policy",
  description:
    "Simple DMCA and copyright takedown procedure for the Email Tools open-source repository and hosted instance.",
  alternates: {
    canonical: "/dmca",
  },
};

const SECTIONS = [
  {
    title: "1. Open-Source Codebase",
    body: [
      "The Email Tools source code is original open-source software licensed under the MIT License and uses open-source dependencies listed in package.json.",
    ],
  },
  {
    title: "2. Ephemeral Inbound Content",
    body: [
      "Temporary Email and Spam Checker seed inboxes only hold ephemeral test messages submitted by users or third-party senders, which are automatically deleted after 30 minutes or 7 days respectively.",
    ],
  },
  {
    title: "3. Submitting a Takedown Notice",
    body: [
      "If you believe content hosted on tools.emailsig.website or in our open-source repository infringes your copyright, please submit a clear notice containing: (a) identification of the copyrighted work, (b) the exact URL or file path, (c) your contact details, and (d) a good-faith statement that the disputed use is unauthorized.",
      "Send notices via github.com/ajbatac/email-tools/issues or the contact links listed at www.emailsig.website so we can review and remove infringing material promptly.",
    ],
  },
];

export default function DmcaPage() {
  return (
    <LegalPageShell
      title="DMCA Policy"
      description="Straightforward copyright notice and removal process for the repository and ephemeral hosted test tools."
      icon={FileText}
      gradientClass="bg-gradient-to-br from-[#7C3AED] to-[#5B21B6] text-white"
      currentPath="/dmca"
      sections={SECTIONS}
    />
  );
}
