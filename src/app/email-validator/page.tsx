import { Suspense } from "react";

import { EmailValidatorTool } from "@/components/email-validator-tool";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "Email Validator",
  description:
    "Single and batch email verification with syntax, typo detection, DNS/MX lookup, disposable filtering, role-based flagging, and SMTP mailbox checks.",
  path: "/email-validator",
});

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
