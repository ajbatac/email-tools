export type PermutationGroup = "standard" | "initial" | "reversed" | "middle";

export interface PermutatorInput {
  firstName: string;
  middleInitial?: string;
  lastName: string;
  domains: string[];
}

export interface PermutedEmail {
  email: string;
  localPart: string;
  domain: string;
  pattern: string;
  group: PermutationGroup;
}

export interface PermutationResult {
  domains: string[];
  permutations: PermutedEmail[];
  byDomain: Record<string, PermutedEmail[]>;
}
