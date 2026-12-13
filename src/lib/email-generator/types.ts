export type DepartmentRole = "founder" | "support" | "sales" | "billing";

export type PatternCategory =
  | "personal_executive"
  | "departmental_alias"
  | "short_creative";

export interface EmailGeneratorInput {
  firstName: string;
  lastName: string;
  company: string;
  role: DepartmentRole;
}

export interface GeneratedAddress {
  email: string;
  localPart: string;
  pattern: string;
  category: PatternCategory;
  description: string;
  recommended?: boolean;
}

export interface GeneratedAddressGroups {
  domain: string;
  personalExecutive: GeneratedAddress[];
  departmentalAlias: GeneratedAddress[];
  shortCreative: GeneratedAddress[];
  all: GeneratedAddress[];
}

export type DomainAvailabilityStatus = "registered" | "available" | "unknown";

export interface DomainCheckResult {
  domain: string;
  status: DomainAvailabilityStatus;
  registrar: string | null;
  registeredAt: string | null;
  expiresAt: string | null;
  hasDnsRecords: boolean;
  nameServers: string[];
  reason: string;
  checkedAt: string;
  cached: boolean;
}
