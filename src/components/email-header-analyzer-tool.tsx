"use client";

import { reportLimited, serviceFetch } from "@/lib/service-monitor";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { GuideStep } from "@/components/tool-guides";
import { spamHeaders } from "@/lib/tool-handoff";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  FileSearch,
  Globe,
  HelpCircle,
  Info,
  Loader2,
  Server,
  ShieldAlert,
  Trash2,
  XCircle,
} from "lucide-react";

import { WizardIcon } from "@/components/icons/wizard-icon";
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
import { ToolHero } from "@/components/tool-hero";
import { analyzeEmailHeaders, isPrivateOrReservedIp } from "@/lib/email-header-analyzer/parser";
import type {
  AuthResultStatus,
  GeoIpLookupResult,
} from "@/lib/email-header-analyzer/types";

const SAMPLE_ISSUE_HEADERS = `Delivered-To: ops@emailsig.website
ARC-Authentication-Results: i=1; mx.google.com;
       dkim=pass header.i=@acmelabs.io header.s=mail2026 header.b=K8mPqR2x;
       spf=fail (google.com: domain of billing@acmelabs.io does not designate 198.51.100.42 as permitted sender) smtp.mailfrom=billing@acmelabs.io;
       dmarc=fail (p=QUARANTINE sp=QUARANTINE dis=QUARANTINE) header.from=acmelabs.io
Authentication-Results: mx.google.com;
       dkim=pass header.i=@acmelabs.io header.s=mail2026 header.b=K8mPqR2x;
       spf=fail (google.com: domain of billing@acmelabs.io does not designate 198.51.100.42 as permitted sender) smtp.mailfrom=billing@acmelabs.io;
       dmarc=fail (p=QUARANTINE) header.from=acmelabs.io;
       arc=pass
Received: by 2002:a05:6000:1a0b:: with SMTP id z11csp409218;
        Sun, 13 Dec 2026 11:03:18 -0800 (PST)
Received: from relay-eu1.legacy-gateway.net (relay-eu1.legacy-gateway.net [198.51.100.42])
        by mx.google.com with ESMTPS id q18-20020a05600018a
        (version=TLS1_2 cipher=ECDHE-RSA-AES128-GCM-SHA256);
        Sun, 13 Dec 2026 11:03:14 -0800 (PST)
Received: from mail.acmelabs.io (mail.acmelabs.io [203.0.113.88])
        by relay-eu1.legacy-gateway.net with ESMTP id 98A4201;
        Sun, 13 Dec 2026 11:00:12 -0800 (PST)
Received: from app-worker-02.internal ([10.24.8.15])
        by mail.acmelabs.io with ESMTPA id 1029384;
        Sun, 13 Dec 2026 11:00:00 -0800 (PST)
Return-Path: <bounce@mailer-relay.example>
From: Acme Billing <billing@acmelabs.io>
Reply-To: Accounting Override <payments@lookalike-billing.example>
To: ops@emailsig.website
Subject: Urgent Wire Transfer #INV-9021
Message-ID: <inv-9021-20261213@acmelabs.io>
Date: Sun, 13 Dec 2026 11:00:00 -0800
X-Mailer: Custom SMTP Relay v2.1`;

const SAMPLE_CLEAN_HEADERS = `Delivered-To: founder@emailsig.website
Authentication-Results: mx.google.com;
       dkim=pass header.i=@emailsig.website header.s=cf2026 header.b=z7Yq9LkM;
       spf=pass (google.com: domain of hello@emailsig.website designates 104.21.48.12 as permitted sender) smtp.mailfrom=hello@emailsig.website;
       dmarc=pass (p=REJECT sp=REJECT dis=NONE) header.from=emailsig.website;
       arc=none
Received: by 2002:a05:7010:c109:: with SMTP id f9csp102938;
        Sun, 13 Dec 2026 09:15:05 -0800 (PST)
Received: from edge01.mail.cloudflare.net (edge01.mail.cloudflare.net [104.21.48.12])
        by mx.google.com with ESMTPS id k4-20020a057010
        (version=TLS1_3 cipher=TLS_AES_256_GCM_SHA384);
        Sun, 13 Dec 2026 09:15:03 -0800 (PST)
Received: from web-app.emailsig.website ([172.16.4.10])
        by edge01.mail.cloudflare.net with ESMTPSA;
        Sun, 13 Dec 2026 09:15:00 -0800 (PST)
Return-Path: <hello@emailsig.website>
From: Emailsig Updates <hello@emailsig.website>
Reply-To: hello@emailsig.website
To: founder@emailsig.website
Subject: Weekly Deliverability Digest
Message-ID: <digest-20261213@emailsig.website>
Date: Sun, 13 Dec 2026 09:15:00 -0800
User-Agent: Cloudflare Email API 1.4`;

const AUTH_STATUS_META: Record<
  AuthResultStatus,
  { label: string; className: string; icon: typeof CheckCircle2 }
> = {
  pass: {
    label: "Pass",
    className:
      "border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    icon: CheckCircle2,
  },
  fail: {
    label: "Fail",
    className:
      "border-destructive/30 bg-destructive/15 text-destructive dark:text-red-300",
    icon: XCircle,
  },
  softfail: {
    label: "Softfail",
    className:
      "border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300",
    icon: AlertTriangle,
  },
  neutral: {
    label: "Neutral",
    className:
      "border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300",
    icon: HelpCircle,
  },
  temperror: {
    label: "Temp Error",
    className:
      "border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300",
    icon: AlertTriangle,
  },
  permerror: {
    label: "Perm Error",
    className:
      "border-destructive/30 bg-destructive/15 text-destructive dark:text-red-300",
    icon: XCircle,
  },
  none: {
    label: "None",
    className: "border-border bg-muted text-muted-foreground",
    icon: HelpCircle,
  },
  missing: {
    label: "Missing",
    className: "border-border bg-muted text-muted-foreground",
    icon: HelpCircle,
  },
};

function formatDuration(seconds: number | null): string {
  if (seconds === null) return "-";
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const rem = seconds % 60;
  return rem > 0 ? `${mins}m ${rem}s` : `${mins}m`;
}

function HeaderHandoff({onReceive}: {onReceive:(text:string)=>void}) {
  const guided = useSearchParams().get("guide") === "headers";
  useEffect(() => {
    if (!guided) return;
    let active = true;
    queueMicrotask(() => {
      if (active) onReceive(spamHeaders.take() ?? "");
    });
    return () => { active = false; };
  }, [guided, onReceive]);

  if (!guided) return null;
  return <GuideStep guide="diagnose">Review the authentication results and longest delay below. If the transfer expired, paste your original headers to continue.</GuideStep>;
}

export function EmailHeaderAnalyzerTool() {
  const [rawInput, setRawInput] = useState(SAMPLE_ISSUE_HEADERS);
  const [showInstructions, setShowInstructions] = useState(false);
  const [showAllHeaders, setShowAllHeaders] = useState(false);
  const [geoMap, setGeoMap] = useState<Record<string, GeoIpLookupResult>>({});
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  const analysis = useMemo(() => analyzeEmailHeaders(rawInput), [rawInput]);

  const uniqueIps = useMemo(() => {
    const ips = new Set<string>();
    if (analysis.metadata.originatingIp) {
      ips.add(analysis.metadata.originatingIp);
    }
    for (const hop of analysis.hops) {
      if (hop.fromIp) ips.add(hop.fromIp);
    }
    return Array.from(ips).filter((ip) => !isPrivateOrReservedIp(ip));
  }, [analysis]);

  async function handleLookupGeoIp() {
    if (uniqueIps.length === 0) return;
    setGeoLoading(true);
    setGeoError(null);
    try {
      const response = await serviceFetch("/email-header-analyzer", "/api/email-header-analyzer/geoip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ips: uniqueIps }),
      });
      const data = (await response.json()) as {
        results?: Record<string, GeoIpLookupResult>;
        error?: string;
      };
      if (!response.ok || !data.results) {
        throw new Error(data.error || "GeoIP lookup failed.");
      }
      if (Object.values(data.results).some((result) => result.error)) reportLimited("/email-header-analyzer");
      setGeoMap((prev) => ({ ...prev, ...data.results }));
    } catch (err) {
      setGeoError(
        err instanceof Error ? err.message : "GeoIP lookup unavailable.",
      );
    } finally {
      setGeoLoading(false);
    }
  }

  function loadSample(text: string) {
    setRawInput(text);
    setGeoError(null);
  }

  const maxDelay = Math.max(
    1,
    ...analysis.hops.map((h) => h.delaySeconds ?? 0),
  );
  const bottleneckCount = analysis.hops.filter((h) => h.isDelayBottleneck).length;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6">
      <ToolHero
        toolPath="/email-header-analyzer"
        title="Email Header Analyzer"
        description="Paste raw Gmail or Outlook headers to trace every server hop in chronological order, pinpoint transit delays, inspect SPF/DKIM/DMARC/ARC verdicts, and enrich hop IPs with GeoIP & ASN data."
        icon={FileSearch}
        gradientClass="bg-gradient-to-br from-[#0EA5E9] to-[#7C3AED] text-white"
        badgeText="Hop Timeline + GeoIP"
      />

      <Suspense fallback={null}><HeaderHandoff onReceive={setRawInput} /></Suspense>

      {/* Raw Header Input Card */}
      <Card className="rounded-3xl border-border/80 shadow-sm">
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <CardTitle>Raw Email Headers</CardTitle>
              <CardDescription>
                Parsed completely in your browser for privacy. Full{" "}
                <code className="font-mono text-xs">.eml</code> messages also
                work, and the body is ignored automatically.
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => loadSample(SAMPLE_ISSUE_HEADERS)}
              >
                <WizardIcon className="size-3.5" />
                Slow + Auth Fail Sample
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => loadSample(SAMPLE_CLEAN_HEADERS)}
              >
                Clean Gmail Sample
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setRawInput("");
                  setGeoError(null);
                }}
                disabled={!rawInput}
              >
                <Trash2 className="size-3.5" />
                Clear
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-2xl border border-border/70 bg-muted/35 p-3">
            <button
              type="button"
              onClick={() => setShowInstructions((prev) => !prev)}
              aria-expanded={showInstructions}
              className="flex w-full items-center justify-between gap-2 text-left text-xs font-semibold text-foreground"
            >
              <span className="inline-flex items-center gap-2">
                <Info className="size-4 text-[#0EA5E9]" />
                How to copy raw headers from Gmail (&ldquo;Show Original&rdquo;)
                or Outlook (&ldquo;Message Details&rdquo;)
              </span>
              {showInstructions ? (
                <ChevronUp className="size-4 text-muted-foreground" />
              ) : (
                <ChevronDown className="size-4 text-muted-foreground" />
              )}
            </button>

            {showInstructions && (
              <div className="mt-3 grid gap-3 border-t border-border/60 pt-3 text-xs text-muted-foreground sm:grid-cols-2">
                <div className="space-y-1">
                  <p className="font-semibold text-foreground">
                    Gmail (Web)
                  </p>
                  <p>
                    Open the email → click the three-dot menu (
                    <strong className="text-foreground">⋮</strong>) next to
                    Reply → select{" "}
                    <strong className="text-foreground">Show original</strong>{" "}
                    → click{" "}
                    <strong className="text-foreground">Copy to clipboard</strong>
                    .
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="font-semibold text-foreground">
                    Outlook (Web &amp; Desktop)
                  </p>
                  <p>
                    Web: click{" "}
                    <strong className="text-foreground">•••</strong> →{" "}
                    <strong className="text-foreground">View</strong> →{" "}
                    <strong className="text-foreground">
                      View message details
                    </strong>
                    . Classic Desktop: open message →{" "}
                    <strong className="text-foreground">File → Properties</strong>{" "}
                    → copy{" "}
                    <strong className="text-foreground">
                      Internet headers
                    </strong>
                    .
                  </p>
                </div>
              </div>
            )}
          </div>

          <textarea
            aria-label="Raw email headers input"
            rows={10}
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            placeholder="Paste raw email headers here (Authentication-Results, Received, Return-Path, Message-ID...)"
            className="w-full rounded-2xl border border-input bg-background px-3.5 py-3 font-mono text-xs leading-relaxed outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>
              Parsed{" "}
              <strong className="text-foreground">
                {analysis.headerEntries.length}
              </strong>{" "}
              header fields across{" "}
              <strong className="text-foreground">{analysis.hops.length}</strong>{" "}
              mail server hops.
            </span>
            {analysis.totalTransitSeconds !== null && (
              <Badge variant="outline" className="gap-1.5 font-mono">
                <Clock className="size-3.5 text-[#7C3AED]" />
                Total Transit: {formatDuration(analysis.totalTransitSeconds)}
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {analysis.headerEntries.length > 0 && (
        <>
          {/* Authentication Summary Card */}
          <Card className="rounded-3xl border-border/80 shadow-sm">
            <CardHeader>
              <CardTitle>Authentication Summary</CardTitle>
              <CardDescription>
                Extracted from <code className="font-mono text-xs">Authentication-Results</code>,{" "}
                <code className="font-mono text-xs">ARC-Authentication-Results</code>, and{" "}
                <code className="font-mono text-xs">Received-SPF</code>.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-3 @lg/content:grid-cols-2 @3xl/content:grid-cols-4">
                {analysis.authResults.map((item) => {
                  const meta = AUTH_STATUS_META[item.status];
                  const Icon = meta.icon;
                  return (
                    <div
                      key={item.mechanism}
                      className="flex flex-col justify-between gap-2.5 rounded-2xl border border-border/80 bg-muted/20 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-extrabold tracking-tight">
                          {item.label}
                        </span>
                        <Badge variant="outline" className={meta.className}>
                          <Icon className="mr-1 size-3" />
                          {meta.label}
                        </Badge>
                      </div>
                      <p className="text-xs leading-relaxed text-muted-foreground break-words">
                        {item.detail}
                      </p>
                      {(item.domain || item.selector) && (
                        <div className="flex flex-wrap gap-1.5 pt-1 text-[11px] font-mono text-foreground/80">
                          {item.domain && (
                            <span className="rounded bg-muted px-1.5 py-0.5">
                              d={item.domain}
                            </span>
                          )}
                          {item.selector && (
                            <span className="rounded bg-muted px-1.5 py-0.5">
                              s={item.selector}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Hop-by-Hop Routing Timeline */}
          <Card className="rounded-3xl border-border/80 shadow-sm">
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <CardTitle>Hop-by-Hop Routing Timeline</CardTitle>
                    {bottleneckCount > 0 && (
                      <Badge
                        variant="outline"
                        className="border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300"
                      >
                        <AlertTriangle className="mr-1 size-3" />
                        {bottleneckCount} Delay Bottleneck
                      </Badge>
                    )}
                  </div>
                  <CardDescription>
                    Chronological chain from originating server (Hop #1) to final
                    destination inbox, with per-hop transit latency.
                  </CardDescription>
                </div>

                {uniqueIps.length > 0 && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleLookupGeoIp}
                    disabled={geoLoading}
                    className="rounded-full"
                  >
                    {geoLoading ? (
                      <>
                        <Loader2 className="size-3.5 animate-spin" />
                        Looking up {uniqueIps.length} IPs...
                      </>
                    ) : (
                      <>
                        <Globe className="size-3.5 text-[#10B981]" />
                        Lookup Hop GeoIP / ASN ({uniqueIps.length})
                      </>
                    )}
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {geoError && (
                <Alert variant="destructive">
                  <XCircle className="size-4" />
                  <AlertTitle>GeoIP Lookup Notice</AlertTitle>
                  <AlertDescription>{geoError}</AlertDescription>
                </Alert>
              )}

              {analysis.hops.length === 0 ? (
                <p className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                  No <code className="font-mono text-xs">Received:</code> headers
                  were detected in the pasted text.
                </p>
              ) : (
                <div className="space-y-3">
                  {analysis.hops.map((hop) => {
                    const geo = hop.fromIp ? geoMap[hop.fromIp] : undefined;
                    const barPct =
                      hop.delaySeconds !== null
                        ? Math.min(
                            100,
                            Math.max(4, Math.round((hop.delaySeconds / maxDelay) * 100)),
                          )
                        : 0;

                    return (
                      <div
                        key={`${hop.index}-${hop.raw.slice(0, 24)}`}
                        className="rounded-2xl border border-border/80 bg-card p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="flex size-7 items-center justify-center rounded-full bg-gradient-to-br from-[#0EA5E9] to-[#7C3AED] text-xs font-extrabold text-white">
                              {hop.index}
                            </span>
                            <span className="flex flex-wrap items-center gap-1.5 font-mono text-xs font-semibold text-foreground">
                              <Server className="size-3.5 text-muted-foreground" />
                              <span>{hop.fromHost ?? hop.fromIp ?? "origin"}</span>
                              <ArrowRight className="size-3 text-muted-foreground" />
                              <span>{hop.byHost ?? "unknown host"}</span>
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {hop.tls && (
                              <Badge variant="secondary" className="font-mono text-[11px]">
                                {hop.tls}
                              </Badge>
                            )}
                            {hop.withProtocol && (
                              <Badge variant="outline" className="font-mono text-[11px]">
                                {hop.withProtocol}
                              </Badge>
                            )}
                            <Badge
                              variant="outline"
                              className={
                                hop.isDelayBottleneck
                                  ? "border-amber-500/40 bg-amber-500/15 font-mono text-amber-800 dark:text-amber-300"
                                  : "font-mono"
                              }
                            >
                              <Clock className="mr-1 size-3" />
                              {hop.index === 1
                                ? "Origin (0s)"
                                : hop.delaySeconds !== null
                                  ? `+${formatDuration(hop.delaySeconds)}`
                                  : "Unknown delta"}
                            </Badge>
                          </div>
                        </div>

                        {hop.delaySeconds !== null && hop.index > 1 && (
                          <div className="space-y-1">
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                              <div
                                className={
                                  hop.isDelayBottleneck
                                    ? "h-full rounded-full bg-amber-500"
                                    : "h-full rounded-full bg-[#10B981]"
                                }
                                style={{ width: `${barPct}%` }}
                              />
                            </div>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                          <div className="flex flex-wrap items-center gap-2">
                            {hop.fromIp && (
                              <code className="rounded bg-muted px-2 py-0.5 font-mono text-[11px] text-foreground">
                                IP: {hop.fromIp}
                              </code>
                            )}
                            {geo && (
                              <Badge
                                variant="outline"
                                className={
                                  geo.isPrivate
                                    ? "border-border bg-muted text-muted-foreground"
                                    : "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
                                }
                              >
                                <Globe className="mr-1 size-3" />
                                {geo.isPrivate
                                  ? "Internal Network"
                                  : geo.error
                                    ? geo.error
                                    : [
                                        geo.city,
                                        geo.countryCode || geo.country,
                                        geo.asn,
                                        geo.org,
                                      ]
                                        .filter(Boolean)
                                        .join(" · ") || "GeoIP Resolved"}
                              </Badge>
                            )}
                          </div>
                          {hop.timestamp && (
                            <span className="font-mono text-[11px]">
                              {hop.timestamp}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Key Metadata Table */}
          <Card className="rounded-3xl border-border/80 shadow-sm">
            <CardHeader>
              <CardTitle>Key Metadata &amp; Anomaly Checks</CardTitle>
              <CardDescription>
                Surfaces envelope routing headers, client software signatures,
                originating IP, and <code className="font-mono text-xs">Reply-To</code> spoofing mismatches.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {analysis.metadata.replyToMismatch && (
                <Alert variant="destructive">
                  <ShieldAlert className="size-4" />
                  <AlertTitle>Reply-To Mismatch Warning</AlertTitle>
                  <AlertDescription>
                    {analysis.metadata.replyToMismatchReason}
                  </AlertDescription>
                </Alert>
              )}

              <div className="overflow-hidden rounded-2xl border border-border/80">
                <table className="w-full table-fixed text-left text-sm [&_td]:px-2.5 [&_td]:wrap-anywhere [&_th]:px-2.5 [&_th]:align-top @xl/content:[&_td]:px-4 @xl/content:[&_th]:px-4">
                  <tbody className="divide-y divide-border/70">
                    <tr className="bg-muted/20">
                      <th scope="row" className="w-2/5 py-3 font-semibold text-muted-foreground @xl/content:w-44">
                        Subject
                      </th>
                      <td className="py-3 font-medium">
                        {analysis.metadata.subject ?? "-"}
                      </td>
                    </tr>
                    <tr>
                      <th scope="row" className="py-3 font-semibold text-muted-foreground">
                        From
                      </th>
                      <td className="py-3 font-mono text-xs">
                        {analysis.metadata.from ?? "-"}
                      </td>
                    </tr>
                    <tr className="bg-muted/20">
                      <th scope="row" className="py-3 font-semibold text-muted-foreground">
                        Return-Path
                      </th>
                      <td className="py-3 font-mono text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span>{analysis.metadata.returnPath ?? "-"}</span>
                          {analysis.metadata.returnPathMismatch && (
                            <Badge
                              variant="outline"
                              className="h-auto max-w-full py-0.5 whitespace-normal border-amber-500/30 bg-amber-500/15 font-sans text-amber-700 dark:text-amber-300"
                            >
                              Differs from From domain
                            </Badge>
                          )}
                        </div>
                      </td>
                    </tr>
                    <tr>
                      <th scope="row" className="py-3 font-semibold text-muted-foreground">
                        Reply-To
                      </th>
                      <td className="py-3 font-mono text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span>{analysis.metadata.replyTo ?? "Not set (defaults to From)"}</span>
                          {analysis.metadata.replyToMismatch && (
                            <Badge
                              variant="outline"
                              className="h-auto max-w-full py-0.5 whitespace-normal border-destructive/30 bg-destructive/15 font-sans text-destructive"
                            >
                              Mismatch Warning
                            </Badge>
                          )}
                        </div>
                      </td>
                    </tr>
                    <tr className="bg-muted/20">
                      <th scope="row" className="py-3 font-semibold text-muted-foreground">
                        Message-ID
                      </th>
                      <td className="py-3 font-mono text-xs">
                        {analysis.metadata.messageId ?? "-"}
                      </td>
                    </tr>
                    <tr>
                      <th scope="row" className="py-3 font-semibold text-muted-foreground">
                        X-Mailer / Client
                      </th>
                      <td className="py-3 font-mono text-xs">
                        {analysis.metadata.mailer ?? "-"}
                      </td>
                    </tr>
                    <tr className="bg-muted/20">
                      <th scope="row" className="py-3 font-semibold text-muted-foreground">
                        Originating IP
                      </th>
                      <td className="py-3 font-mono text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span>{analysis.metadata.originatingIp ?? "-"}</span>
                          {analysis.metadata.originatingIp &&
                            geoMap[analysis.metadata.originatingIp] &&
                            !geoMap[analysis.metadata.originatingIp].isPrivate &&
                            !geoMap[analysis.metadata.originatingIp].error && (
                              <Badge variant="outline" className="h-auto max-w-full py-0.5 font-sans whitespace-normal">
                                {[
                                  geoMap[analysis.metadata.originatingIp].country,
                                  geoMap[analysis.metadata.originatingIp].asn,
                                  geoMap[analysis.metadata.originatingIp].org,
                                ]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </Badge>
                            )}
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAllHeaders((prev) => !prev)}
                  className="px-0 text-xs text-muted-foreground hover:text-foreground"
                >
                  {showAllHeaders ? (
                    <ChevronUp className="size-3.5" />
                  ) : (
                    <ChevronDown className="size-3.5" />
                  )}
                  {showAllHeaders
                    ? "Hide All Unfolded Headers"
                    : `Inspect All ${analysis.headerEntries.length} Parsed Headers`}
                </Button>

                {showAllHeaders && (
                  <div className="mt-3 max-h-80 overflow-y-auto rounded-2xl border border-border/80 bg-muted/20 p-3 font-mono text-xs">
                    {analysis.headerEntries.map((entry, idx) => (
                      <div
                        key={`${entry.name}-${idx}`}
                        className="border-b border-border/50 py-1.5 last:border-b-0 break-all"
                      >
                        <span className="font-bold text-foreground">
                          {entry.name}:
                        </span>{" "}
                        <span className="text-muted-foreground">
                          {entry.value}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
