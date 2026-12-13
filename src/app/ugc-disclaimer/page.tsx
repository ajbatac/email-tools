import type { Metadata } from "next";
import { MessageSquareWarning } from "lucide-react";

import { LegalPageShell } from "@/components/legal-page-shell";

export const metadata: Metadata = {
  title: "UGC Disclaimer",
  description:
    "User-Generated Content disclaimer covering inbound test emails, seed reports, and user-pasted content.",
  alternates: {
    canonical: "/ugc-disclaimer",
  },
};

const SECTIONS = [
  {
    title: "1. User-Submitted & Inbound Messages",
    body: [
      "Temporary Disposable Email inboxes, Spam & Deliverability Checker seed addresses, and shareable 7-day report URLs display content sent or pasted by users and external mail servers.",
      "The Email Tools maintainers do not author, monitor, endorse, or verify the accuracy, legality, or safety of any user-submitted text or third-party inbound email.",
    ],
  },
  {
    title: "2. Automatic Sanitization & Short Lifetimes",
    body: [
      "Inbound Temporary Email HTML is stripped of scripts, event handlers, external images, tracking pixels, and unsafe attachments, and rendered inside a locked-down sandboxed iframe. Messages automatically expire after 30 minutes (Temporary Email) or 7 days (Spam Checker reports).",
    ],
  },
  {
    title: "3. User Responsibility",
    body: [
      "Do not transmit sensitive personal secrets, financial credentials, or confidential documents into public disposable test inboxes or shareable diagnostic URLs. You remain solely responsible for any content you send or paste into the tools.",
    ],
  },
];

export default function UgcDisclaimerPage() {
  return (
    <LegalPageShell
      title="UGC Disclaimer"
      description="Notice regarding user-pasted content and inbound emails delivered to temporary or seed test addresses."
      icon={MessageSquareWarning}
      gradientClass="bg-gradient-to-br from-[#0EA5E9] to-[#4F46E5] text-white"
      currentPath="/ugc-disclaimer"
      sections={SECTIONS}
    />
  );
}
