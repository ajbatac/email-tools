"use client";

import { serviceFetch } from "@/lib/service-monitor";

import { useEffect, useState } from "react";
import {
  Check,
  Clock,
  Copy,
  FileText,
  Flame,
  Inbox,
  KeyRound,
  Loader2,
  Mail,
  Paperclip,
  RefreshCw,
  ShieldCheck,
  Trash2,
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
import type { TempInbox } from "@/lib/temp-mail/types";

function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function TempMailTool() {
  const [inbox, setInbox] = useState<TempInbox | null>(null);
  const [selectedMsgId, setSelectedMsgId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"html" | "text">("html");
  const [loading, setLoading] = useState(true);
  const [rotating, setRotating] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(1800);
  const [expired, setExpired] = useState(false);

  // Allocate initial 30-minute burner address on mount
  useEffect(() => {
    let active = true;
    serviceFetch("/temp-mail", "/api/temp-mail/inbox", { method: "POST" })
      .then(async (res) => {
        const data = (await res.json()) as
          | {
              id?: string;
              address?: string;
              localPart?: string;
              domain?: string;
              createdAt?: string;
              expiresAt?: string;
              error?: string;
            }
          | undefined;
        if (!res.ok || !data?.id || !data.address || !data.expiresAt) {
          throw new Error(data?.error || "Failed to allocate burner inbox.");
        }
        return {
          id: data.id,
          address: data.address,
          localPart: data.localPart ?? "",
          domain: data.domain ?? "",
          createdAt: data.createdAt ?? new Date().toISOString(),
          expiresAt: data.expiresAt,
          messages: [],
        } satisfies TempInbox;
      })
      .then((created) => {
        if (!active) return;
        setInbox(created);
        setExpired(false);
        setRemainingSeconds(
          Math.max(
            0,
            Math.floor(
              (new Date(created.expiresAt).getTime() - Date.now()) / 1000,
            ),
          ),
        );
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Could not allocate temporary address.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Live 1-second auto-destruct countdown
  useEffect(() => {
    if (!inbox) return;

    const updateTimer = () => {
      const secs = Math.max(
        0,
        Math.floor((new Date(inbox.expiresAt).getTime() - Date.now()) / 1000),
      );
      setRemainingSeconds(secs);
      if (secs === 0) {
        setExpired(true);
      }
    };

    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [inbox]);

  // Poll inbox every 5 seconds for incoming messages
  useEffect(() => {
    if (!inbox || expired) return;

    const poll = () => {
      serviceFetch("/temp-mail", `/api/temp-mail/inbox/${inbox.id}`)
        .then(async (res) => {
          if (res.status === 404) {
            setExpired(true);
            return null;
          }
          if (!res.ok) return null;
          return (await res.json()) as TempInbox;
        })
        .then((latest) => {
          if (!latest) return;
          setInbox(latest);
          if (latest.messages.length > 0) {
            setSelectedMsgId((prev) =>
              prev && latest.messages.some((m) => m.id === prev)
                ? prev
                : latest.messages[0].id,
            );
          }
        })
        .catch(() => {
          // Ignore transient polling failures
        });
    };

    const interval = setInterval(poll, 5000);
    return () => clearInterval(interval);
  }, [inbox, expired]);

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

  async function handleAllocateNewAddress() {
    setRotating(true);
    setError(null);

    try {
      if (inbox) {
        await serviceFetch("/temp-mail", `/api/temp-mail/inbox/${inbox.id}`, {
          method: "DELETE",
        }).catch(() => undefined);
      }

      const res = await serviceFetch("/temp-mail", "/api/temp-mail/inbox", { method: "POST" });
      const data = (await res.json()) as {
        id?: string;
        address?: string;
        localPart?: string;
        domain?: string;
        createdAt?: string;
        expiresAt?: string;
        error?: string;
      };

      if (!res.ok || !data.id || !data.address || !data.expiresAt) {
        throw new Error(data.error || "Failed to allocate new address.");
      }

      const nextInbox: TempInbox = {
        id: data.id,
        address: data.address,
        localPart: data.localPart ?? "",
        domain: data.domain ?? "",
        createdAt: data.createdAt ?? new Date().toISOString(),
        expiresAt: data.expiresAt,
        messages: [],
      };
      setInbox(nextInbox);
      setSelectedMsgId(null);
      setExpired(false);
      setRemainingSeconds(
        Math.max(
          0,
          Math.floor(
            (new Date(nextInbox.expiresAt).getTime() - Date.now()) / 1000,
          ),
        ),
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to rotate address.",
      );
    } finally {
      setRotating(false);
    }
  }

  async function handleManualRefresh() {
    if (!inbox || expired) return;
    try {
      const res = await serviceFetch("/temp-mail", `/api/temp-mail/inbox/${inbox.id}`);
      if (res.status === 404) {
        setExpired(true);
        return;
      }
      if (!res.ok) return;
      const latest = (await res.json()) as TempInbox;
      setInbox(latest);
      if (latest.messages.length > 0 && !selectedMsgId) {
        setSelectedMsgId(latest.messages[0].id);
      }
    } catch {
      // ignore
    }
  }

  async function handleSendSampleEmail() {
    if (!inbox || expired) return;
    setSendingTest(true);
    setError(null);
    try {
      const res = await serviceFetch("/temp-mail", `/api/temp-mail/inbox/${inbox.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = (await res.json()) as TempInbox | { error?: string };
      if (!res.ok || !("messages" in data)) {
        throw new Error(
          "error" in data && data.error
            ? data.error
            : "Could not deliver sample email.",
        );
      }
      setInbox(data);
      if (data.messages[0]) {
        setSelectedMsgId(data.messages[0].id);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to send sample email.",
      );
    } finally {
      setSendingTest(false);
    }
  }

  const selectedMessage =
    inbox?.messages.find((m) => m.id === selectedMsgId) ??
    inbox?.messages[0] ??
    null;

  const isLowTime = remainingSeconds > 0 && remainingSeconds <= 300;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6">
      <ToolHero
        toolPath="/temp-mail"
        title="Temporary Disposable Email"
        description="Zero-signup burner inbox that auto-destructs after 30 minutes, strips tracking pixels and scripts, and extracts OTP verification codes."
        icon={Clock}
        gradientClass="bg-gradient-to-br from-[#06B6D4] to-[#10B981] text-white"
        badgeText="OTP Ready"
      />

      {error && (
        <Alert variant="destructive">
          <AlertTitle>Inbox Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>Your Burner Email Address</CardTitle>
              <CardDescription>
                Messages are purged automatically when the 30-minute timer hits
                zero or when you burn the inbox.
              </CardDescription>
            </div>
            <Badge
              variant="outline"
              className={
                expired
                  ? "border-destructive/30 bg-destructive/15 text-destructive"
                  : isLowTime
                    ? "border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300"
                    : "gap-1.5"
              }
            >
              <Clock className="size-3.5" />
              {expired
                ? "Expired & Purged"
                : `Auto-destruct in ${formatCountdown(remainingSeconds)}`}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              Allocating private burner address...
            </div>
          ) : inbox ? (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="flex-1 rounded-lg border bg-muted/40 px-3.5 py-2.5 font-mono text-sm select-all">
                {inbox.address}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  disabled={expired}
                  onClick={() => void handleCopy(inbox.address, "address")}
                >
                  {copiedKey === "address" ? (
                    <>
                      <Check className="size-4" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="size-4" />
                      Copy
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={rotating}
                  onClick={() => void handleAllocateNewAddress()}
                >
                  {rotating ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Flame className="size-4" />
                  )}
                  New Address
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={expired}
                  onClick={() => void handleManualRefresh()}
                >
                  <RefreshCw className="size-4" />
                  Refresh
                </Button>
              </div>
            </div>
          ) : null}

          {expired && (
            <Alert className="mt-4">
              <Trash2 className="size-4" />
              <AlertTitle>Inbox purged for privacy</AlertTitle>
              <AlertDescription className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span>
                  This 30-minute temporary inbox has expired and all messages were
                  removed.
                </span>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => void handleAllocateNewAddress()}
                >
                  Allocate New Address
                </Button>
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 @3xl/content:grid-cols-12">
        <Card className="min-w-0 @3xl/content:col-span-5">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Inbox className="size-4 text-muted-foreground" />
                <CardTitle>Inbox ({inbox?.messages.length ?? 0})</CardTitle>
              </div>
              <Badge variant="outline" className="text-[11px]">
                {expired ? "Stopped" : "Polling 5s"}
              </Badge>
            </div>
            <CardDescription>
              Incoming emails appear automatically.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {!inbox || inbox.messages.length === 0 ? (
              <div className="space-y-3 rounded-lg border border-dashed p-5 text-center text-sm text-muted-foreground">
                <Mail className="mx-auto size-6 opacity-60" />
                <p>Waiting for incoming emails to {inbox?.address ?? "..."}</p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!inbox || expired || sendingTest}
                  onClick={() => void handleSendSampleEmail()}
                >
                  {sendingTest ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <WizardIcon className="size-3.5" />
                  )}
                  Send Sample OTP Email
                </Button>
              </div>
            ) : (
              inbox.messages.map((msg) => {
                const isSelected = selectedMessage?.id === msg.id;
                return (
                  <button
                    key={msg.id}
                    type="button"
                    onClick={() => setSelectedMsgId(msg.id)}
                    className={`w-full rounded-lg border p-3 text-left transition-colors ${
                      isSelected
                        ? "border-primary bg-primary/5"
                        : "hover:bg-muted/50"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-sm font-medium">
                        {msg.subject}
                      </p>
                      {msg.otpCodes.length > 0 && (
                        <Badge
                          variant="outline"
                          className="shrink-0 border-emerald-500/30 bg-emerald-500/15 font-mono text-[11px] text-emerald-700 dark:text-emerald-300"
                        >
                          {msg.otpCodes[0].code}
                        </Badge>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {msg.from}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                      {msg.receivedAt.slice(11, 19)} UTC
                    </p>
                  </button>
                );
              })
            )}
          </CardContent>
        </Card>

        <Card className="min-w-0 @3xl/content:col-span-7">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle>Sandboxed Message Viewer</CardTitle>
              {selectedMessage && (
                <div className="flex gap-1">
                  <Button
                    type="button"
                    size="sm"
                    variant={viewMode === "html" ? "default" : "outline"}
                    onClick={() => setViewMode("html")}
                  >
                    Safe HTML
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={viewMode === "text" ? "default" : "outline"}
                    onClick={() => setViewMode("text")}
                  >
                    <FileText className="size-3.5" />
                    Plain Text
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {!selectedMessage ? (
              <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
                Select a message from the inbox to inspect its sanitized body
                and extracted verification codes.
              </div>
            ) : (
              <>
                {selectedMessage.otpCodes.length > 0 && (
                  <Alert className="border-emerald-500/30 bg-emerald-500/10">
                    <KeyRound className="size-4 text-emerald-700 dark:text-emerald-300" />
                    <AlertTitle className="text-emerald-800 dark:text-emerald-200">
                      Verification Code Detected
                    </AlertTitle>
                    <AlertDescription className="flex flex-wrap items-center gap-2 pt-1.5">
                      {selectedMessage.otpCodes.map((otp) => (
                        <Button
                          key={otp.code}
                          type="button"
                          size="sm"
                          variant="outline"
                          className="gap-1.5 border-emerald-500/40 bg-background font-mono text-sm font-semibold"
                          onClick={() =>
                            void handleCopy(otp.code, `otp-${otp.code}`)
                          }
                        >
                          <span>{otp.code}</span>
                          {copiedKey === `otp-${otp.code}` ? (
                            <Check className="size-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="size-3.5" />
                          )}
                        </Button>
                      ))}
                    </AlertDescription>
                  </Alert>
                )}

                <div className="space-y-1 rounded-lg border bg-muted/30 p-3 text-xs">
                  <p className="text-sm font-semibold text-foreground">
                    {selectedMessage.subject}
                  </p>
                  <p className="text-muted-foreground">
                    From:{" "}
                    <span className="font-mono text-foreground">
                      {selectedMessage.from}
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1.5">
                    <Badge variant="secondary" className="gap-1 text-[11px]">
                      <ShieldCheck className="size-3" />
                      Scripts stripped:{" "}
                      {selectedMessage.sanitization.strippedScripts}
                    </Badge>
                    <Badge variant="secondary" className="text-[11px]">
                      Trackers removed:{" "}
                      {selectedMessage.sanitization.strippedTrackers}
                    </Badge>
                    <Badge variant="secondary" className="text-[11px]">
                      Remote images blocked:{" "}
                      {selectedMessage.sanitization.blockedExternalImages}
                    </Badge>
                    {selectedMessage.sanitization.blockedAttachments > 0 && (
                      <Badge variant="destructive" className="text-[11px]">
                        Blocked attachments:{" "}
                        {selectedMessage.sanitization.blockedAttachments}
                      </Badge>
                    )}
                  </div>
                </div>

                {selectedMessage.attachments.length > 0 && (
                  <div className="space-y-1.5 rounded-lg border p-3 text-xs">
                    <div className="flex items-center gap-1.5 font-medium">
                      <Paperclip className="size-3.5" />
                      Attachments ({selectedMessage.attachments.length})
                    </div>
                    {selectedMessage.attachments.map((att, idx) => (
                      <div
                        key={`${att.filename}-${idx}`}
                        className="flex items-center justify-between gap-2 text-muted-foreground"
                      >
                        <span className="truncate font-mono">
                          {att.filename} ({att.contentType})
                        </span>
                        <Badge
                          variant={att.blocked ? "destructive" : "outline"}
                          className="text-[10px]"
                        >
                          {att.blocked ? "Blocked" : "Metadata Only"}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}

                {viewMode === "html" && selectedMessage.safeHtml ? (
                  <iframe
                    title="Sanitized email preview"
                    sandbox=""
                    srcDoc={selectedMessage.safeHtml}
                    className="h-[380px] w-full rounded-lg border bg-white"
                  />
                ) : (
                  <pre className="max-h-[380px] overflow-auto rounded-lg border bg-muted/30 p-4 font-mono text-xs whitespace-pre-wrap">
                    {selectedMessage.textBody || "(Empty message body)"}
                  </pre>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
