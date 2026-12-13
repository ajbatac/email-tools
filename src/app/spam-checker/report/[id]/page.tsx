import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { SpamReportView } from "@/components/spam-report-view";

export const metadata: Metadata = {
  title: "Deliverability Report",
  description:
    "Shareable 7-day email deliverability diagnostic report and scorecard.",
  robots: {
    index: false,
    follow: false,
  },
};

async function ReportLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SpamReportView reportId={id} />;
}

export default function ShareableReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            Deliverability Report
          </h1>
          <p className="text-sm text-muted-foreground">
            Diagnostic scorecard retained for 7 days.
          </p>
        </div>
        <Link
          href="/spam-checker"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="size-3.5" />
          New Check
        </Link>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl border p-6 text-sm text-muted-foreground">
            Loading shareable report...
          </div>
        }
      >
        <ReportLoader params={params} />
      </Suspense>
    </div>
  );
}
