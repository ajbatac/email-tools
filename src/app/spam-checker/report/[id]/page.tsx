import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, MailCheck } from "lucide-react";

import { SpamReportView } from "@/components/spam-report-view";
import { ToolHero } from "@/components/tool-hero";
import { Button } from "@/components/ui/button";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "Deliverability Report",
  description:
    "Shareable 7-day email deliverability diagnostic report and scorecard.",
  path: "/spam-checker",
  noIndex: true,
});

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
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6">
      <ToolHero
        title="Deliverability Report"
        description="Diagnostic scorecard retained for 7 days across authentication, DNSBLs, content hygiene, and SpamAssassin."
        icon={MailCheck}
        gradientClass="bg-gradient-to-br from-[#7C3AED] to-[#5B21B6] text-white"
        badgeText="7-Day Report"
        extra={
          <Button
            variant="outline"
            size="sm"
            className="rounded-full"
            render={<Link href="/spam-checker" />}
          >
            <ArrowLeft className="size-3.5" />
            New Check
          </Button>
        }
      />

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
