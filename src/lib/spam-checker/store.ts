import { randomBytes } from "node:crypto";

import type { DeliverabilityReport } from "./types";

const REPORT_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days
const REPORT_TTL_MS = REPORT_TTL_SECONDS * 1000;
const MAX_MEMORY_REPORTS = 2000;

interface StoredReportEntry {
  report: DeliverabilityReport;
  expiresAtMs: number;
}

interface KvNamespaceLike {
  get: (key: string) => Promise<string | null>;
  put: (
    key: string,
    value: string,
    options?: { expirationTtl?: number },
  ) => Promise<void>;
}

const globalForReports = globalThis as typeof globalThis & {
  __spamCheckerReports?: Map<string, StoredReportEntry>;
};

function getMemoryStore(): Map<string, StoredReportEntry> {
  if (!globalForReports.__spamCheckerReports) {
    globalForReports.__spamCheckerReports = new Map<
      string,
      StoredReportEntry
    >();
  }
  return globalForReports.__spamCheckerReports;
}

async function getKvBinding(): Promise<KvNamespaceLike | null> {
  try {
    const modName = "cloudflare:workers";
    const cf = (await import(/* webpackIgnore: true */ modName)) as {
      env?: Record<string, unknown>;
    };
    const kv = cf?.env?.SPAM_REPORTS_KV as KvNamespaceLike | undefined;
    if (kv && typeof kv.get === "function" && typeof kv.put === "function") {
      return kv;
    }
  } catch {
    // Running outside Cloudflare Workers or without SPAM_REPORTS_KV binding
  }
  return null;
}

export function getSeedDomain(): string {
  const configured = process.env.SPAM_CHECKER_SEED_DOMAIN?.trim();
  if (configured) return configured;

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://tools.emailsig.website";
  try {
    return new URL(siteUrl).hostname;
  } catch {
    return "tools.emailsig.website";
  }
}

export function generateSeedId(): string {
  return `check-${randomBytes(5).toString("hex")}`;
}

export function createPendingReport(): DeliverabilityReport {
  const id = generateSeedId();
  const seedEmail = `${id}@${getSeedDomain()}`;
  const now = Date.now();

  return {
    id,
    seedEmail,
    status: "pending",
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(now + REPORT_TTL_MS).toISOString(),
    receivedAt: null,
    score: null,
    verdict: null,
    scoreBreakdown: null,
    recommendations: [],
    emailSummary: null,
    rawHeaders: null,
    authentication: null,
    spamAssassin: null,
    contentHygiene: null,
    blacklist: null,
  };
}

export async function saveReport(report: DeliverabilityReport): Promise<void> {
  const store = getMemoryStore();
  const expiresAtMs = new Date(report.expiresAt).getTime();

  if (!store.has(report.id) && store.size >= MAX_MEMORY_REPORTS) {
    const oldest = store.keys().next().value;
    if (oldest) store.delete(oldest);
  }

  store.set(report.id, { report, expiresAtMs });

  const kv = await getKvBinding();
  if (kv) {
    const remainingSeconds = Math.max(
      60,
      Math.ceil((expiresAtMs - Date.now()) / 1000),
    );
    await kv.put(`report:${report.id}`, JSON.stringify(report), {
      expirationTtl: remainingSeconds,
    });
  }
}

export async function getReport(
  id: string,
): Promise<DeliverabilityReport | null> {
  const normalizedId = id.trim().toLowerCase();
  const store = getMemoryStore();
  const local = store.get(normalizedId);

  if (local) {
    if (Date.now() > local.expiresAtMs) {
      store.delete(normalizedId);
    } else {
      return local.report;
    }
  }

  const kv = await getKvBinding();
  if (kv) {
    const raw = await kv.get(`report:${normalizedId}`);
    if (raw) {
      const parsed = JSON.parse(raw) as DeliverabilityReport;
      store.set(normalizedId, {
        report: parsed,
        expiresAtMs: new Date(parsed.expiresAt).getTime(),
      });
      return parsed;
    }
  }

  return null;
}
