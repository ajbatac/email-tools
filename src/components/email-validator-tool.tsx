"use client";

import { Tabs } from "@base-ui/react/tabs";
import { MAX_BATCH_SIZE, parseBatch } from "@/lib/email-validator/batch";
import { serviceFetch } from "@/lib/service-monitor";

import {
  type FormEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import Script from "next/script";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  HelpCircle,
  ListChecks,
  Loader2,
  Mail,
  Server,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  XCircle,
} from "lucide-react";

import { WizardIcon } from "@/components/icons/wizard-icon";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { GuideStep } from "@/components/tool-guides";
import {
  cleanedList,
  permutations,
  EMAIL_VALIDATOR_BATCH_KEY,
} from "@/lib/tool-handoff";
import { downloadCsv } from "@/lib/download-csv";
import { formatValidationReport } from "@/lib/email-validator/report";
import { downloadEmails } from "@/lib/email-extractor/download";
import { ValidatorImport } from "@/components/validator-import";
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
  TURNSTILE_ACTION,
  type TurnstileConfigStatus,
} from "@/lib/email-validator/turnstile";
import type {
  EmailValidationResult,
  VerificationStatus,
} from "@/lib/email-validator/types";

type TurnstileWidgetId = string;
type TurnstileApi = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      size: "compact" | "normal";
      callback: (token: string) => void;
      "expired-callback"?: () => void;
      "error-callback"?: () => void;
    },
  ) => TurnstileWidgetId;
  reset: (widgetId: TurnstileWidgetId) => void;
  remove?: (widgetId: TurnstileWidgetId) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

interface TurnstileClientConfig {
  loaded: boolean;
  failed?: boolean;
  configured: boolean;
  siteKey: string | null;
}

const STATUS_META: Record<
  VerificationStatus,
  {
    label: string;
    badgeClass: string;
    icon: typeof CheckCircle2;
  }
> = {
  valid: {
    label: "Valid",
    badgeClass:
      "border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    icon: CheckCircle2,
  },
  invalid: {
    label: "Invalid",
    badgeClass:
      "border-destructive/30 bg-destructive/15 text-destructive dark:text-red-300",
    icon: XCircle,
  },
  risky: {
    label: "Risky",
    badgeClass:
      "border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300",
    icon: AlertTriangle,
  },
  unknown: {
    label: "Unknown",
    badgeClass: "border-border bg-muted text-muted-foreground",
    icon: HelpCircle,
  },
};

function CheckRow({
  title,
  statusLabel,
  tone,
  detail,
  extra,
}: {
  title: string;
  statusLabel: string;
  tone: "pass" | "warn" | "fail" | "neutral";
  detail: string;
  extra?: React.ReactNode;
}) {
  const toneClasses: Record<typeof tone, string> = {
    pass: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    warn: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    fail: "border-destructive/30 bg-destructive/10 text-destructive dark:text-red-300",
    neutral: "border-border bg-muted text-muted-foreground",
  };

  return (
    <div className="flex flex-col gap-2 rounded-lg border p-3.5 sm:flex-row sm:items-start sm:justify-between">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">{title}</span>
          <Badge variant="outline" className={toneClasses[tone]}>
            {statusLabel}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">{detail}</p>
        {extra}
      </div>
    </div>
  );
}

interface BatchVerificationSummary {
  total: number;
  valid: number;
  risky: number;
  unknown: number;
  invalid: number;
}

export function EmailValidatorTool() {
  const searchParams = useSearchParams();
  const source = searchParams.get("batch");
  const fromExtractor = source === "extractor";
  const fromPermutator = source === "permutator";
  const singleParam = searchParams.get("email")?.trim();
  const emailsParam = searchParams.get("emails")?.trim();
  const [bulk, setBulk] = useState(
    Boolean(fromExtractor || fromPermutator || emailsParam),
  );
  const detailsRef = useRef<HTMLDivElement>(null);
  const bulkInput = useRef<HTMLTextAreaElement>(null);
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [singleResult, setResult] = useState<EmailValidationResult | null>(
    null,
  );
  const [inspected, setInspected] = useState<EmailValidationResult | null>(
    null,
  );
  const result = bulk ? inspected : singleResult;
  const [remaining, setRemaining] = useState<{
    single?: number;
    bulk?: number;
  }>({});
  const rateLimitRemaining = remaining[bulk ? "bulk" : "single"];

  const [bulkText, setBulkText] = useState("");
  const { emails: queuedEmails, duplicates, limitError } = parseBatch(bulkText);
  const [batchLoading, setBatchLoading] = useState(false);
  const [batchError, setBatchError] = useState<string | null>(null);
  const [batchResults, setBatchResults] = useState<EmailValidationResult[]>([]);
  const [batchSummary, setBatchSummary] =
    useState<BatchVerificationSummary | null>(null);
  const [batchFilter, setBatchFilter] = useState<"all" | VerificationStatus>(
    "all",
  );

  const [turnstileConfig, setTurnstileConfig] = useState<TurnstileClientConfig>(
    {
      loaded: false,
      configured: false,
      siteKey: null,
    },
  );
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileContainerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<TurnstileWidgetId | null>(null);

  const [attempt, setAttempt] = useState(0);
  const [challengeFailed, setChallengeFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    async function loadConfig() {
      try {
        const response = await fetch("/api/email-validator", {
          cache: "no-store",
          signal: AbortSignal.any([
            controller.signal,
            AbortSignal.timeout(10000),
          ]),
        });
        if (!response.ok) throw new Error();
        const { turnstile } = (await response.json()) as {
          turnstile: TurnstileConfigStatus;
        };
        if (
          typeof turnstile?.configured !== "boolean" ||
          turnstile.ready !== true ||
          (turnstile.configured && !turnstile.siteKey)
        )
          throw new Error();
        if (!controller.signal.aborted) {
          setTurnstileConfig({
            loaded: true,
            configured: turnstile.configured,
            siteKey: turnstile.siteKey ?? null,
          });
        }
      } catch {
        if (!controller.signal.aborted) {
          setTurnstileConfig({
            loaded: false,
            configured: false,
            siteKey: null,
            failed: true,
          });
        }
      }
    }
    void loadConfig();
    return () => controller.abort();
  }, [attempt]);

  // Consume the in-memory transfer once, after any development effect replay.
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      if (singleParam && !fromExtractor) {
        setEmail(singleParam);
      }

      let nextQueue: string[] = [];
      if (fromExtractor) {
        const transferred = cleanedList.take();
        if (!transferred) return;
        nextQueue = transferred;
      } else if (emailsParam) {
        nextQueue = emailsParam
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean);
      } else if (fromPermutator) {
        try {
          nextQueue = permutations.take() ?? [];
          if (!nextQueue.length) {
            const parsed: unknown = JSON.parse(
              window.sessionStorage.getItem(EMAIL_VALIDATOR_BATCH_KEY) ?? "[]",
            );
            if (Array.isArray(parsed)) {
              nextQueue = parsed.filter(
                (item): item is string =>
                  typeof item === "string" && item.trim().length > 0,
              );
            }
          }
        } catch {
          // Ignore sessionStorage errors
        }
      }

      if (nextQueue.length > 0) {
        setBulk(true);
        updateBatch(nextQueue.join("\n"));
      }
    });
    return () => {
      active = false;
    };
  }, [emailsParam, singleParam, fromExtractor, fromPermutator]);

  const renderTurnstileWidget = useCallback(() => {
    if (
      !turnstileConfig.configured ||
      !turnstileConfig.siteKey ||
      !turnstileContainerRef.current ||
      !window.turnstile ||
      widgetIdRef.current !== null
    ) {
      return;
    }

    widgetIdRef.current = window.turnstile.render(
      turnstileContainerRef.current,
      {
        sitekey: turnstileConfig.siteKey,
        action: TURNSTILE_ACTION,
        size:
          turnstileContainerRef.current.clientWidth < 300
            ? "compact"
            : "normal",
        callback: (token: string) => {
          setChallengeFailed(false);
          setTurnstileToken(token);
        },
        "expired-callback": () => setTurnstileToken(""),
        "error-callback": () => {
          setChallengeFailed(true);
          setTurnstileToken("");
        },
      },
    );
  }, [turnstileConfig.configured, turnstileConfig.siteKey]);

  useEffect(() => {
    renderTurnstileWidget();
  }, [renderTurnstileWidget]);

  function recordRemaining(response: Response, mode: "single" | "bulk") {
    const count = response.headers.get("X-RateLimit-Remaining");
    if (count !== null && Number.isFinite(Number(count))) {
      setRemaining((previous) => ({ ...previous, [mode]: Number(count) }));
    }
  }

  function resetChallenge() {
    if (widgetIdRef.current !== null && window.turnstile) {
      window.turnstile.reset(widgetIdRef.current);
      setTurnstileToken("");
    }
  }

  async function submitVerification(targetEmail: string) {
    setError(null);
    setIsLoading(true);

    try {
      const response = await serviceFetch(
        "/email-validator",
        "/api/email-validator",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: targetEmail,
            turnstileToken: turnstileToken || undefined,
          }),
        },
      );

      recordRemaining(response, "single");

      const payload = (await response.json()) as
        EmailValidationResult | { error?: string };

      if (!response.ok) {
        throw new Error(
          "error" in payload && payload.error
            ? payload.error
            : "Verification request failed.",
        );
      }

      setResult(payload as EmailValidationResult);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to verify email address.",
      );
    } finally {
      setIsLoading(false);
      resetChallenge();
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (bulk) return handleRunBatch();
    if (submitDisabled) return;
    await submitVerification(email.trim());
  }

  async function handleRunBatch() {
    if (batchDisabled) return;
    setInspected(null);
    setBatchFilter("all");
    setBatchSummary(null);
    setBatchResults([]);
    setBatchError(null);
    setBatchLoading(true);

    try {
      const response = await serviceFetch(
        "/email-validator",
        "/api/email-validator/batch",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            emails: queuedEmails,
            turnstileToken: turnstileToken || undefined,
          }),
        },
      );

      recordRemaining(response, "bulk");

      const payload = (await response.json()) as {
        results?: EmailValidationResult[];
        summary?: BatchVerificationSummary;
        error?: string;
      };

      if (!response.ok || !payload.results || !payload.summary) {
        throw new Error(payload.error || "Batch verification request failed.");
      }

      if (
        payload.results.length !== queuedEmails.length ||
        payload.summary.total !== queuedEmails.length
      ) {
        throw new Error(
          "The server returned an incomplete batch. Your list is still here. Please retry.",
        );
      }
      setBatchResults(payload.results);
      setBatchSummary(payload.summary);
    } catch (err) {
      setBatchError(
        err instanceof Error ? err.message : "Failed to verify batch.",
      );
    } finally {
      setBatchLoading(false);
      resetChallenge();
    }
  }

  function updateBatch(text: string) {
    setBulkText(text);
    setBatchResults([]);
    setBatchSummary(null);
    setBatchError(null);
    setInspected(null);
    setBatchFilter("all");
  }

  function handleClearBatch() {
    updateBatch("");
    bulkInput.current?.focus();
    if (!fromPermutator) return;
    try {
      window.sessionStorage.removeItem(EMAIL_VALIDATOR_BATCH_KEY);
    } catch {
      // ignore
    }
  }

  const filteredBatchResults =
    batchFilter === "all"
      ? batchResults
      : batchResults.filter((item) => item.status === batchFilter);

  const requiresTurnstile = turnstileConfig.configured;
  const verificationReady =
    !isLoading &&
    !batchLoading &&
    turnstileConfig.loaded &&
    (!requiresTurnstile || Boolean(turnstileToken));
  const batchDisabled =
    !verificationReady || !queuedEmails.length || Boolean(limitError);
  const submitDisabled = !email.trim() || !verificationReady;

  const statusMeta = result ? STATUS_META[result.status] : null;
  const StatusIcon = statusMeta?.icon ?? Mail;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6">
      {turnstileConfig.configured && turnstileConfig.siteKey && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="afterInteractive"
          onReady={renderTurnstileWidget}
          onError={() => setChallengeFailed(true)}
        />
      )}

      <ToolHero
        toolPath="/email-validator"
        title="Email Validator"
        description="Run instant syntax, typo, DNS/MX, disposable provider, role-based, and non-intrusive SMTP mailbox checks."
        icon={ShieldCheck}
        gradientClass="bg-gradient-to-br from-[#10B981] to-[#059669] text-white"
        badgeText="Single + Bulk"
      />
      {bulk && fromExtractor && (
        <GuideStep guide="cleanup">
          {queuedEmails.length
            ? "Review the batch below before choosing Verify All. This sends the listed addresses to the server. Filter the results to export only the addresses you want."
            : "No list is queued. Paste addresses below or return to Email Extractor."}
          <a className="ml-2 underline" href="/email-extractor?guide=cleanup">
            Open Email Extractor
          </a>
        </GuideStep>
      )}

      <Card className="rounded-3xl border-border/80 shadow-sm">
        <CardContent>
          <Tabs.Root
            className="space-y-4"
            value={bulk ? "bulk" : "single"}
            onValueChange={(mode) => setBulk(mode === "bulk")}
          >
            <Tabs.List
              activateOnFocus
              aria-label="Verification mode"
              className="mb-5 grid grid-cols-2 gap-1 rounded-2xl bg-muted p-1 sm:max-w-sm"
            >
              {(["single", "bulk"] as const).map((mode) => (
                <Tabs.Tab
                  key={mode}
                  value={mode}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl font-semibold text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-selected:bg-background aria-selected:text-foreground aria-selected:shadow-sm"
                >
                  {mode === "single" ? (
                    <Mail className="size-4" />
                  ) : (
                    <ListChecks className="size-4" />
                  )}
                  {mode === "single" ? "Single" : "Bulk"}
                </Tabs.Tab>
              ))}
            </Tabs.List>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Tabs.Panel value="single" className="space-y-3">
                <h2 className="text-lg font-bold">Verify an email address</h2>
                <label htmlFor="email-input" className="sr-only">
                  Email address
                </label>
                <Input
                  id="email-input"
                  type="text"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setResult(null);
                    setError(null);
                  }}
                  disabled={isLoading}
                  className="h-12 rounded-xl text-base"
                />
              </Tabs.Panel>
              <Tabs.Panel value="bulk" className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="bulk-emails" className="text-lg font-bold">
                    Email addresses
                  </label>
                  <ValidatorImport
                    existing={queuedEmails}
                    disabled={batchLoading}
                    onAdd={(emails) =>
                      updateBatch(
                        [bulkText.trimEnd(), ...emails]
                          .filter(Boolean)
                          .join("\n"),
                      )
                    }
                  />
                </div>
                <p id="bulk-help" className="text-sm text-muted-foreground">
                  Paste up to {MAX_BATCH_SIZE} unique addresses. Separate them
                  with new lines, commas, semicolons or spaces.
                </p>
                <textarea
                  ref={bulkInput}
                  id="bulk-emails"
                  rows={6}
                  value={bulkText}
                  onChange={(event) => updateBatch(event.target.value)}
                  placeholder={"alex@example.com\nsam@example.org"}
                  aria-describedby="bulk-help bulk-count"
                  aria-invalid={Boolean(limitError)}
                  disabled={batchLoading}
                  spellCheck={false}
                  autoCapitalize="none"
                  autoComplete="off"
                  className="block w-full resize-y rounded-xl border bg-background p-3 font-mono text-base leading-relaxed focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60 aria-invalid:border-destructive sm:text-sm"
                />
                <div
                  id="bulk-count"
                  role="status"
                  className="space-y-1 text-sm"
                >
                  <p className="flex flex-wrap justify-between gap-1 tabular-nums">
                    <strong>
                      {queuedEmails.length} / {MAX_BATCH_SIZE} unique
                    </strong>
                    <span className="text-muted-foreground">
                      {duplicates}{" "}
                      {duplicates === 1 ? "duplicate" : "duplicates"} skipped
                    </span>
                  </p>
                  {limitError && (
                    <p className="font-medium text-destructive">{limitError}</p>
                  )}
                </div>
              </Tabs.Panel>
              <p className="text-sm text-muted-foreground">
                {bulk
                  ? "Verify All sends only the unique entries"
                  : "Verify Email sends this address"}{" "}
                to the server. Results are cached for up to 24 hours.
              </p>
              {turnstileConfig.configured && (
                <div className="space-y-1.5">
                  <div ref={turnstileContainerRef} />
                  {!turnstileToken && !challengeFailed && (
                    <p className="text-xs text-muted-foreground">
                      Complete the Cloudflare Turnstile check before submitting.
                    </p>
                  )}
                </div>
              )}
              {(turnstileConfig.failed || challengeFailed) && (
                <Alert>
                  <ShieldAlert className="size-4" />
                  <AlertTitle>Verification is paused</AlertTitle>
                  <AlertDescription>
                    {challengeFailed
                      ? "The security check could not load. Check your connection and allow the challenge to run."
                      : "The verification settings could not load. Retry without losing your list."}
                    {turnstileConfig.failed && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setTurnstileConfig({
                            loaded: false,
                            configured: false,
                            siteKey: null,
                          });
                          setAttempt((value) => value + 1);
                        }}
                      >
                        Retry setup
                      </Button>
                    )}
                  </AlertDescription>
                </Alert>
              )}
              {bulk ? (
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="submit"
                    className="h-11"
                    disabled={batchDisabled}
                  >
                    {batchLoading ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Verifying {queuedEmails.length}...
                      </>
                    ) : queuedEmails.length ? (
                      `Verify All (${queuedEmails.length})`
                    ) : (
                      "Verify All"
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-11"
                    disabled={batchLoading || !bulkText}
                    onClick={handleClearBatch}
                  >
                    <Trash2 className="size-4" />
                    Clear
                  </Button>
                </div>
              ) : (
                <Button
                  type="submit"
                  className="h-11"
                  disabled={submitDisabled}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    "Verify Email"
                  )}
                </Button>
              )}
            </form>

            {rateLimitRemaining !== undefined && (
              <p className="text-xs text-muted-foreground">
                Remaining requests in current window: {rateLimitRemaining}
              </p>
            )}

            {!bulk && error && (
              <Alert variant="destructive">
                <XCircle className="size-4" />
                <AlertTitle>Verification Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            {bulk && batchError && (
              <Alert variant="destructive">
                <XCircle className="size-4" />
                <AlertTitle>Batch Verification Error</AlertTitle>
                <AlertDescription>{batchError}</AlertDescription>
              </Alert>
            )}
          </Tabs.Root>
        </CardContent>
      </Card>

      {bulk && batchSummary && (
        <Card>
          <CardHeader>
            <CardTitle>Bulk results</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["all", `All (${batchSummary.total})`],
                  ["valid", `Valid (${batchSummary.valid})`],
                  ["risky", `Risky (${batchSummary.risky})`],
                  ["unknown", `Unknown (${batchSummary.unknown})`],
                  ["invalid", `Invalid (${batchSummary.invalid})`],
                ] as const
              ).map(([key, label]) => (
                <Button
                  key={key}
                  type="button"
                  size="sm"
                  aria-pressed={batchFilter === key}
                  variant={batchFilter === key ? "default" : "outline"}
                  onClick={() => {
                    setBatchFilter(key);
                    setInspected(null);
                  }}
                >
                  {label}
                </Button>
              ))}
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  disabled={!filteredBatchResults.length}
                  onClick={() =>
                    downloadCsv(
                      formatValidationReport(filteredBatchResults),
                      "email-validation-report.csv",
                    )
                  }
                >
                  Export report ({filteredBatchResults.length})
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={!filteredBatchResults.length}
                  onClick={() =>
                    downloadEmails(
                      filteredBatchResults.map((result) => result.email),
                      "filtered-emails.csv",
                    )
                  }
                >
                  Export addresses ({filteredBatchResults.length})
                </Button>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Both CSVs use the current filter. The report includes each
                address, verdict, reason, suggested correction and original
                check time (UTC).
              </p>
            </div>
            <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
              {filteredBatchResults.map((item) => {
                const meta = STATUS_META[item.status];
                return (
                  <div
                    key={item.email}
                    className="flex flex-col gap-2 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="break-all font-mono text-sm font-medium">
                          {item.email}
                        </span>
                        <Badge variant="outline" className={meta.badgeClass}>
                          {meta.label}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {item.summary}
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="shrink-0"
                      onClick={() => {
                        setInspected(item);
                        requestAnimationFrame(() => {
                          detailsRef.current?.focus({ preventScroll: true });
                          detailsRef.current?.scrollIntoView({
                            block: "start",
                          });
                        });
                      }}
                    >
                      Inspect
                    </Button>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
      {result && statusMeta && (
        <Card
          ref={detailsRef}
          tabIndex={-1}
          className="scroll-mt-24 focus-visible:ring-2 focus-visible:ring-ring"
        >
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <StatusIcon className="size-5 text-foreground" />
                <CardTitle className="break-all font-mono text-base">
                  {result.email}
                </CardTitle>
              </div>
              <div className="flex items-center gap-2">
                {result.cached && (
                  <Badge variant="outline" className="gap-1">
                    <Clock className="size-3" />
                    Cached (24h)
                  </Badge>
                )}
                <Badge variant="outline" className={statusMeta.badgeClass}>
                  {statusMeta.label}
                </Badge>
              </div>
            </div>
            <CardDescription className="pt-1 text-sm text-foreground/90">
              {result.summary}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-3">
            {result.suggestion && (
              <Alert>
                <WizardIcon className="size-4" />
                <AlertTitle>Possible domain typo detected</AlertTitle>
                <AlertDescription className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span>
                    Did you mean{" "}
                    <strong className="font-mono text-foreground">
                      {result.suggestion}
                    </strong>
                    ?
                  </span>
                  {bulk ? (
                    <span>Review the suggestion before editing your list.</span>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={!verificationReady}
                      onClick={() => {
                        const next = result.suggestion!;
                        setEmail(next);
                        if (!requiresTurnstile || turnstileToken) {
                          void submitVerification(next);
                        }
                      }}
                    >
                      Use {result.suggestion}
                    </Button>
                  )}
                </AlertDescription>
              </Alert>
            )}

            <CheckRow
              title="Syntax & Typo Check"
              statusLabel={
                !result.checks.syntax.valid
                  ? "Fail"
                  : result.checks.syntax.suggestion
                    ? "Typo Warning"
                    : "Pass"
              }
              tone={
                !result.checks.syntax.valid
                  ? "fail"
                  : result.checks.syntax.suggestion
                    ? "warn"
                    : "pass"
              }
              detail={result.checks.syntax.reason}
            />

            <CheckRow
              title="Domain & MX Lookup"
              statusLabel={
                !result.checks.dns.checked
                  ? "Skipped"
                  : result.checks.dns.hasMx
                    ? `${result.checks.dns.mxRecords.length} MX Found`
                    : result.checks.dns.domainExists
                      ? "No MX"
                      : "Not Found"
              }
              tone={
                !result.checks.dns.checked
                  ? "neutral"
                  : result.checks.dns.hasMx
                    ? "pass"
                    : "fail"
              }
              detail={result.checks.dns.reason}
              extra={
                result.checks.dns.mxRecords.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {result.checks.dns.mxRecords.slice(0, 5).map((mx) => (
                      <Badge
                        key={`${mx.priority}-${mx.exchange}`}
                        variant="secondary"
                        className="font-mono text-[11px]"
                      >
                        <Server className="size-3" />
                        {mx.priority} {mx.exchange}
                      </Badge>
                    ))}
                  </div>
                )
              }
            />

            <CheckRow
              title="Disposable Email Detection"
              statusLabel={
                !result.checks.disposable.checked
                  ? "Skipped"
                  : result.checks.disposable.isDisposable
                    ? "Disposable"
                    : "Clean"
              }
              tone={
                !result.checks.disposable.checked
                  ? "neutral"
                  : result.checks.disposable.isDisposable
                    ? "fail"
                    : "pass"
              }
              detail={result.checks.disposable.reason}
            />

            <CheckRow
              title="Role-Based Account Check"
              statusLabel={
                !result.checks.roleBased.checked
                  ? "Skipped"
                  : result.checks.roleBased.isRoleBased
                    ? "Role-Based"
                    : "Individual"
              }
              tone={
                !result.checks.roleBased.checked
                  ? "neutral"
                  : result.checks.roleBased.isRoleBased
                    ? "warn"
                    : "pass"
              }
              detail={result.checks.roleBased.reason}
              extra={
                result.checks.roleBased.matchedRole && (
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <UserCheck className="size-3.5" />
                    Matched prefix:{" "}
                    <code className="font-mono text-foreground">
                      {result.checks.roleBased.matchedRole}@
                    </code>
                  </div>
                )
              }
            />

            <CheckRow
              title="SMTP Mailbox Ping"
              statusLabel={
                result.checks.smtp.state === "accepted"
                  ? "Accepted"
                  : result.checks.smtp.state === "catch_all"
                    ? "Catch-All"
                    : result.checks.smtp.state === "rejected"
                      ? "Rejected"
                      : result.checks.smtp.state === "skipped"
                        ? "Skipped"
                        : "Unknown"
              }
              tone={
                result.checks.smtp.state === "accepted"
                  ? "pass"
                  : result.checks.smtp.state === "catch_all"
                    ? "warn"
                    : result.checks.smtp.state === "rejected"
                      ? "fail"
                      : "neutral"
              }
              detail={result.checks.smtp.reason}
              extra={
                (result.checks.smtp.mxHost || result.checks.smtp.code) && (
                  <p className="mt-1 font-mono text-xs text-muted-foreground">
                    {result.checks.smtp.mxHost
                      ? `Host: ${result.checks.smtp.mxHost}`
                      : ""}
                    {result.checks.smtp.code
                      ? ` · Code: ${result.checks.smtp.code}`
                      : ""}
                  </p>
                )
              }
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
