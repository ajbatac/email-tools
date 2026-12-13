import { runAuthenticationAudit } from "./auth-audit";
import { runBlacklistCheck } from "./blacklist";
import { runContentHygieneCheck } from "./content-hygiene";
import { parseRawEmail } from "./parser";
import { runSpamAssassinCheck } from "./spamassassin";
import type {
  AuthenticationAudit,
  BlacklistCheckResult,
  ContentHygieneResult,
  DeliverabilityReport,
  SpamAssassinResult,
} from "./types";

function scoreAuthentication(auth: AuthenticationAudit): number {
  let pts = 0;

  if (auth.spf.status === "pass") pts += 1.0;
  else if (auth.spf.status === "warn") pts += 0.5;

  if (auth.dkim.status === "pass") pts += 1.25;
  else if (auth.dkim.status === "warn") pts += 0.6;

  if (auth.dmarc.status === "pass") pts += 1.0;
  else if (auth.dmarc.status === "warn") pts += 0.5;

  if (auth.ptr.status === "pass") pts += 0.75;
  else if (auth.ptr.status === "warn" || auth.ptr.status === "unknown") {
    pts += 0.35;
  }

  return Math.min(4.0, pts);
}

function scoreReputation(blacklist: BlacklistCheckResult): number {
  if (blacklist.listedCount === 0) return 2.5;
  return Math.max(0, 2.5 - blacklist.listedCount * 1.25);
}

function scoreContent(hygiene: ContentHygieneResult): number {
  let pts = 2.0;
  if (hygiene.allCapsSubject) pts -= 0.45;
  if (hygiene.excessivePunctuation) pts -= 0.25;
  if (hygiene.missingPlainTextFallback) pts -= 0.5;
  if (hygiene.spamTriggerMatches.length > 0) {
    pts -= Math.min(0.6, hygiene.spamTriggerMatches.length * 0.2);
  }
  if (hygiene.brokenLinks.length > 0) {
    pts -= Math.min(0.6, hygiene.brokenLinks.length * 0.3);
  }
  return Math.max(0, pts);
}

function scoreSpamAssassin(sa: SpamAssassinResult): number | null {
  if (sa.status !== "scored" || sa.score === null) return null;
  const threshold = sa.threshold ?? 5.0;
  if (sa.score <= 0.5) return 1.5;
  if (sa.score >= threshold) return 0;
  const ratio = 1 - (sa.score - 0.5) / Math.max(0.5, threshold - 0.5);
  return Math.max(0, Math.min(1.5, ratio * 1.5));
}

function buildRecommendations(
  auth: AuthenticationAudit,
  blacklist: BlacklistCheckResult,
  hygiene: ContentHygieneResult,
  sa: SpamAssassinResult,
): string[] {
  const recs: string[] = [];

  if (auth.spf.status !== "pass") recs.push(auth.spf.reason);
  if (auth.dkim.status !== "pass") recs.push(auth.dkim.reason);
  if (auth.dmarc.status !== "pass") recs.push(auth.dmarc.reason);
  if (auth.ptr.status === "fail" || auth.ptr.status === "warn") {
    recs.push(auth.ptr.reason);
  }
  if (blacklist.listedCount > 0) {
    recs.push(
      `Request delisting for ${blacklist.checkedIp} on flagged DNSBL(s): ${blacklist.entries
        .filter((e) => e.status === "listed")
        .map((e) => e.name)
        .join(", ")}.`,
    );
  }
  for (const issue of hygiene.issues) {
    recs.push(issue);
  }
  if (sa.status === "scored" && sa.isSpam) {
    recs.push(sa.reason);
  }

  return recs;
}

export async function analyzeRawEmailIntoReport(
  existingReport: DeliverabilityReport,
  rawEmail: string,
  explicitSourceIp?: string | null,
): Promise<DeliverabilityReport> {
  const parsed = parseRawEmail(rawEmail, explicitSourceIp);

  const [authentication, blacklist, contentHygiene, spamAssassin] =
    await Promise.all([
      runAuthenticationAudit(parsed),
      runBlacklistCheck(parsed.sendingIp),
      runContentHygieneCheck(parsed),
      runSpamAssassinCheck(rawEmail),
    ]);

  const authPts = scoreAuthentication(authentication);
  const repPts = scoreReputation(blacklist);
  const contentPts = scoreContent(contentHygiene);
  const saPts = scoreSpamAssassin(spamAssassin);

  // Normalize to 0–10 even when optional containerized SpamAssassin is not connected
  const rawTotal = authPts + repPts + contentPts + (saPts ?? 0);
  const maxPossible = saPts === null ? 8.5 : 10.0;
  const normalizedScore = Math.round(((rawTotal / maxPossible) * 10) * 10) / 10;
  const clampedScore = Math.max(0, Math.min(10, normalizedScore));

  const verdict: DeliverabilityReport["verdict"] =
    clampedScore >= 8.5
      ? "excellent"
      : clampedScore >= 6.0
        ? "needs_attention"
        : "poor";

  return {
    ...existingReport,
    status: "completed",
    receivedAt: new Date().toISOString(),
    score: clampedScore,
    verdict,
    scoreBreakdown: {
      authentication: Math.round(authPts * 100) / 100,
      reputation: Math.round(repPts * 100) / 100,
      content: Math.round(contentPts * 100) / 100,
      spamAssassin: saPts !== null ? Math.round(saPts * 100) / 100 : null,
    },
    recommendations: buildRecommendations(
      authentication,
      blacklist,
      contentHygiene,
      spamAssassin,
    ),
    emailSummary: {
      subject: parsed.subject,
      from: parsed.from,
      to: parsed.to || existingReport.seedEmail,
      date: parsed.date,
      sendingIp: parsed.sendingIp,
      hasHtml: parsed.hasHtml,
      hasPlainText: parsed.hasPlainText,
      attachmentCount: parsed.attachmentCount,
      linksCount: parsed.links.length,
    },
    rawHeaders: parsed.rawHeaders,
    authentication,
    spamAssassin,
    contentHygiene,
    blacklist,
  };
}
