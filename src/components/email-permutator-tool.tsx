"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  Download,
  ListPlus,
  Plus,
  ShieldCheck,
  Shuffle,
  Trash2,
} from "lucide-react";

import { EMAIL_VALIDATOR_BATCH_KEY } from "@/components/email-validator-tool";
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
  exportPermutationsCsv,
  exportPermutationsNewline,
  generateEmailPermutations,
  MAX_PERMUTATOR_DOMAINS,
} from "@/lib/email-permutator/permutator";
import type { PermutationGroup } from "@/lib/email-permutator/types";

const GROUP_LABELS: Record<"all" | PermutationGroup, string> = {
  all: "All Patterns",
  standard: "Standard",
  initial: "Initials",
  reversed: "Reversed",
  middle: "Middle Initial",
};

export function EmailPermutatorTool() {
  const router = useRouter();
  const [firstName, setFirstName] = useState("Alex");
  const [middleInitial, setMiddleInitial] = useState("");
  const [lastName, setLastName] = useState("Rivera");
  const [domains, setDomains] = useState<string[]>(["company.com"]);

  const [groupFilter, setGroupFilter] = useState<"all" | PermutationGroup>(
    "all",
  );
  const [domainFilter, setDomainFilter] = useState<string>("all");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const result = useMemo(
    () =>
      generateEmailPermutations({
        firstName,
        middleInitial,
        lastName,
        domains,
      }),
    [firstName, middleInitial, lastName, domains],
  );

  const visiblePermutations = useMemo(() => {
    return result.permutations.filter((item) => {
      if (groupFilter !== "all" && item.group !== groupFilter) return false;
      if (domainFilter !== "all" && item.domain !== domainFilter) return false;
      return true;
    });
  }, [result.permutations, groupFilter, domainFilter]);

  function handleDomainChange(index: number, value: string) {
    setDomains((prev) => prev.map((d, i) => (i === index ? value : d)));
  }

  function handleAddDomain() {
    setDomains((prev) =>
      prev.length < MAX_PERMUTATOR_DOMAINS ? [...prev, ""] : prev,
    );
  }

  function handleRemoveDomain(index: number) {
    setDomains((prev) =>
      prev.length > 1 ? prev.filter((_, i) => i !== index) : prev,
    );
  }

  async function handleCopy(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((curr) => (curr === key ? null : curr));
      }, 1800);
    } catch {
      // Ignore clipboard failures
    }
  }

  function handleDownloadCsv() {
    const emails = visiblePermutations.map((item) => item.email);
    const csv = exportPermutationsCsv(emails);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `email-permutations-${result.domains[0] ?? "list"}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function handleVerifyThese() {
    const emails = visiblePermutations.map((item) => item.email);
    if (emails.length === 0) return;

    try {
      window.sessionStorage.setItem(
        EMAIL_VALIDATOR_BATCH_KEY,
        JSON.stringify(emails),
      );
      router.push("/email-validator?batch=permutator");
    } catch {
      const compact = emails.slice(0, 35).join(",");
      router.push(`/email-validator?emails=${encodeURIComponent(compact)}`);
    }
  }

  const allEmailStrings = visiblePermutations.map((item) => item.email);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6">
      <ToolHero
        title="Email Permutator"
        description="Generate 30+ standard B2B corporate email permutations across up to 3 domains and send them straight to the Email Validator."
        icon={Shuffle}
        gradientClass="bg-gradient-to-br from-[#7C3AED] to-[#EC4899] text-white"
        badgeText="30+ Formats"
      />

      <Card>
        <CardHeader>
          <CardTitle>Prospect &amp; Domain Inputs</CardTitle>
          <CardDescription>
            Enter a name and up to 3 company domains. Patterns update
            instantly as you type.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label
                htmlFor="perm-first"
                className="text-xs font-medium text-foreground"
              >
                First Name
              </label>
              <Input
                id="perm-first"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Alex"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="perm-middle"
                className="text-xs font-medium text-foreground"
              >
                Middle Initial (optional)
              </label>
              <Input
                id="perm-middle"
                value={middleInitial}
                maxLength={2}
                onChange={(e) => setMiddleInitial(e.target.value)}
                placeholder="M"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="perm-last"
                className="text-xs font-medium text-foreground"
              >
                Last Name
              </label>
              <Input
                id="perm-last"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Rivera"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-foreground">
                Company Domains ({domains.length}/{MAX_PERMUTATOR_DOMAINS})
              </span>
              {domains.length < MAX_PERMUTATOR_DOMAINS && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleAddDomain}
                >
                  <Plus className="size-3.5" />
                  Add Domain
                </Button>
              )}
            </div>

            <div className="grid gap-2 sm:grid-cols-3">
              {domains.map((domainValue, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <Input
                    aria-label={`Company domain ${idx + 1}`}
                    value={domainValue}
                    onChange={(e) => handleDomainChange(idx, e.target.value)}
                    placeholder={
                      idx === 0
                        ? "company.com"
                        : idx === 1
                          ? "company.io"
                          : "getcompany.com"
                    }
                  />
                  {domains.length > 1 && (
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      aria-label={`Remove domain ${idx + 1}`}
                      onClick={() => handleRemoveDomain(idx)}
                    >
                      <Trash2 className="size-3.5 text-muted-foreground" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <Badge variant="secondary" className="gap-1">
                <ListPlus className="size-3" />
                {visiblePermutations.length} permutations
              </Badge>
              <span>
                across {result.domains.length}{" "}
                {result.domains.length === 1 ? "domain" : "domains"}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                disabled={visiblePermutations.length === 0}
                onClick={handleVerifyThese}
              >
                <ShieldCheck className="size-4" />
                Verify These ({visiblePermutations.length})
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={visiblePermutations.length === 0}
                onClick={() =>
                  void handleCopy(
                    exportPermutationsNewline(allEmailStrings),
                    "all",
                  )
                }
              >
                {copiedKey === "all" ? (
                  <>
                    <Check className="size-4 text-emerald-600" />
                    Copied All
                  </>
                ) : (
                  <>
                    <Copy className="size-4" />
                    Copy All (Newline)
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={visiblePermutations.length === 0}
                onClick={handleDownloadCsv}
              >
                <Download className="size-4" />
                Download CSV
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle>Generated Permutations</CardTitle>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(GROUP_LABELS) as ("all" | PermutationGroup)[]).map(
                (groupKey) => {
                  if (groupKey === "middle" && !middleInitial.trim()) {
                    return null;
                  }
                  return (
                    <Button
                      key={groupKey}
                      type="button"
                      size="sm"
                      variant={groupFilter === groupKey ? "default" : "outline"}
                      onClick={() => setGroupFilter(groupKey)}
                    >
                      {GROUP_LABELS[groupKey]}
                    </Button>
                  );
                },
              )}
            </div>
          </div>

          {result.domains.length > 1 && (
            <div className="flex flex-wrap gap-1.5 pt-2">
              <Button
                type="button"
                size="sm"
                variant={domainFilter === "all" ? "secondary" : "ghost"}
                onClick={() => setDomainFilter("all")}
              >
                All Domains
              </Button>
              {result.domains.map((dom) => (
                <Button
                  key={dom}
                  type="button"
                  size="sm"
                  variant={domainFilter === dom ? "secondary" : "ghost"}
                  onClick={() => setDomainFilter(dom)}
                  className="font-mono text-xs"
                >
                  {dom}
                </Button>
              ))}
            </div>
          )}
        </CardHeader>

        <CardContent>
          {visiblePermutations.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Enter a first name, last name, and at least one valid domain (e.g.{" "}
              <code className="font-mono">company.com</code>) to generate
              permutations.
            </p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {visiblePermutations.map((item) => {
                const isCopied = copiedKey === item.email;
                return (
                  <div
                    key={item.email}
                    className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-mono text-sm text-foreground">
                        {item.email}
                      </p>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        {item.pattern}
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      aria-label={`Copy ${item.email}`}
                      onClick={() => void handleCopy(item.email, item.email)}
                    >
                      {isCopied ? (
                        <Check className="size-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="size-3.5" />
                      )}
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
