"use client";

import { ToolStatus } from "@/components/tool-status";
import { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, ListFilter, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cleanedList, MAX_BATCH_SIZE, spamHeaders } from "@/lib/tool-handoff";

const guides = {
  cleanup: {
    title: "Clean an email list",
    href: "/email-extractor?guide=cleanup",
    icon: ListFilter,
    service: "/email-validator",
    intro:
      "Remove duplicates locally. Export a CSV or review addresses before a server check.",
    first:
      "Paste text or drop a file. Leave Deduplicate on, review the results, then download a CSV or continue to verification.",
  },
  diagnose: {
    title: "Diagnose spam issues",
    href: "/spam-checker?guide=diagnose",
    icon: MailCheck,
    service: "/spam-checker",
    intro:
      "Test a message, review the advice and trace its headers. Reports are stored for 7 days.",
    first:
      "Send a test message to the address below. Review the recommendations when it arrives, then open its headers to trace delivery.",
  },
} as const;

export function GuidedShortcuts() {
  return (
    <section aria-label="Guided workflows" className="space-y-3">
      <h2 className="text-lg font-bold">Guided workflows</h2>
      <div className="grid gap-3 @2xl/content:grid-cols-2">
        {Object.values(guides).map(
          ({ title, href, icon: Icon, intro, service }) => (
            <Link
              key={href}
              href={href}
              className="group grid grid-cols-[auto_1fr_auto] items-start gap-3 rounded-2xl border bg-card p-4 transition-colors hover:border-primary/60 focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Icon className="mt-0.5 size-5" aria-hidden="true" />
              <span className="space-y-1">
                <span className="block font-bold">{title}</span>
                <span className="block text-sm text-muted-foreground">
                  {intro}
                </span>
                <ToolStatus path={service} />
              </span>
              <ArrowRight
                aria-hidden="true"
                className="mt-1 size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
              />
            </Link>
          ),
        )}
      </div>
    </section>
  );
}

type Guide = keyof typeof guides;

export function GuideStep({
  guide,
  children,
  step = 2,
}: {
  guide: Guide;
  step?: 1 | 2;
  children: React.ReactNode;
}) {
  return (
    <aside className="rounded-xl border bg-muted/40 px-4 py-3 text-sm">
      <p className="mb-1 font-semibold">
        {guides[guide].title} · Step {step} of 2
      </p>
      {children}
    </aside>
  );
}

function Start({ guide }: { guide: Guide }) {
  const params = useSearchParams();
  if (params.get("guide") !== guide) return null;
  return (
    <GuideStep guide={guide} step={1}>
      {guides[guide].first}
    </GuideStep>
  );
}

export function GuideStart({ guide }: { guide: Guide }) {
  return (
    <Suspense fallback={null}>
      <Start guide={guide} />
    </Suspense>
  );
}

export function ReviewList({ emails }: { emails: string[] }) {
  const router = useRouter();
  const seen = new Set<string>();
  const unique = emails.filter((email) => {
    const key = email.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  if (!unique.length) return null;
  return (
    <div className="mt-4 space-y-2 text-sm">
      {unique.length > MAX_BATCH_SIZE ? (
        <p>
          There are {unique.length} unique addresses. Filter to {MAX_BATCH_SIZE}{" "}
          or fewer to verify, or download the full CSV.
        </p>
      ) : (
        <>
          <p className="text-muted-foreground">
            Only the unique addresses move to the next screen. Nothing is
            submitted until you choose Verify All.
          </p>
          <Button
            onClick={() => {
              cleanedList.put(unique);
              router.push("/email-validator?batch=extractor");
            }}
          >
            Review in Validator ({unique.length}) <ArrowRight />
          </Button>
        </>
      )}
    </div>
  );
}

export function ReviewHeaders({ headers }: { headers: string }) {
  const router = useRouter();
  return (
    <div className="mt-4 space-y-2 text-sm">
      <p className="text-muted-foreground">
        Open the headers in this tab. Location lookups are optional. Save the
        report link first if you want to return.
      </p>
      <Button
        variant="outline"
        onClick={() => {
          spamHeaders.put(headers);
          router.push("/email-header-analyzer?guide=headers");
        }}
      >
        Analyze these headers <ArrowRight />
      </Button>
    </div>
  );
}
