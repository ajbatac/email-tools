"use client";

import { reportLimited, serviceFetch } from "@/lib/service-monitor";

import { type FormEvent, useMemo, useState } from "react";
import {
  AtSign,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileSpreadsheet,
  FileText,
  Globe,
  HelpCircle,
  Loader2,
  User,
  XCircle,
} from "lucide-react";

import { WizardIcon } from "@/components/icons/wizard-icon";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ToolHero } from "@/components/tool-hero";
import { Badge } from "@/components/ui/badge";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  buildNamingPolicyCsv,
  buildNamingPolicyMarkdown,
  generateBusinessEmails,
  ROLE_OPTIONS,
} from "@/lib/email-generator/generator";
import type {
  DepartmentRole,
  DomainCheckResult,
  GeneratedAddress,
} from "@/lib/email-generator/types";

function AddressListCard({
  title,
  description,
  icon: Icon,
  items,
  copiedEmail,
  onCopy,
}: {
  title: string;
  description: string;
  icon: typeof User;
  items: GeneratedAddress[];
  copiedEmail: string | null;
  onCopy: (email: string) => void;
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Icon className="size-4 text-muted-foreground" />
            <CardTitle>{title}</CardTitle>
          </div>
          <Badge variant="outline">{items.length}</Badge>
        </div>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {items.map((item) => {
          const isCopied = copiedEmail === item.email;
          return (
            <div
              key={item.email}
              className="flex flex-col gap-2 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="truncate font-mono text-sm font-medium text-foreground">
                    {item.email}
                  </span>
                  <Badge variant="secondary" className="font-mono text-[11px]">
                    {item.pattern}
                  </Badge>
                  {item.recommended && (
                    <Badge
                      variant="outline"
                      className="border-emerald-500/30 bg-emerald-500/10 text-[11px] text-emerald-700 dark:text-emerald-300"
                    >
                      Recommended
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {item.description}
                </p>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="shrink-0"
                onClick={() => onCopy(item.email)}
              >
                {isCopied ? (
                  <>
                    <Check className="size-3.5 text-emerald-600" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="size-3.5" />
                    Copy
                  </>
                )}
              </Button>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

export function EmailGeneratorTool() {
  const [firstName, setFirstName] = useState("Alex");
  const [lastName, setLastName] = useState("Rivera");
  const [company, setCompany] = useState("Acme Labs");
  const [role, setRole] = useState<DepartmentRole>("founder");

  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);
  const [copiedPolicy, setCopiedPolicy] = useState<"md" | "csv" | null>(null);

  const [domainResult, setDomainResult] = useState<DomainCheckResult | null>(
    null,
  );
  const [checkingDomain, setCheckingDomain] = useState(false);
  const [domainError, setDomainError] = useState<string | null>(null);

  const groups = useMemo(
    () =>
      generateBusinessEmails({
        firstName,
        lastName,
        company,
        role,
      }),
    [firstName, lastName, company, role],
  );

  async function handleCopyEmail(email: string) {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(email);
      setTimeout(() => {
        setCopiedEmail((curr) => (curr === email ? null : curr));
      }, 1800);
    } catch {
      // Ignore clipboard failures
    }
  }

  async function handleCopyPolicy(format: "md" | "csv") {
    const content =
      format === "md"
        ? buildNamingPolicyMarkdown({ firstName, lastName, company, role }, groups)
        : buildNamingPolicyCsv({ firstName, lastName, company, role }, groups);

    try {
      await navigator.clipboard.writeText(content);
      setCopiedPolicy(format);
      setTimeout(() => {
        setCopiedPolicy((curr) => (curr === format ? null : curr));
      }, 2000);
    } catch {
      // Ignore clipboard failures
    }
  }

  function handleDownloadPolicy(format: "md" | "csv") {
    const content =
      format === "md"
        ? buildNamingPolicyMarkdown({ firstName, lastName, company, role }, groups)
        : buildNamingPolicyCsv({ firstName, lastName, company, role }, groups);

    const mime =
      format === "md"
        ? "text/markdown;charset=utf-8"
        : "text/csv;charset=utf-8";
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `email-naming-policy-${groups.domain}.${format}`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function handleCheckDomain(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    setCheckingDomain(true);
    setDomainError(null);

    try {
      const response = await serviceFetch("/email-generator", "/api/email-generator/domain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain: company }),
      });

      const payload = (await response.json()) as
        | DomainCheckResult
        | { error?: string };

      if (!response.ok) {
        throw new Error(
          "error" in payload && payload.error
            ? payload.error
            : "Domain availability check failed.",
        );
      }

      if ("status" in payload && payload.status === "unknown") reportLimited("/email-generator");
      setDomainResult(payload as DomainCheckResult);
    } catch (err) {
      setDomainError(
        err instanceof Error ? err.message : "Failed to check domain.",
      );
    } finally {
      setCheckingDomain(false);
    }
  }

  const selectedRoleLabel =
    ROLE_OPTIONS.find((r) => r.value === role)?.label ?? "Founder / Executive";

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6">
      <ToolHero
        toolPath="/email-generator"
        title="Business Email Name Generator"
        description="Generate clean, consistent email naming conventions across executive, departmental, and short formats, and check live brand domain availability."
        icon={AtSign}
        gradientClass="bg-gradient-to-br from-[#FFDD00] to-[#F59E0B] text-[#111827]"
        badgeText="DNS + RDAP"
      />

      <Card className="rounded-3xl border-border/80 shadow-sm">
        <CardHeader>
          <CardTitle>Team &amp; Brand Details</CardTitle>
          <CardDescription>
            Suggestions update live as you type. Enter either a brand name (e.g.{" "}
            <code className="font-mono text-xs">Acme Labs</code>) or an exact
            domain (e.g.{" "}
            <code className="font-mono text-xs">acmelabs.io</code>).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCheckDomain} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="gen-first-name"
                  className="text-xs font-medium text-foreground"
                >
                  First Name
                </label>
                <Input
                  id="gen-first-name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Alex"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="gen-last-name"
                  className="text-xs font-medium text-foreground"
                >
                  Last Name
                </label>
                <Input
                  id="gen-last-name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Rivera"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="gen-company"
                  className="text-xs font-medium text-foreground"
                >
                  Company / Brand or Domain
                </label>
                <Input
                  id="gen-company"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Acme Labs or acme.io"
                />
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-foreground">
                  Department / Role
                </span>
                <Select
                  value={role}
                  onValueChange={(value) => {
                    if (value) setRole(value as DepartmentRole);
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue>{selectedRoleLabel}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {ROLE_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Globe className="size-3.5" />
                <span>Target domain:</span>
                <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground">
                  {groups.domain}
                </code>
              </div>

              <Button type="submit" disabled={checkingDomain || !company.trim()}>
                {checkingDomain ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Checking DNS/RDAP...
                  </>
                ) : (
                  <>
                    <Globe className="size-4" />
                    Check Domain Availability
                  </>
                )}
              </Button>
            </div>
          </form>

          {domainError && (
            <Alert variant="destructive" className="mt-4">
              <XCircle className="size-4" />
              <AlertTitle>Domain Check Error</AlertTitle>
              <AlertDescription>{domainError}</AlertDescription>
            </Alert>
          )}

          {domainResult && (
            <div className="mt-4 rounded-lg border bg-muted/30 p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {domainResult.status === "available" ? (
                    <CheckCircle2 className="size-4 text-emerald-600" />
                  ) : domainResult.status === "registered" ? (
                    <Building2 className="size-4 text-amber-600" />
                  ) : (
                    <HelpCircle className="size-4 text-muted-foreground" />
                  )}
                  <span className="font-mono text-sm font-semibold">
                    {domainResult.domain}
                  </span>
                </div>
                <Badge
                  variant="outline"
                  className={
                    domainResult.status === "available"
                      ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      : domainResult.status === "registered"
                        ? "border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300"
                        : "border-border bg-muted text-muted-foreground"
                  }
                >
                  {domainResult.status === "available"
                    ? "Available to Buy"
                    : domainResult.status === "registered"
                      ? "Registered"
                      : "Unknown"}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {domainResult.reason}
              </p>
              {(domainResult.registrar ||
                domainResult.expiresAt ||
                domainResult.nameServers.length > 0) && (
                <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-xs text-muted-foreground">
                  {domainResult.registrar && (
                    <span>
                      Registrar:{" "}
                      <strong className="text-foreground">
                        {domainResult.registrar}
                      </strong>
                    </span>
                  )}
                  {domainResult.expiresAt && (
                    <span>
                      Expires:{" "}
                      <strong className="font-mono text-foreground">
                        {domainResult.expiresAt.slice(0, 10)}
                      </strong>
                    </span>
                  )}
                  {domainResult.nameServers.length > 0 && (
                    <span>
                      NS:{" "}
                      <code className="font-mono text-foreground">
                        {domainResult.nameServers.slice(0, 2).join(", ")}
                      </code>
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <CardTitle>Export Team Naming Policy</CardTitle>
              <CardDescription>
                Share standardized email conventions with IT, HR, or teammates.
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void handleCopyPolicy("md")}
              >
                {copiedPolicy === "md" ? (
                  <>
                    <Check className="size-3.5 text-emerald-600" />
                    Copied Markdown
                  </>
                ) : (
                  <>
                    <FileText className="size-3.5" />
                    Copy Markdown
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleDownloadPolicy("md")}
              >
                <Download className="size-3.5" />
                .md
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void handleCopyPolicy("csv")}
              >
                {copiedPolicy === "csv" ? (
                  <>
                    <Check className="size-3.5 text-emerald-600" />
                    Copied CSV
                  </>
                ) : (
                  <>
                    <FileSpreadsheet className="size-3.5" />
                    Copy CSV
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleDownloadPolicy("csv")}
              >
                <Download className="size-3.5" />
                .csv
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="space-y-4">
        <AddressListCard
          title="Personal Executive"
          description="Primary individual addresses for founders, executives, and team members."
          icon={User}
          items={groups.personalExecutive}
          copiedEmail={copiedEmail}
          onCopy={(email) => void handleCopyEmail(email)}
        />

        <AddressListCard
          title="Departmental / Alias"
          description="Shared functional inboxes prioritized for your selected department/role."
          icon={Briefcase}
          items={groups.departmentalAlias}
          copiedEmail={copiedEmail}
          onCopy={(email) => void handleCopyEmail(email)}
        />

        <AddressListCard
          title="Short / Creative"
          description="Compact initial-based and conversational addresses for founders and freelancers."
          icon={WizardIcon}
          items={groups.shortCreative}
          copiedEmail={copiedEmail}
          onCopy={(email) => void handleCopyEmail(email)}
        />
      </div>
    </div>
  );
}
