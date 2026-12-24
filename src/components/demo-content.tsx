"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { demos } from "@/config/tool-demos";
import type { ToolPath } from "@/config/tool-privacy";
import { generateBusinessEmails } from "@/lib/email-generator/generator";
import { generateEmailPermutations } from "@/lib/email-permutator/permutator";
import { buildMailtoUri } from "@/lib/mailto/builder";
import { extractAndFilterEmails } from "@/lib/email-extractor/extractor";
import { analyzeEmailHeaders } from "@/lib/email-header-analyzer/parser";
import { extractOtpCodes } from "@/lib/temp-mail/otp";
import { Button } from "@/components/ui/button";

function count(value: number, unit: string, plural = unit + "s") {
  return value + " " + (value === 1 ? unit : plural);
}

function preview(path: ToolPath, index: number, input: string) {
  const fixed = demos[path].examples[index].result;
  if (fixed) return fixed;
  if (!input.trim())
    return { headline: "Enter sample text to see a result", lines: [] };
  switch (path) {
    case "/email-extractor": {
      const result = extractAndFilterEmails(input, {
        deduplicate: true,
        sortAlphabetically: true,
        lowercaseAll: true,
        excludeRoleAccounts: true,
        domainFilterMode: "none",
        domainFilterList: "",
      });
      return {
        headline: `${result.emails.length} kept · ${count(result.duplicatesRemoved, "duplicate")} · ${count(result.roleExcludedCount, "role address", "role addresses")}`,
        lines: result.emails,
      };
    }
    case "/email-generator":
    case "/email-permutator": {
      const [firstName, ...rest] = input.trim().split(/\s+/);
      const lastName = rest.join(" ");
      if (!lastName)
        return { headline: "Add a last name to see the patterns", lines: [] };
      if (path === "/email-generator") {
        const groups = generateBusinessEmails({
          firstName,
          lastName,
          company: "example.com",
          role: index ? "support" : "founder",
        });
        const addresses = index
          ? groups.departmentalAlias
          : groups.personalExecutive;
        return {
          headline: "Address ideas",
          lines: addresses.slice(0, 4).map((item) => item.email),
        };
      }
      const { permutations } = generateEmailPermutations({
        firstName,
        lastName,
        middleInitial: index ? "J" : "",
        domains: ["example.com"],
      });
      const examples = index
        ? permutations.filter((item) => item.group === "middle")
        : permutations;
      return {
        headline: `${permutations.length} possible patterns`,
        lines: examples.slice(0, 4).map((item) => item.email),
      };
    }
    case "/mailto-generator": {
      const uri = buildMailtoUri({
        to: index ? "sales@example.com" : "support@example.com",
        cc: "",
        bcc: "",
        subject: input.toWellFormed(),
        body: "",
      });
      return { headline: "Encoded link", lines: [uri] };
    }
    case "/email-header-analyzer": {
      const { hops, totalTransitSeconds, authResults } =
        analyzeEmailHeaders(input);
      return {
        headline: `${count(hops.length, "hop")} · ${totalTransitSeconds === null ? "Time unknown" : count(totalTransitSeconds, "second")}`,
        lines: authResults
          .filter((item) => item.status !== "missing" && item.status !== "none")
          .map((item) => item.label + " · " + item.status),
      };
    }
    case "/temp-mail": {
      const codes = extractOtpCodes("", input, "");
      return {
        headline: codes.length
          ? count(codes.length, "verification code")
          : "No verification code found",
        lines: codes.map((item) => item.code),
      };
    }
    default:
      return { headline: "No example available", lines: [] };
  }
}

export default function DemoContent({ path }: { path: ToolPath }) {
  const demo = demos[path];
  const [index, setIndex] = useState(0);
  const [edit, setEdit] = useState<string | null>(null);
  const sample = demo.examples[index];
  const input = edit ?? sample.input;
  const result = preview(path, index, input);
  const single = [
    "/email-permutator",
    "/email-generator",
    "/mailto-generator",
  ].includes(path);
  return (
    <div className="space-y-4">
      <div role="group" aria-label="Examples" className="flex flex-wrap gap-2">
        {demo.examples.map(({ label }, i) => (
          <Button
            key={label}
            className="min-h-11 rounded-full"
            variant={i === index ? "default" : "outline"}
            aria-pressed={i === index}
            onClick={() => {
              setIndex(i);
              setEdit(null);
            }}
          >
            {label}
          </Button>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">{demo.hint}</p>
      <div className="text-sm font-semibold">
        {sample.result ? (
          <>
            {demo.field}
            <span className="mt-2 block whitespace-pre-wrap rounded-xl border p-3 font-mono text-sm font-normal [overflow-wrap:anywhere]">
              {input}
            </span>
          </>
        ) : (
          <label className="block">
            {demo.field}
            <textarea
              rows={single ? 1 : path === "/email-header-analyzer" ? 5 : 3}
              maxLength={single ? 100 : 2000}
              autoComplete="off"
              spellCheck={false}
              className="mt-2 block min-h-11 w-full resize-y rounded-xl border bg-background p-3 font-mono text-base font-normal text-foreground focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
              value={input}
              onChange={(e) => setEdit(e.target.value)}
            />
          </label>
        )}
      </div>
      <div
        role="status"
        aria-atomic="true"
        className="space-y-2 rounded-xl border bg-muted/60 p-4 text-sm [overflow-wrap:anywhere]"
      >
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          {sample.result ? "Simulated result" : "Local result"}
        </p>
        <p className="text-lg font-bold">{result.headline}</p>
        {result.lines.map((line, i) => (
          <p className={sample.result ? "" : "font-mono"} key={i}>
            {line}
          </p>
        ))}
      </div>
      {edit !== null && (
        <Button
          variant="outline"
          className="min-h-11"
          onClick={() => setEdit(null)}
        >
          <RotateCcw />
          Reset sample
        </Button>
      )}
    </div>
  );
}
