import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function MainPage() {
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Main</h1>
        <p className="text-sm text-muted-foreground">
          Overview and quick launch for Email Tools.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <ShieldCheck className="size-4" />
                </div>
                <CardTitle>Email Validator</CardTitle>
              </div>
              <Badge variant="secondary">Tool #1</Badge>
            </div>
            <CardDescription>
              Verify a single email address in real time without sending a
              message.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Runs RFC syntax &amp; typo detection, DNS &amp; MX lookup,
            open-source disposable provider detection, role-based flagging, and
            non-intrusive SMTP RCPT TO probing with 24-hour caching and rate
            limiting.
          </CardContent>
          <CardFooter className="justify-between">
            <span className="text-xs text-muted-foreground">
              Valid / Invalid / Risky / Unknown
            </span>
            <Link
              href="/email-validator"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              Open tool
              <ArrowRight className="size-3.5" />
            </Link>
          </CardFooter>
        </Card>

        <Card className="flex flex-col justify-between border-dashed">
          <CardHeader>
            <CardTitle>More Tools Coming</CardTitle>
            <CardDescription>
              Additional utilities from your PRD will appear in the left sidebar
              and here.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Use the sidebar toggle or press{" "}
            <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
              ⌘B
            </kbd>{" "}
            to collapse or expand the navigation menu.
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
