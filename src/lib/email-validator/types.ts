export type VerificationStatus = "valid" | "invalid" | "risky" | "unknown";

export interface SyntaxCheckResult {
  valid: boolean;
  normalizedEmail: string | null;
  localPart: string | null;
  domain: string | null;
  reason: string;
  suggestion: string | null;
}

export interface MxRecordInfo {
  exchange: string;
  priority: number;
}

export interface DnsCheckResult {
  checked: boolean;
  domainExists: boolean;
  hasMx: boolean;
  mxRecords: MxRecordInfo[];
  reason: string;
}

export interface DisposableCheckResult {
  checked: boolean;
  isDisposable: boolean;
  matchedDomain: string | null;
  reason: string;
}

export interface RoleBasedCheckResult {
  checked: boolean;
  isRoleBased: boolean;
  matchedRole: string | null;
  reason: string;
}

export type SmtpPingState =
  | "accepted"
  | "rejected"
  | "catch_all"
  | "unknown"
  | "skipped";

export interface SmtpCheckResult {
  state: SmtpPingState;
  mxHost: string | null;
  code: number | null;
  response: string | null;
  catchAll: boolean | null;
  reason: string;
}

export interface EmailValidationResult {
  email: string;
  status: VerificationStatus;
  summary: string;
  suggestion: string | null;
  cached: boolean;
  checkedAt: string;
  checks: {
    syntax: SyntaxCheckResult;
    dns: DnsCheckResult;
    disposable: DisposableCheckResult;
    roleBased: RoleBasedCheckResult;
    smtp: SmtpCheckResult;
  };
}
