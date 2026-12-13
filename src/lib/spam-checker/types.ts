export type AuditStatus = "pass" | "warn" | "fail" | "missing" | "unknown";

export interface ParsedEmail {
  subject: string;
  from: string;
  fromAddress: string | null;
  fromDomain: string | null;
  to: string;
  messageId: string | null;
  date: string | null;
  sendingIp: string | null;
  hasHtml: boolean;
  hasPlainText: boolean;
  textBody: string;
  htmlBody: string;
  links: string[];
  attachmentCount: number;
  rawHeaders: string;
  headers: Record<string, string[]>;
}

export interface SpfAuditResult {
  status: AuditStatus;
  record: string | null;
  headerResult: string | null;
  reason: string;
}

export interface DkimAuditResult {
  status: AuditStatus;
  domain: string | null;
  selector: string | null;
  publicKeyRecord: string | null;
  headerResult: string | null;
  reason: string;
}

export interface DmarcAuditResult {
  status: AuditStatus;
  record: string | null;
  policy: string | null;
  alignment: "aligned" | "unaligned" | "unknown";
  reason: string;
}

export interface PtrAuditResult {
  status: AuditStatus;
  ip: string | null;
  hostname: string | null;
  forwardConfirmed: boolean;
  reason: string;
}

export interface AuthenticationAudit {
  spf: SpfAuditResult;
  dkim: DkimAuditResult;
  dmarc: DmarcAuditResult;
  ptr: PtrAuditResult;
}

export interface SpamAssassinRule {
  name: string;
  score: number;
  description: string;
}

export interface SpamAssassinResult {
  status: "scored" | "unconfigured" | "unavailable";
  score: number | null;
  threshold: number | null;
  isSpam: boolean | null;
  rules: SpamAssassinRule[];
  reason: string;
}

export interface BrokenLinkInfo {
  url: string;
  statusCode: number | null;
  reason: string;
}

export interface ContentHygieneResult {
  allCapsSubject: boolean;
  excessivePunctuation: boolean;
  missingPlainTextFallback: boolean;
  spamTriggerMatches: string[];
  checkedLinksCount: number;
  brokenLinks: BrokenLinkInfo[];
  issues: string[];
}

export interface BlacklistEntry {
  zone: string;
  name: string;
  status: "clean" | "listed" | "error";
  returnCode: string | null;
  reason: string;
}

export interface BlacklistCheckResult {
  checkedIp: string | null;
  listedCount: number;
  entries: BlacklistEntry[];
  summary: string;
}

export interface DeliverabilityReport {
  id: string;
  seedEmail: string;
  status: "pending" | "completed";
  createdAt: string;
  expiresAt: string;
  receivedAt: string | null;
  score: number | null;
  verdict: "excellent" | "needs_attention" | "poor" | null;
  scoreBreakdown: {
    authentication: number;
    reputation: number;
    content: number;
    spamAssassin: number | null;
  } | null;
  recommendations: string[];
  emailSummary: {
    subject: string;
    from: string;
    to: string;
    date: string | null;
    sendingIp: string | null;
    hasHtml: boolean;
    hasPlainText: boolean;
    attachmentCount: number;
    linksCount: number;
  } | null;
  rawHeaders: string | null;
  authentication: AuthenticationAudit | null;
  spamAssassin: SpamAssassinResult | null;
  contentHygiene: ContentHygieneResult | null;
  blacklist: BlacklistCheckResult | null;
}
