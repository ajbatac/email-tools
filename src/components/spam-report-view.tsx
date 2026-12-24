"use client";

import { serviceFetch } from "@/lib/service-monitor";

import { type FormEvent, useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  FileText,
  Globe,
  HelpCircle,
  Link2,
  Loader2,
  MailCheck,
  Radio,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import { ReviewHeaders } from "@/components/tool-guides";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type {
  AuditStatus,
  DeliverabilityReport,
} from "@/lib/spam-checker/types";

const AUDIT_BADGE_MAP: Record<
  AuditStatus,
  { label: string; className: string }
> = {
  pass: {
    label: "Pass",
    className:
      "border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  },
  warn: {
    label: "Warning",
    className:
      "border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300",
  },
  fail: {
    label: "Fail",
    className:
      "border-destructive/30 bg-destructive/15 text-destructive dark:text-red-300",
  },
  missing: {
    label: "Missing",
    className:
      "border-destructive/30 bg-destructive/15 text-destructive dark:text-red-300",
  },
  unknown: {
    label: "Unknown",
    className: "border-border bg-muted text-muted-foreground",
  },
};

function AuditRow({
  title,
  status,
  reason,
  meta,
}: {
  title: string;
  status: AuditStatus;
  reason: string;
  meta?: string | null;
}) {
  const badge = AUDIT_BADGE_MAP[status];
  return (
    <div className="rounded-lg border p-3.5 space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium">{title}</span>
        <Badge variant="outline" className={badge.className}>
          {badge.label}
        </Badge>
      </div>
      <p className="text-sm text-muted-foreground">{reason}</p>
      {meta && (
        <pre className="mt-1 overflow-x-auto rounded bg-muted px-2.5 py-1.5 font-mono text-xs text-foreground/90">
          {meta}
        </pre>
      )}
    </div>
  );
}

export function SpamReportView({
  reportId,
  initialReport,
  onGenerateNewSeed,
  isGeneratingSeed = false,
}: {
  reportId: string;
  initialReport?: DeliverabilityReport | null;
  onGenerateNewSeed?: () => void;
  isGeneratingSeed?: boolean;
}) {
  const [report, setReport] = useState<DeliverabilityReport | null>(
    initialReport ?? null,
  );
  const [loading, setLoading] = useState(!initialReport);
  const [error, setError] = useState<string | null>(null);
  const [copiedSeed, setCopiedSeed] = useState(false);
  const [copiedShareUrl, setCopiedShareUrl] = useState(false);
  const [showRawEmlInput, setShowRawEmlInput] = useState(false);
  const [rawEml, setRawEml] = useState("");
  const [submittingRaw, setSubmittingRaw] = useState(false);
  const [showRawHeaders, setShowRawHeaders] = useState(false);

  const fetchReport = useCallback(async () => {
    try {
      const response = await serviceFetch("/spam-checker", `/api/spam-checker/reports/${reportId}`);
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(data.error || "Report not found or expired.");
      }
      const data = (await response.json()) as DeliverabilityReport;
      setReport(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load report.");
    } finally {
      setLoading(false);
    }
  }, [reportId]);

  useEffect(() => {
    if (initialReport && initialReport.id === reportId) {
      return;
    }

    let active = true;
    serviceFetch("/spam-checker", `/api/spam-checker/reports/${reportId}`)
      .then(async (response) => {
        if (!response.ok) {
          const data = (await response.json().catch(() => ({}))) as {
            error?: string;
          };
          throw new Error(data.error || "Report not found or expired.");
        }
        return (await response.json()) as DeliverabilityReport;
      })
      .then((data) => {
        if (!active) return;
        setReport(data);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load report.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [initialReport, reportId]);

  useEffect(() => {
    if (!report || report.status !== "pending") return;

    const interval = setInterval(() => {
      void fetchReport();
    }, 3000);

    return () => clearInterval(interval);
  }, [fetchReport, report]);

  async function copyText(text: string, which: "seed" | "share") {
    try {
      await navigator.clipboard.writeText(text);
      if (which === "seed") {
        setCopiedSeed(true);
        setTimeout(() => setCopiedSeed(false), 2000);
      } else {
        setCopiedShareUrl(true);
        setTimeout(() => setCopiedShareUrl(false), 2000);
      }
    } catch {
      // Ignore clipboard failures
    }
  }

  async function handleAnalyzeRawEml(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!rawEml.trim()) return;
    setSubmittingRaw(true);
    setError(null);

    try {
      const response = await serviceFetch("/spam-checker", `/api/spam-checker/reports/${reportId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawEmail: rawEml }),
      });

      const data = (await response.json()) as
        | DeliverabilityReport
        | { error?: string };

      if (!response.ok) {
        throw new Error(
          "error" in data && data.error
            ? data.error
            : "Failed to analyze raw email.",
        );
      }

      setReport(data as DeliverabilityReport);
      setShowRawEmlInput(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to analyze raw email.",
      );
    } finally {
      setSubmittingRaw(false);
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center gap-2 py-10 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Loading deliverability report...
        </CardContent>
      </Card>
    );
  }

  if (error && !report) {
    return (
      <Alert variant="destructive">
        <XCircle className="size-4" />
        <AlertTitle>Unable to load report</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (!report) return null;

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/spam-checker/report/${report.id}`
      : `/spam-checker/report/${report.id}`;

  if (report.status === "pending") {
    return (
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <CardTitle>Step 1: Send a Test Email</CardTitle>
                <CardDescription>
                  Send a real message from your ESP or mail client to this
                  temporary seed address. Checking automatically every 3
                  seconds.
                </CardDescription>
              </div>
              <Badge variant="outline" className="gap-1.5">
                <Radio className="size-3 animate-pulse text-emerald-500" />
                Listening
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="flex-1 rounded-lg border bg-muted/40 px-3.5 py-2.5 font-mono text-sm select-all">
                {report.seedEmail}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  onClick={() => void copyText(report.seedEmail, "seed")}
                >
                  {copiedSeed ? (
                    <>
                      <Check className="size-4" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="size-4" />
                      Copy Address
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void fetchReport()}
                >
                  <RefreshCw className="size-4" />
                  Refresh
                </Button>
                {onGenerateNewSeed && (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isGeneratingSeed}
                    onClick={onGenerateNewSeed}
                  >
                    New Seed
                  </Button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>
                Shareable report link (retained 7 days):{" "}
                <code className="font-mono text-foreground">
                  /spam-checker/report/{report.id}
                </code>
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={() => void copyText(shareUrl, "share")}
              >
                {copiedShareUrl ? "Link Copied" : "Copy Report URL"}
              </Button>
            </div>

            {error && (
              <Alert variant="destructive">
                <XCircle className="size-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="border-t pt-3">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="px-0 text-xs text-muted-foreground hover:text-foreground"
                onClick={() => setShowRawEmlInput((prev) => !prev)}
              >
                {showRawEmlInput ? (
                  <ChevronUp className="size-3.5" />
                ) : (
                  <ChevronDown className="size-3.5" />
                )}
                Paste raw email for server analysis
              </Button>

              {showRawEmlInput && (
                <form onSubmit={handleAnalyzeRawEml} className="mt-3 space-y-3">
                  <textarea
                    rows={8}
                    value={rawEml}
                    onChange={(e) => setRawEml(e.target.value)}
                    placeholder={`From: Sender <hello@example.com>\nTo: ${report.seedEmail}\nSubject: Test message\n\nPaste full raw headers + body (.eml) here...`}
                    className="w-full rounded-lg border border-input bg-transparent px-3 py-2 font-mono text-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  />
                  <Button
                    type="submit"
                    size="sm"
                    disabled={submittingRaw || !rawEml.trim()}
                  >
                    {submittingRaw ? (
                      <>
                        <Loader2 className="size-3.5 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      "Analyze Raw Email"
                    )}
                  </Button>
                </form>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const score = report.score ?? 0;
  const verdictMeta =
    report.verdict === "excellent"
      ? {
          label: "Excellent",
          className:
            "border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
          icon: CheckCircle2,
        }
      : report.verdict === "needs_attention"
        ? {
            label: "Needs Attention",
            className:
              "border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300",
            icon: AlertTriangle,
          }
        : {
            label: "Poor",
            className:
              "border-destructive/30 bg-destructive/15 text-destructive dark:text-red-300",
            icon: XCircle,
          };
  const VerdictIcon = verdictMeta.icon;

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden rounded-3xl border-[#7C3AED]/20 shadow-sm">
        <CardHeader className="bg-gradient-to-r from-[#10B981]/10 via-transparent to-[#7C3AED]/10 pb-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#10B981] to-[#7C3AED] text-white shadow-sm">
                  <VerdictIcon className="size-6" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <CardTitle className="text-2xl font-extrabold tracking-tight">
                      Deliverability Score: {score.toFixed(1)} / 10
                    </CardTitle>
                    <Badge variant="outline" className={verdictMeta.className}>
                      {verdictMeta.label}
                    </Badge>
                  </div>
                  <CardDescription>
                    Seed address:{" "}
                    <code className="font-mono text-xs text-foreground">
                      {report.seedEmail}
                    </code>
                  </CardDescription>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void copyText(shareUrl, "share")}
              >
                {copiedShareUrl ? (
                  <>
                    <Check className="size-3.5" />
                    Copied Report URL
                  </>
                ) : (
                  <>
                    <Link2 className="size-3.5" />
                    Share Report URL
                  </>
                )}
              </Button>
              {onGenerateNewSeed && (
                <Button
                  type="button"
                  size="sm"
                  disabled={isGeneratingSeed}
                  onClick={onGenerateNewSeed}
                >
                  New Test
                </Button>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {report.scoreBreakdown && (
            <div className="grid gap-3 sm:grid-cols-4">
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">Authentication</p>
                <p className="text-lg font-semibold">
                  {report.scoreBreakdown.authentication.toFixed(1)}{" "}
                  <span className="text-xs font-normal text-muted-foreground">
                    / 4.0
                  </span>
                </p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">IP Reputation</p>
                <p className="text-lg font-semibold">
                  {report.scoreBreakdown.reputation.toFixed(1)}{" "}
                  <span className="text-xs font-normal text-muted-foreground">
                    / 2.5
                  </span>
                </p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">Content & Links</p>
                <p className="text-lg font-semibold">
                  {report.scoreBreakdown.content.toFixed(1)}{" "}
                  <span className="text-xs font-normal text-muted-foreground">
                    / 2.0
                  </span>
                </p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">SpamAssassin</p>
                <p className="text-lg font-semibold">
                  {report.scoreBreakdown.spamAssassin !== null ? (
                    <>
                      {report.scoreBreakdown.spamAssassin.toFixed(1)}{" "}
                      <span className="text-xs font-normal text-muted-foreground">
                        / 1.5
                      </span>
                    </>
                  ) : (
                    <span className="text-sm font-medium text-muted-foreground">
                      Not connected
                    </span>
                  )}
                </p>
              </div>
            </div>
          )}

          {report.emailSummary && (
            <div className="grid gap-2 rounded-lg border bg-muted/30 p-3.5 text-xs sm:grid-cols-2">
              <div>
                <span className="text-muted-foreground">Subject: </span>
                <span className="font-medium text-foreground">
                  {report.emailSummary.subject}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">From: </span>
                <span className="font-mono text-foreground">
                  {report.emailSummary.from || "Unknown"}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">Sending IP: </span>
                <span className="font-mono text-foreground">
                  {report.emailSummary.sendingIp ?? "Not detected"}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">Formats: </span>
                <span className="text-foreground">
                  {report.emailSummary.hasHtml ? "HTML" : "No HTML"} ·{" "}
                  {report.emailSummary.hasPlainText
                    ? "Plain Text"
                    : "No Plain Text"}
                </span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <MailCheck className="size-4" />
            <CardTitle>Actionable Recommendations</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {report.recommendations.length === 0 ? (
            <p className="text-sm text-emerald-700 dark:text-emerald-300">
              No major deliverability issues found across evaluated checks.
            </p>
          ) : (
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
              {report.recommendations.map((rec, index) => (
                <li key={index}>{rec}</li>
              ))}
            </ul>
          )}
          {report.rawHeaders && <ReviewHeaders headers={report.rawHeaders} />}
        </CardContent>
      </Card>

      {report.authentication && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4" />
              <CardTitle>Authentication Audit</CardTitle>
            </div>
            <CardDescription>
              DNS &amp; header verification for SPF, DKIM, DMARC, and Reverse
              DNS (PTR).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <AuditRow
              title="SPF (Sender Policy Framework)"
              status={report.authentication.spf.status}
              reason={report.authentication.spf.reason}
              meta={report.authentication.spf.record}
            />
            <AuditRow
              title="DKIM (DomainKeys Identified Mail)"
              status={report.authentication.dkim.status}
              reason={report.authentication.dkim.reason}
              meta={
                report.authentication.dkim.selector &&
                report.authentication.dkim.domain
                  ? `${report.authentication.dkim.selector}._domainkey.${report.authentication.dkim.domain}`
                  : null
              }
            />
            <AuditRow
              title="DMARC"
              status={report.authentication.dmarc.status}
              reason={report.authentication.dmarc.reason}
              meta={report.authentication.dmarc.record}
            />
            <AuditRow
              title="Reverse DNS (PTR)"
              status={report.authentication.ptr.status}
              reason={report.authentication.ptr.reason}
              meta={report.authentication.ptr.hostname}
            />
          </CardContent>
        </Card>
      )}

      {report.spamAssassin && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldAlert className="size-4" />
                <CardTitle>SpamAssassin Score</CardTitle>
              </div>
              {report.spamAssassin.status === "scored" &&
                report.spamAssassin.score !== null && (
                  <Badge
                    variant="outline"
                    className={
                      report.spamAssassin.isSpam
                        ? AUDIT_BADGE_MAP.fail.className
                        : AUDIT_BADGE_MAP.pass.className
                    }
                  >
                    {report.spamAssassin.score} /{" "}
                    {report.spamAssassin.threshold ?? 5.0}
                  </Badge>
                )}
            </div>
            <CardDescription>{report.spamAssassin.reason}</CardDescription>
          </CardHeader>
          {report.spamAssassin.rules.length > 0 && (
            <CardContent>
              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full text-left text-xs">
                  <thead className="border-b bg-muted/50 text-muted-foreground">
                    <tr>
                      <th className="px-3 py-2 font-medium">Weight</th>
                      <th className="px-3 py-2 font-medium">Rule</th>
                      <th className="px-3 py-2 font-medium">Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {report.spamAssassin.rules.map((rule) => (
                      <tr key={rule.name}>
                        <td className="px-3 py-2 font-mono">{rule.score}</td>
                        <td className="px-3 py-2 font-mono font-medium">
                          {rule.name}
                        </td>
                        <td className="px-3 py-2 text-muted-foreground">
                          {rule.description}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          )}
        </Card>
      )}

      {report.contentHygiene && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <FileText className="size-4" />
              <CardTitle>Content &amp; Link Hygiene</CardTitle>
            </div>
            <CardDescription>
              Evaluated subject formatting, MIME parts, spam-trigger phrases,
              and {report.contentHygiene.checkedLinksCount} extracted link(s).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <AuditRow
              title="Subject & Plain-Text Fallback"
              status={
                report.contentHygiene.allCapsSubject ||
                report.contentHygiene.missingPlainTextFallback
                  ? "warn"
                  : "pass"
              }
              reason={
                [
                  report.contentHygiene.allCapsSubject
                    ? "ALL-CAPS subject detected"
                    : "Subject casing OK",
                  report.contentHygiene.missingPlainTextFallback
                    ? "Missing text/plain MIME fallback"
                    : "MIME fallback OK",
                ].join(" · ")
              }
            />
            <AuditRow
              title="Spam-Trigger Phrases"
              status={
                report.contentHygiene.spamTriggerMatches.length > 0
                  ? "warn"
                  : "pass"
              }
              reason={
                report.contentHygiene.spamTriggerMatches.length > 0
                  ? `Matched: ${report.contentHygiene.spamTriggerMatches.join(", ")}`
                  : "No common spam-trigger phrases detected."
              }
            />
            <AuditRow
              title="Link Health"
              status={
                report.contentHygiene.brokenLinks.length > 0 ? "fail" : "pass"
              }
              reason={
                report.contentHygiene.brokenLinks.length > 0
                  ? `${report.contentHygiene.brokenLinks.length} broken or unreachable link(s) detected.`
                  : report.contentHygiene.checkedLinksCount > 0
                    ? `All ${report.contentHygiene.checkedLinksCount} checked link(s) responded cleanly.`
                    : "No HTTP/HTTPS links found in message body."
              }
              meta={
                report.contentHygiene.brokenLinks.length > 0
                  ? report.contentHygiene.brokenLinks
                      .map((b) => `${b.url} -> ${b.reason}`)
                      .join("\n")
                  : null
              }
            />
          </CardContent>
        </Card>
      )}

      {report.blacklist && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Globe className="size-4" />
                <CardTitle>Blacklist (DNSBL) Check</CardTitle>
              </div>
              <Badge
                variant="outline"
                className={
                  report.blacklist.listedCount > 0
                    ? AUDIT_BADGE_MAP.fail.className
                    : report.blacklist.checkedIp
                      ? AUDIT_BADGE_MAP.pass.className
                      : AUDIT_BADGE_MAP.unknown.className
                }
              >
                {report.blacklist.checkedIp
                  ? `${report.blacklist.listedCount} Listed`
                  : "No IP"}
              </Badge>
            </div>
            <CardDescription>{report.blacklist.summary}</CardDescription>
          </CardHeader>
          {report.blacklist.entries.length > 0 && (
            <CardContent className="grid gap-2 sm:grid-cols-2">
              {report.blacklist.entries.map((entry) => (
                <div
                  key={entry.zone}
                  className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs"
                >
                  <div>
                    <p className="font-medium">{entry.name}</p>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      {entry.zone}
                    </p>
                  </div>
                  {entry.status === "clean" ? (
                    <Badge
                      variant="outline"
                      className={AUDIT_BADGE_MAP.pass.className}
                    >
                      Clean
                    </Badge>
                  ) : entry.status === "listed" ? (
                    <Badge
                      variant="outline"
                      className={AUDIT_BADGE_MAP.fail.className}
                    >
                      Listed
                    </Badge>
                  ) : (
                    <Badge
                      variant="outline"
                      className={AUDIT_BADGE_MAP.unknown.className}
                    >
                      <HelpCircle className="size-3" />
                      Query Error
                    </Badge>
                  )}
                </div>
              ))}
            </CardContent>
          )}
        </Card>
      )}

      {report.rawHeaders && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-base">Raw Email Headers</CardTitle>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowRawHeaders((prev) => !prev)}
              >
                {showRawHeaders ? "Hide Headers" : "Show Headers"}
              </Button>
            </div>
          </CardHeader>
          {showRawHeaders && (
            <CardContent>
              <pre className="max-h-96 overflow-auto rounded-lg border bg-muted/40 p-3 font-mono text-xs whitespace-pre-wrap">
                {report.rawHeaders}
              </pre>
            </CardContent>
          )}
        </Card>
      )}
    </div>
  );
}
