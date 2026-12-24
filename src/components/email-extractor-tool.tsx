"use client";

import { type DragEvent, useMemo, useRef, useState } from "react";
import {
  BarChart3,
  Check,
  Copy,
  Download,
  FileUp,
  Filter,
  Lock,
  Trash2,
} from "lucide-react";

import { WizardIcon } from "@/components/icons/wizard-icon";
import { Badge } from "@/components/ui/badge";
import { ToolHero } from "@/components/tool-hero";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  extractAndFilterEmails,
  formatExtractedEmails,
} from "@/lib/email-extractor/extractor";
import type {
  DomainFilterMode,
  ExportDelimiterFormat,
} from "@/lib/email-extractor/types";

const SAMPLE_MESSY_DUMP = `2026-12-13 10:14:21 INFO outbound lead="Alex Rivera" <alex@acmelabs.io>
<a href="mailto:sarah.chen@northstar.co?subject=Demo">Sarah Chen</a>
CC: sales@acmelabs.io; noreply@github.com; Alex@AcmeLabs.io
CSV row: "Jordan Lee",jordan.lee@gmail.com,"VP Growth"
&lt;maya@acmelabs.io&gt;, support@northstar.co, jordan.lee@gmail.com
<img src="hero-logo@2x.png" alt="Logo" />`;

export function EmailExtractorTool() {
  const [rawText, setRawText] = useState("");
  const [loadedFileName, setLoadedFileName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [deduplicate, setDeduplicate] = useState(true);
  const [sortAlphabetically, setSortAlphabetically] = useState(true);
  const [lowercaseAll, setLowercaseAll] = useState(true);
  const [excludeRoleAccounts, setExcludeRoleAccounts] = useState(true);
  const [domainFilterMode, setDomainFilterMode] =
    useState<DomainFilterMode>("none");
  const [domainFilterList, setDomainFilterList] = useState("");

  const [copiedFormat, setCopiedFormat] =
    useState<ExportDelimiterFormat | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const extraction = useMemo(
    () =>
      extractAndFilterEmails(rawText, {
        deduplicate,
        sortAlphabetically,
        lowercaseAll,
        excludeRoleAccounts,
        domainFilterMode,
        domainFilterList,
      }),
    [
      rawText,
      deduplicate,
      sortAlphabetically,
      lowercaseAll,
      excludeRoleAccounts,
      domainFilterMode,
      domainFilterList,
    ],
  );

  function readLocalFile(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === "string" ? reader.result : "";
      setRawText(content);
      setLoadedFileName(file.name);
    };
    reader.readAsText(file);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      readLocalFile(file);
    }
  }

  async function handleCopy(format: Exclude<ExportDelimiterFormat, "csv">) {
    const output = formatExtractedEmails(extraction.emails, format);
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopiedFormat(format);
      setTimeout(() => {
        setCopiedFormat((curr) => (curr === format ? null : curr));
      }, 1800);
    } catch {
      // Ignore clipboard failures
    }
  }

  function handleDownloadCsv() {
    if (extraction.emails.length === 0) return;
    const csv = formatExtractedEmails(extraction.emails, "csv");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "extracted-emails.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6">
      <ToolHero
        title="Email Extractor"
        description="Harvest, clean, deduplicate, and filter email addresses from messy text, HTML, CSVs, or logs."
        icon={Filter}
        gradientClass="bg-gradient-to-br from-[#14B8A6] to-[#4F46E5] text-white"
        badgeText="FileReader"
        extra={
          <Badge variant="outline" className="gap-1.5 rounded-full bg-background/80 px-3 py-1">
            <Lock className="size-3.5 text-[#10B981]" />
            100% Client-Side (No Upload)
          </Badge>
        }
      />

      <div className="grid grid-cols-1 gap-4 @3xl/content:grid-cols-12 @3xl/content:gap-6">
        <div className="min-w-0 space-y-6 @3xl/content:col-span-8">
          <Card
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={isDragging ? "ring-2 ring-primary" : undefined}
          >
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>Paste Text or Drop a File</CardTitle>
                  <CardDescription>
                    Supports raw text, HTML source, CSVs, or{" "}
                    <code className="font-mono text-xs">.txt</code> /{" "}
                    <code className="font-mono text-xs">.log</code> files via
                    local <code className="font-mono text-xs">FileReader</code>.
                  </CardDescription>
                </div>
                <div className="flex flex-wrap gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".txt,.log,.csv,.html,.htm,.eml,.json,.md"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) readLocalFile(file);
                      e.target.value = "";
                    }}
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <FileUp className="size-3.5" />
                    Choose File
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setRawText(SAMPLE_MESSY_DUMP);
                      setLoadedFileName(null);
                    }}
                  >
                    <WizardIcon className="size-3.5" />
                    Sample
                  </Button>
                  {rawText && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setRawText("");
                        setLoadedFileName(null);
                      }}
                    >
                      <Trash2 className="size-3.5" />
                      Clear
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {loadedFileName && (
                <p className="text-xs text-muted-foreground">
                  Loaded locally from:{" "}
                  <code className="font-mono wrap-anywhere text-foreground">
                    {loadedFileName}
                  </code>
                </p>
              )}

              <textarea
                rows={9}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="Paste messy text, HTML source, CSV rows, or drop a .txt / .log file here..."
                className="w-full rounded-lg border border-input bg-transparent px-3 py-2.5 font-mono text-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
              />

              <div className="space-y-3 border-t pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-muted-foreground">
                    Controls:
                  </span>
                  {(
                    [
                      ["Deduplicate", deduplicate, setDeduplicate],
                      [
                        "Sort Alphabetically",
                        sortAlphabetically,
                        setSortAlphabetically,
                      ],
                      ["Lowercase All", lowercaseAll, setLowercaseAll],
                      [
                        "Exclude Role Accounts",
                        excludeRoleAccounts,
                        setExcludeRoleAccounts,
                      ],
                    ] as const
                  ).map(([label, active, setter]) => (
                    <Button
                      key={label}
                      type="button"
                      size="sm"
                      variant={active ? "default" : "outline"}
                      onClick={() => setter((prev) => !prev)}
                    >
                      {active && <Check className="size-3.5" />}
                      {label}
                    </Button>
                  ))}
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-1.5">
                    <Filter className="size-3.5 text-muted-foreground" />
                    <span className="text-xs font-medium text-muted-foreground">
                      Domain Filter:
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        ["none", "All"],
                        ["exclude", "Exclude"],
                        ["include", "Include Only"],
                      ] as const
                    ).map(([mode, label]) => (
                      <Button
                        key={mode}
                        type="button"
                        size="sm"
                        variant={
                          domainFilterMode === mode ? "secondary" : "outline"
                        }
                        onClick={() => setDomainFilterMode(mode)}
                      >
                        {label}
                      </Button>
                    ))}
                  </div>
                  {domainFilterMode !== "none" && (
                    <Input
                      value={domainFilterList}
                      onChange={(e) => setDomainFilterList(e.target.value)}
                      placeholder="gmail.com, yahoo.com"
                      className="flex-1 font-mono text-xs"
                    />
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>
                    Extracted Emails ({extraction.emails.length})
                  </CardTitle>
                  <CardDescription>
                    Copy in your preferred delimiter or export as CSV.
                  </CardDescription>
                </div>

                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      ["comma", "Copy Comma"],
                      ["semicolon", "Copy Semicolon (Outlook)"],
                      ["newline", "Copy Newline"],
                    ] as const
                  ).map(([fmt, label]) => (
                    <Button
                      key={fmt}
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={extraction.emails.length === 0}
                      onClick={() => void handleCopy(fmt)}
                    >
                      {copiedFormat === fmt ? (
                        <>
                          <Check className="size-3.5 text-emerald-600" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="size-3.5" />
                          {label}
                        </>
                      )}
                    </Button>
                  ))}
                  <Button
                    type="button"
                    size="sm"
                    disabled={extraction.emails.length === 0}
                    onClick={handleDownloadCsv}
                  >
                    <Download className="size-3.5" />
                    Download CSV
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent>
              {extraction.emails.length === 0 ? (
                <p className="rounded-lg border border-dashed py-8 text-center text-sm text-muted-foreground">
                  No matching email addresses extracted yet. Paste text or drop
                  a file above.
                </p>
              ) : (
                <pre className="max-h-72 overflow-auto rounded-lg border bg-muted/30 p-3.5 font-mono text-xs leading-relaxed">
                  {extraction.emails.join("\n")}
                </pre>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="min-w-0 space-y-6 @3xl/content:col-span-4">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <BarChart3 className="size-4 text-muted-foreground" />
                <CardTitle>Summary Breakdown</CardTitle>
              </div>
              <CardDescription>
                Live extraction and cleanup metrics.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between rounded-lg border px-3 py-2">
                <span className="text-muted-foreground">Total Found (Raw)</span>
                <span className="font-mono font-semibold">
                  {extraction.totalRawMatches}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border px-3 py-2">
                <span className="text-muted-foreground">
                  Duplicates Removed
                </span>
                <span className="font-mono font-semibold">
                  {extraction.duplicatesRemoved}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border px-3 py-2">
                <span className="text-muted-foreground">
                  Role Accounts Excluded
                </span>
                <span className="font-mono font-semibold">
                  {extraction.roleExcludedCount}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border px-3 py-2">
                <span className="text-muted-foreground">Domain Filtered</span>
                <span className="font-mono font-semibold">
                  {extraction.domainFilteredCount}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-primary/30 bg-primary/5 px-3 py-2.5">
                <span className="font-medium text-foreground">
                  Final Extracted
                </span>
                <span className="font-mono text-base font-semibold text-primary">
                  {extraction.emails.length}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Top Domains Extracted</CardTitle>
              <CardDescription>
                Most frequent domains in your cleaned list.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {extraction.topDomains.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  Domain distribution appears once emails are extracted.
                </p>
              ) : (
                extraction.topDomains.map((stat) => (
                  <div key={stat.domain} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="truncate font-mono font-medium">
                        {stat.domain}
                      </span>
                      <span className="shrink-0 font-mono text-muted-foreground">
                        {stat.count} ({stat.percentage}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${Math.max(4, stat.percentage)}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
