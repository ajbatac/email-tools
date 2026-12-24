"use client";

import { serviceFetch } from "@/lib/service-monitor";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, MailCheck, MailPlus } from "lucide-react";

import { GuideStart } from "@/components/tool-guides";
import { ToolHero } from "@/components/tool-hero";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SpamReportView } from "@/components/spam-report-view";

interface SeedResponse {
  id: string;
  seedEmail: string;
  reportPath: string;
  expiresAt: string;
}

export function SpamCheckerTool() {
  const [seedId, setSeedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const initializedRef = useRef(false);

  const createSeed = useCallback(async () => {
    setCreating(true);
    setError(null);
    try {
      const response = await serviceFetch("/spam-checker", "/api/spam-checker/seed", {
        method: "POST",
      });
      const data = (await response.json()) as SeedResponse | { error?: string };
      if (!response.ok || !("id" in data)) {
        throw new Error(
          "error" in data && data.error
            ? data.error
            : "Could not create a seed address.",
        );
      }
      setSeedId(data.id);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to generate seed address.",
      );
    } finally {
      setCreating(false);
    }
  }, []);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    void createSeed();
  }, [createSeed]);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6">
      <ToolHero
        toolPath="/spam-checker"
        title="Spam & Deliverability Checker"
        description="Send a real test email to a generated seed address and inspect a 0–10 scorecard across SPF, DKIM, DMARC, PTR, DNSBLs, content hygiene, and SpamAssassin."
        icon={MailCheck}
        gradientClass="bg-gradient-to-br from-[#7C3AED] to-[#5B21B6] text-white"
        badgeText="7-Day Report"
      />
      <GuideStart guide="diagnose" />

      {error && (
        <Alert variant="destructive">
          <AlertTitle>Seed Generation Error</AlertTitle>
          <AlertDescription className="flex items-center justify-between gap-2">
            <span>{error}</span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => void createSeed()}
            >
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {creating && !seedId ? (
        <Card>
          <CardContent className="flex items-center gap-2 py-10 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Generating unique seed address...
          </CardContent>
        </Card>
      ) : seedId ? (
        <SpamReportView
          key={seedId}
          reportId={seedId}
          onGenerateNewSeed={() => void createSeed()}
          isGeneratingSeed={creating}
        />
      ) : (
        <Card>
          <CardContent className="py-8">
            <Button type="button" onClick={() => void createSeed()}>
              <MailPlus className="size-4" />
              Generate Seed Address
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
