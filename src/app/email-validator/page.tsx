import type { Metadata } from "next";

import { EmailValidatorTool } from "@/components/email-validator-tool";

export const metadata: Metadata = {
  title: "Email Validator",
  description:
    "Single-email verification with syntax, typo, DNS/MX, disposable, role-based, and SMTP mailbox checks.",
  alternates: {
    canonical: "/email-validator",
  },
};

export default function EmailValidatorPage() {
  return <EmailValidatorTool />;
}
