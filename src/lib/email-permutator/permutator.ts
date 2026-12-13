import type {
  PermutationGroup,
  PermutationResult,
  PermutatorInput,
  PermutedEmail,
} from "./types";

export const MAX_PERMUTATOR_DOMAINS = 3;

const DOMAIN_REGEX =
  /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;

function sanitizeToken(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

export function normalizeCorporateDomain(raw: string): string | null {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split("/")[0]
    .split("?")[0]
    .split("#")[0]
    .replace(/:\d+$/, "");

  const atIndex = cleaned.lastIndexOf("@");
  const candidate = atIndex !== -1 ? cleaned.slice(atIndex + 1) : cleaned;

  if (!candidate || candidate.length > 253 || !DOMAIN_REGEX.test(candidate)) {
    return null;
  }
  return candidate;
}

interface LocalPattern {
  localPart: string;
  pattern: string;
  group: PermutationGroup;
}

function buildLocalPatterns(
  first: string,
  middle: string,
  last: string,
): LocalPattern[] {
  const f = first[0] ?? "";
  const l = last[0] ?? "";
  const m = middle[0] ?? "";

  const candidates: LocalPattern[] = [];

  if (first && last) {
    candidates.push(
      // Standard
      { localPart: `${first}.${last}`, pattern: "{first}.{last}", group: "standard" },
      { localPart: `${first}${last}`, pattern: "{first}{last}", group: "standard" },
      { localPart: `${first}_${last}`, pattern: "{first}_{last}", group: "standard" },
      { localPart: `${first}-${last}`, pattern: "{first}-{last}", group: "standard" },
      { localPart: first, pattern: "{first}", group: "standard" },
      { localPart: last, pattern: "{last}", group: "standard" },

      // Initial combinations
      { localPart: `${f}${last}`, pattern: "{f}{last}", group: "initial" },
      { localPart: `${f}.${last}`, pattern: "{f}.{last}", group: "initial" },
      { localPart: `${f}_${last}`, pattern: "{f}_{last}", group: "initial" },
      { localPart: `${f}-${last}`, pattern: "{f}-{last}", group: "initial" },
      { localPart: `${first}${l}`, pattern: "{first}{l}", group: "initial" },
      { localPart: `${first}.${l}`, pattern: "{first}.{l}", group: "initial" },
      { localPart: `${first}_${l}`, pattern: "{first}_{l}", group: "initial" },
      { localPart: `${first}-${l}`, pattern: "{first}-{l}", group: "initial" },
      { localPart: `${f}${l}`, pattern: "{f}{l}", group: "initial" },
      { localPart: `${f}.${l}`, pattern: "{f}.{l}", group: "initial" },
      { localPart: `${f}_${l}`, pattern: "{f}_{l}", group: "initial" },
      { localPart: `${f}-${l}`, pattern: "{f}-{l}", group: "initial" },

      // Reversed (last-first) combinations
      { localPart: `${last}.${first}`, pattern: "{last}.{first}", group: "reversed" },
      { localPart: `${last}${first}`, pattern: "{last}{first}", group: "reversed" },
      { localPart: `${last}_${first}`, pattern: "{last}_{first}", group: "reversed" },
      { localPart: `${last}-${first}`, pattern: "{last}-{first}", group: "reversed" },
      { localPart: `${last}${f}`, pattern: "{last}{f}", group: "reversed" },
      { localPart: `${last}.${f}`, pattern: "{last}.{f}", group: "reversed" },
      { localPart: `${last}_${f}`, pattern: "{last}_{f}", group: "reversed" },
      { localPart: `${last}-${f}`, pattern: "{last}-{f}", group: "reversed" },
      { localPart: `${l}${first}`, pattern: "{l}{first}", group: "reversed" },
      { localPart: `${l}.${first}`, pattern: "{l}.{first}", group: "reversed" },
      { localPart: `${l}_${first}`, pattern: "{l}_{first}", group: "reversed" },
      { localPart: `${l}-${first}`, pattern: "{l}-{first}", group: "reversed" },
      { localPart: `${l}${f}`, pattern: "{l}{f}", group: "reversed" },
      { localPart: `${l}.${f}`, pattern: "{l}.{f}", group: "reversed" },
      { localPart: `${l}_${f}`, pattern: "{l}_{f}", group: "reversed" },
      { localPart: `${l}-${f}`, pattern: "{l}-{f}", group: "reversed" },
    );

    if (m) {
      candidates.push(
        { localPart: `${first}.${m}.${last}`, pattern: "{first}.{m}.{last}", group: "middle" },
        { localPart: `${first}${m}${last}`, pattern: "{first}{m}{last}", group: "middle" },
        { localPart: `${first}_${m}_${last}`, pattern: "{first}_{m}_{last}", group: "middle" },
        { localPart: `${first}-${m}-${last}`, pattern: "{first}-{m}-{last}", group: "middle" },
        { localPart: `${first}${m}.${last}`, pattern: "{first}{m}.{last}", group: "middle" },
        { localPart: `${first}.${m}${last}`, pattern: "{first}.{m}{last}", group: "middle" },
        { localPart: `${f}${m}${last}`, pattern: "{f}{m}{last}", group: "middle" },
        { localPart: `${f}.${m}.${last}`, pattern: "{f}.{m}.{last}", group: "middle" },
        { localPart: `${f}${m}.${last}`, pattern: "{f}{m}.{last}", group: "middle" },
        { localPart: `${f}${m}${l}`, pattern: "{f}{m}{l}", group: "middle" },
        { localPart: `${first}${m}${l}`, pattern: "{first}{m}{l}", group: "middle" },
        { localPart: `${last}.${first}.${m}`, pattern: "{last}.{first}.{m}", group: "middle" },
        { localPart: `${last}${f}${m}`, pattern: "{last}{f}{m}", group: "middle" },
      );
    }
  } else if (first) {
    candidates.push(
      { localPart: first, pattern: "{first}", group: "standard" },
      { localPart: f, pattern: "{f}", group: "initial" },
    );
    if (m) {
      candidates.push(
        { localPart: `${first}.${m}`, pattern: "{first}.{m}", group: "middle" },
        { localPart: `${first}${m}`, pattern: "{first}{m}", group: "middle" },
        { localPart: `${f}${m}`, pattern: "{f}{m}", group: "middle" },
      );
    }
  }

  return candidates;
}

export function generateEmailPermutations(
  input: PermutatorInput,
): PermutationResult {
  const first = sanitizeToken(input.firstName);
  const middle = sanitizeToken(input.middleInitial ?? "");
  const last = sanitizeToken(input.lastName);

  const uniqueDomains: string[] = [];
  for (const raw of input.domains) {
    const normalized = normalizeCorporateDomain(raw);
    if (normalized && !uniqueDomains.includes(normalized)) {
      uniqueDomains.push(normalized);
      if (uniqueDomains.length >= MAX_PERMUTATOR_DOMAINS) break;
    }
  }

  const localPatterns = buildLocalPatterns(first, middle, last);
  const byDomain: Record<string, PermutedEmail[]> = {};
  const permutations: PermutedEmail[] = [];

  for (const domain of uniqueDomains) {
    const seenLocals = new Set<string>();
    const domainList: PermutedEmail[] = [];

    for (const candidate of localPatterns) {
      if (!candidate.localPart || seenLocals.has(candidate.localPart)) continue;
      seenLocals.add(candidate.localPart);
      const entry: PermutedEmail = {
        email: `${candidate.localPart}@${domain}`,
        localPart: candidate.localPart,
        domain,
        pattern: candidate.pattern,
        group: candidate.group,
      };
      domainList.push(entry);
      permutations.push(entry);
    }

    byDomain[domain] = domainList;
  }

  return {
    domains: uniqueDomains,
    permutations,
    byDomain,
  };
}

export function exportPermutationsNewline(emails: string[]): string {
  return emails.join("\n");
}

export function exportPermutationsCsv(emails: string[]): string {
  const rows = emails.map((email) =>
    /[",\n\r]/.test(email) ? `"${email.replace(/"/g, '""')}"` : email,
  );
  return ["email", ...rows].join("\n");
}
