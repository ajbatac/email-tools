import { Suspense } from "react";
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
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6">
          <div className="h-32 rounded-xl border bg-muted/20 p-6 text-sm text-muted-foreground">
            Loading Email Validator...
          </div>
        </div>
      }
    >
      <EmailValidatorTool />
    </Suspense>
  );
}
