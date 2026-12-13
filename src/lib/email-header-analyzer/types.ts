export type AuthMechanism = "spf" | "dkim" | "dmarc" | "arc";

export type AuthResultStatus =
  | "pass"
  | "fail"
  | "softfail"
  | "neutral"
  | "temperror"
  | "permerror"
  | "none"
  | "missing";

export interface AuthSummaryItem {
  mechanism: AuthMechanism;
  label: string;
  status: AuthResultStatus;
  detail: string;
  domain?: string;
  selector?: string;
}

export interface ReceivedHop {
  index: number;
  raw: string;
  fromHost: string | null;
  fromIp: string | null;
  byHost: string | null;
  withProtocol: string | null;
  id: string | null;
  tls: string | null;
  timestamp: string | null;
  timestampMs: number | null;
  delaySeconds: number | null;
  cumulativeSeconds: number | null;
  isDelayBottleneck: boolean;
}

export interface HeaderMetadata {
  subject: string | null;
  from: string | null;
  fromAddress: string | null;
  to: string | null;
  date: string | null;
  messageId: string | null;
  returnPath: string | null;
  returnPathAddress: string | null;
  replyTo: string | null;
  replyToAddress: string | null;
  replyToMismatch: boolean;
  replyToMismatchReason: string | null;
  returnPathMismatch: boolean;
  mailer: string | null;
  originatingIp: string | null;
  contentType: string | null;
}

export interface HeaderEntry {
  name: string;
  value: string;
}

export interface HeaderAnalysisResult {
  hops: ReceivedHop[];
  totalTransitSeconds: number | null;
  authResults: AuthSummaryItem[];
  metadata: HeaderMetadata;
  headerEntries: HeaderEntry[];
}

export interface GeoIpLookupResult {
  ip: string;
  isPrivate: boolean;
  country: string | null;
  countryCode: string | null;
  city: string | null;
  asn: string | null;
  org: string | null;
  error?: string;
}
