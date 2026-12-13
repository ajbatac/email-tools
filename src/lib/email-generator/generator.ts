import type {
  DepartmentRole,
  EmailGeneratorInput,
  GeneratedAddress,
  GeneratedAddressGroups,
  PatternCategory,
} from "./types";

export const ROLE_OPTIONS: {
  value: DepartmentRole;
  label: string;
  description: string;
}[] = [
  {
    value: "founder",
    label: "Founder / Executive",
    description: "Direct leadership & investor/press outreach",
  },
  {
    value: "support",
    label: "Support / Customer Care",
    description: "Helpdesk, customer onboarding, and ticket routing",
  },
  {
    value: "sales",
    label: "Sales / Partnerships",
    description: "Outbound demos, inbound leads, and partnerships",
  },
  {
    value: "billing",
    label: "Billing / Finance",
    description: "Invoices, receipts, and accounts payable",
  },
];

export function sanitizeNameToken(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

export function deriveBrandDomain(companyOrDomain: string): string {
  const trimmed = companyOrDomain.trim().toLowerCase();
  if (!trimmed) return "yourdomain.com";

  // Strip URL protocol/path/port if a full URL or email was pasted
  const withoutProtocol = trimmed
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split("/")[0]
    .split("?")[0]
    .split("#")[0]
    .replace(/:\d+$/, "");

  const atIndex = withoutProtocol.lastIndexOf("@");
  const candidate =
    atIndex !== -1 ? withoutProtocol.slice(atIndex + 1) : withoutProtocol;

  if (
    candidate.includes(".") &&
    /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(
      candidate,
    )
  ) {
    return candidate;
  }

  const slug = candidate
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "")
    .slice(0, 63);

  return slug ? `${slug}.com` : "yourdomain.com";
}

function pushUnique(
  list: GeneratedAddress[],
  seen: Set<string>,
  item: Omit<GeneratedAddress, "email">,
  domain: string,
) {
  const local = item.localPart.toLowerCase();
  if (!local || seen.has(local)) return;
  seen.add(local);
  list.push({
    ...item,
    localPart: local,
    email: `${local}@${domain}`,
  });
}

const ROLE_ALIASES: Record<
  DepartmentRole,
  { localPart: string; pattern: string; description: string; recommended?: boolean }[]
> = {
  founder: [
    {
      localPart: "founders",
      pattern: "founders@",
      description: "Shared leadership alias for investors and key partners",
      recommended: true,
    },
    {
      localPart: "hello",
      pattern: "hello@",
      description: "Warm, approachable general brand inbox",
      recommended: true,
    },
    {
      localPart: "team",
      pattern: "team@",
      description: "Collaborative company-wide distribution alias",
    },
    {
      localPart: "press",
      pattern: "press@",
      description: "Media inquiries, speaking, and PR requests",
    },
    {
      localPart: "contact",
      pattern: "contact@",
      description: "Standard website contact form destination",
    },
  ],
  support: [
    {
      localPart: "support",
      pattern: "support@",
      description: "Primary customer helpdesk and ticket queue address",
      recommended: true,
    },
    {
      localPart: "help",
      pattern: "help@",
      description: "Friendly, memorable customer assistance alias",
      recommended: true,
    },
    {
      localPart: "care",
      pattern: "care@",
      description: "Customer success and retention inbox",
    },
    {
      localPart: "hello",
      pattern: "hello@",
      description: "General inquiries routed to triage",
    },
    {
      localPart: "team",
      pattern: "team@",
      description: "Shared team alias for escalations",
    },
  ],
  sales: [
    {
      localPart: "sales",
      pattern: "sales@",
      description: "Primary inbound leads and enterprise demo alias",
      recommended: true,
    },
    {
      localPart: "partners",
      pattern: "partners@",
      description: "Co-marketing, affiliates, and channel partnerships",
      recommended: true,
    },
    {
      localPart: "growth",
      pattern: "growth@",
      description: "Business development and outbound campaign reply-to",
    },
    {
      localPart: "hello",
      pattern: "hello@",
      description: "General brand inquiries and early prospects",
    },
    {
      localPart: "team",
      pattern: "team@",
      description: "Shared commercial team inbox",
    },
  ],
  billing: [
    {
      localPart: "billing",
      pattern: "billing@",
      description: "Standard subscription, receipts, and payment notices",
      recommended: true,
    },
    {
      localPart: "accounts",
      pattern: "accounts@",
      description: "Accounts payable/receivable and vendor onboarding",
      recommended: true,
    },
    {
      localPart: "finance",
      pattern: "finance@",
      description: "Tax documents, W-9/W-8BEN, and corporate accounting",
    },
    {
      localPart: "invoices",
      pattern: "invoices@",
      description: "Dedicated inbox for automated vendor invoices",
    },
    {
      localPart: "hello",
      pattern: "hello@",
      description: "General company fallback inbox",
    },
  ],
};

export function generateBusinessEmails(
  input: EmailGeneratorInput,
): GeneratedAddressGroups {
  const domain = deriveBrandDomain(input.company);
  const first = sanitizeNameToken(input.firstName) || "alex";
  const last = sanitizeNameToken(input.lastName);
  const f = first[0] ?? "a";
  const l = last[0] ?? "";

  const seen = new Set<string>();
  const personalExecutive: GeneratedAddress[] = [];
  const departmentalAlias: GeneratedAddress[] = [];
  const shortCreative: GeneratedAddress[] = [];

  // 1. Personal Executive
  pushUnique(
    personalExecutive,
    seen,
    {
      localPart: first,
      pattern: "{first}@",
      category: "personal_executive",
      description: "Cleanest founder/early-team executive address",
      recommended: input.role === "founder",
    },
    domain,
  );

  if (last) {
    pushUnique(
      personalExecutive,
      seen,
      {
        localPart: `${first}.${last}`,
        pattern: "{first}.{last}@",
        category: "personal_executive",
        description:
          "Gold-standard scalable corporate convention (avoids collisions)",
        recommended: true,
      },
      domain,
    );
    pushUnique(
      personalExecutive,
      seen,
      {
        localPart: `${first}${last}`,
        pattern: "{first}{last}@",
        category: "personal_executive",
        description: "Compact full-name format without punctuation",
      },
      domain,
    );
    pushUnique(
      personalExecutive,
      seen,
      {
        localPart: `${first}-${last}`,
        pattern: "{first}-{last}@",
        category: "personal_executive",
        description: "Hyphenated full-name variant",
      },
      domain,
    );
    pushUnique(
      personalExecutive,
      seen,
      {
        localPart: `${last}.${first}`,
        pattern: "{last}.{first}@",
        category: "personal_executive",
        description: "Directory-sortable surname-first convention",
      },
      domain,
    );
  }

  // 2. Departmental / Alias (role-prioritized)
  for (const alias of ROLE_ALIASES[input.role]) {
    pushUnique(
      departmentalAlias,
      seen,
      {
        localPart: alias.localPart,
        pattern: alias.pattern,
        category: "departmental_alias",
        description: alias.description,
        recommended: alias.recommended,
      },
      domain,
    );
  }

  // 3. Short / Creative
  if (last) {
    pushUnique(
      shortCreative,
      seen,
      {
        localPart: `${f}.${last}`,
        pattern: "{f}.{last}@",
        category: "short_creative",
        description: "Balanced short executive style",
        recommended: true,
      },
      domain,
    );
    pushUnique(
      shortCreative,
      seen,
      {
        localPart: `${f}${l}`,
        pattern: "{f}{l}@",
        category: "short_creative",
        description: "Minimalist 2-letter initials for founders",
      },
      domain,
    );
    pushUnique(
      shortCreative,
      seen,
      {
        localPart: `${f}${last}`,
        pattern: "{f}{last}@",
        category: "short_creative",
        description: "Classic compact corporate format",
      },
      domain,
    );
    pushUnique(
      shortCreative,
      seen,
      {
        localPart: `${first}${l}`,
        pattern: "{first}{l}@",
        category: "short_creative",
        description: "First name + last initial (casual & memorable)",
      },
      domain,
    );
    pushUnique(
      shortCreative,
      seen,
      {
        localPart: `${first}.${l}`,
        pattern: "{first}.{l}@",
        category: "short_creative",
        description: "Readable dotted short form",
      },
      domain,
    );
  }

  pushUnique(
    shortCreative,
    seen,
    {
      localPart: `hi.${first}`,
      pattern: "hi.{first}@",
      category: "short_creative",
      description: "Conversational personal touch for freelancers",
    },
    domain,
  );
  pushUnique(
    shortCreative,
    seen,
    {
      localPart: "hey",
      pattern: "hey@",
      category: "short_creative",
      description: "Modern indie/startup greeting alias",
    },
    domain,
  );

  return {
    domain,
    personalExecutive,
    departmentalAlias,
    shortCreative,
    all: [...personalExecutive, ...departmentalAlias, ...shortCreative],
  };
}

const CATEGORY_LABELS: Record<PatternCategory, string> = {
  personal_executive: "Personal Executive",
  departmental_alias: "Departmental / Alias",
  short_creative: "Short / Creative",
};

export function buildNamingPolicyMarkdown(
  input: EmailGeneratorInput,
  groups: GeneratedAddressGroups,
): string {
  const brandLabel = input.company.trim() || groups.domain;
  const roleLabel =
    ROLE_OPTIONS.find((r) => r.value === input.role)?.label ?? input.role;
  const primaryPersonal =
    groups.personalExecutive.find((item) => item.recommended) ??
    groups.personalExecutive[0];

  const rows = groups.all
    .map(
      (item) =>
        `| ${CATEGORY_LABELS[item.category]} | \`${item.email}\` | \`${item.pattern}\` | ${item.description} |`,
    )
    .join("\n");

  return [
    `# ${brandLabel} — Team Email Naming Convention Policy`,
    "",
    `- **Primary Domain**: \`${groups.domain}\``,
    `- **Selected Role Focus**: ${roleLabel}`,
    `- **Standard Individual Format**: \`${primaryPersonal?.pattern ?? "{first}.{last}@"}\` (e.g., \`${primaryPersonal?.email ?? `alex@${groups.domain}`}\`)`,
    "",
    "## Policy Rules",
    "1. Always use lowercase ASCII characters (`a-z`, `0-9`, `.`, `-`); strip diacritics/accents.",
    "2. Never assign shared role prefixes (`support@`, `billing@`, `sales@`, `hello@`) as primary personal mailboxes — route them as shared aliases or groups.",
    "3. Reserve `+tag` subaddressing (e.g., `alex+billing@...`) for vendor signups and filtering.",
    "4. Deactivate individual mailboxes upon offboarding and forward only when required.",
    "",
    "## Approved Address Directory",
    "",
    "| Category | Example Address | Pattern | Usage Guidance |",
    "| --- | --- | --- | --- |",
    rows,
    "",
  ].join("\n");
}

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function buildNamingPolicyCsv(
  input: EmailGeneratorInput,
  groups: GeneratedAddressGroups,
): string {
  const header = "Category,Email,LocalPart,Pattern,RoleFocus,UsageGuidance";
  const lines = groups.all.map((item) =>
    [
      CATEGORY_LABELS[item.category],
      item.email,
      item.localPart,
      item.pattern,
      input.role,
      item.description,
    ]
      .map(escapeCsvCell)
      .join(","),
  );

  return [header, ...lines].join("\n");
}
