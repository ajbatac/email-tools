export type DomainFilterMode = "none" | "include" | "exclude";

export type ExportDelimiterFormat = "comma" | "semicolon" | "newline" | "csv";

export interface ExtractorOptions {
  deduplicate: boolean;
  sortAlphabetically: boolean;
  lowercaseAll: boolean;
  excludeRoleAccounts: boolean;
  domainFilterMode: DomainFilterMode;
  domainFilterList: string;
}

export interface DomainStat {
  domain: string;
  count: number;
  percentage: number;
}

export interface ExtractionResult {
  emails: string[];
  totalRawMatches: number;
  duplicatesRemoved: number;
  roleExcludedCount: number;
  domainFilteredCount: number;
  topDomains: DomainStat[];
}
