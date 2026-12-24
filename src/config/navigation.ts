import type { ToolPath } from "./tool-privacy";
import type { LucideIcon } from "lucide-react";
import {
  AtSign,
  BookOpen,
  Clock,
  Cookie,
  FileSearch,
  FileText,
  Filter,
  HelpCircle,
  Lightbulb,
  Home,
  Link2,
  MailCheck,
  MessageSquareWarning,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Shuffle,
} from "lucide-react";

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  description: string;
  tagline: string;
  gradientClass: string;
  softBgClass: string;
  badgeText: string;
  searchTerms?: string;
}

export const TOOL_TASKS = [
  "Verify",
  "Diagnose",
  "Generate",
  "Extract",
  "Test",
] as const;
export type ToolTask = (typeof TOOL_TASKS)[number];

export const HOME_ITEM: NavItem = {
  title: "Main",
  href: "/",
  icon: Home,
  description: "Explore all 8 free, privacy-first email tools.",
  tagline: "All-in-One Hub",
  gradientClass: "bg-gradient-to-br from-[#10B981] to-[#7C3AED] text-white",
  softBgClass: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  badgeText: "8 Tools",
};

export const TOOL_ITEMS: (NavItem & { task: ToolTask; href: ToolPath })[] = [
  {
    title: "Email Validator",
    href: "/email-validator",
    task: "Verify",
    searchTerms:
      "validate verify email addresses check mailbox exists bulk list typos bounce import csv tsv xlsx excel spreadsheet column",
    icon: ShieldCheck,
    description:
      "Instant single & batch email checks with syntax, typo detection, MX lookup, disposable filtering, and SMTP probing.",
    tagline: "Real-Time Verification",
    gradientClass: "bg-gradient-to-br from-[#10B981] to-[#059669] text-white",
    softBgClass: "bg-emerald-500/12 text-emerald-800 dark:text-emerald-300",
    badgeText: "Single + Bulk",
  },
  {
    title: "Spam Checker",
    href: "/spam-checker",
    task: "Test",
    searchTerms:
      "test email deliverability why emails go to spam junk authentication blacklist",
    icon: MailCheck,
    description:
      "Send a real test email to a seed address and get a 0–10 deliverability scorecard across SPF, DKIM, DMARC, PTR, and DNSBLs.",
    tagline: "0–10 Scorecard",
    gradientClass: "bg-gradient-to-br from-[#7C3AED] to-[#5B21B6] text-white",
    softBgClass: "bg-violet-500/12 text-violet-800 dark:text-violet-300",
    badgeText: "7-Day Report",
  },
  {
    title: "Name Generator",
    href: "/email-generator",
    task: "Generate",
    searchTerms:
      "generate business email names company professional aliases naming policy",
    icon: AtSign,
    description:
      "Craft executive, departmental, and creative team email conventions with live domain availability checks and policy exports.",
    tagline: "Brand Naming",
    gradientClass:
      "bg-gradient-to-br from-[#FFDD00] to-[#F59E0B] text-[#111827]",
    softBgClass: "bg-amber-400/20 text-amber-950 dark:text-amber-200",
    badgeText: "DNS + RDAP",
  },
  {
    title: "Temp Mail",
    href: "/temp-mail",
    task: "Test",
    searchTerms:
      "temporary disposable email receive verification code one time password inbox",
    icon: Clock,
    description:
      "Spin up a zero-signup 30-minute burner inbox that strips trackers and extracts 4–8 digit OTP codes automatically.",
    tagline: "30-Min Burner Inbox",
    gradientClass: "bg-gradient-to-br from-[#06B6D4] to-[#10B981] text-white",
    softBgClass: "bg-cyan-500/12 text-cyan-800 dark:text-cyan-300",
    badgeText: "OTP Ready",
  },
  {
    title: "Email Permutator",
    href: "/email-permutator",
    task: "Generate",
    searchTerms:
      "guess possible email addresses combinations first last name permutations",
    icon: Shuffle,
    description:
      "Generate 30+ corporate B2B email combinations across up to 3 domains and send them straight to the Email Validator.",
    tagline: "B2B Pattern Guesser",
    gradientClass: "bg-gradient-to-br from-[#7C3AED] to-[#EC4899] text-white",
    softBgClass: "bg-fuchsia-500/12 text-fuchsia-800 dark:text-fuchsia-300",
    badgeText: "30+ Formats",
  },
  {
    title: "Mailto Generator",
    href: "/mailto-generator",
    task: "Generate",
    searchTerms: "create email link button prefill subject body cc bcc",
    icon: Link2,
    description:
      "Build percent-encoded mailto URIs, clean HTML links, and email-safe inline-CSS buttons with one-click client testing.",
    tagline: "Zero Encoding Bugs",
    gradientClass: "bg-gradient-to-br from-[#F59E0B] to-[#EF4444] text-white",
    softBgClass: "bg-orange-500/12 text-orange-800 dark:text-orange-300",
    badgeText: "Inline CSS",
  },
  {
    title: "Email Extractor",
    href: "/email-extractor",
    task: "Extract",
    searchTerms:
      "extract email addresses from text files remove duplicates clean list",
    icon: Filter,
    description:
      "Harvest, deduplicate, sort, and domain-filter emails from messy text, HTML, CSVs, or logs 100% locally in your browser.",
    tagline: "100% Browser-Only",
    gradientClass: "bg-gradient-to-br from-[#14B8A6] to-[#4F46E5] text-white",
    softBgClass: "bg-teal-500/12 text-teal-800 dark:text-teal-300",
    badgeText: "FileReader",
  },
  {
    title: "Header Analyzer",
    href: "/email-header-analyzer",
    task: "Diagnose",
    searchTerms:
      "analyze email headers trace delivery delays sender IP location authentication",
    icon: FileSearch,
    description:
      "Trace raw Gmail & Outlook headers hop-by-hop, measure transit latency, inspect SPF/DKIM/DMARC/ARC, and look up GeoIP & ASNs.",
    tagline: "Hop Timeline + GeoIP",
    gradientClass: "bg-gradient-to-br from-[#0EA5E9] to-[#7C3AED] text-white",
    softBgClass: "bg-sky-500/12 text-sky-800 dark:text-sky-300",
    badgeText: "Auth + Hops",
  },
];

export const NAV_ITEMS: NavItem[] = [HOME_ITEM, ...TOOL_ITEMS];

export const TOOL_GROUPS = TOOL_TASKS.map((task) => ({
  task,
  items: TOOL_ITEMS.filter((tool) => tool.task === task),
}));

function searchWords(value: string) {
  return value.toLowerCase().match(/[a-z0-9]+/g) ?? [];
}

export function searchTools(query: string, task?: ToolTask) {
  const tools =
    TOOL_GROUPS.find((group) => group.task === task)?.items ?? TOOL_ITEMS;
  if (!query.trim()) return tools;
  const terms = searchWords(query);
  if (!terms.length) return [];

  // An exact task name should match the corresponding navigation group.
  const group = TOOL_GROUPS.find(
    ({ task }) => task.toLowerCase() === query.trim().toLowerCase(),
  );
  if (group) return !task || group.task === task ? group.items : [];

  return tools.filter((tool) => {
    const words = searchWords(
      [
        tool.title,
        tool.description,
        tool.tagline,
        tool.badgeText,
        tool.task,
        tool.searchTerms,
      ].join(" "),
    );
    return terms.every((term) => words.some((word) => word.startsWith(term)));
  });
}

export const RESOURCE_ITEMS: NavItem[] = [
  {
    title: "Feature requests",
    href: "/requests",
    icon: Lightbulb,
    description: "Search community ideas, vote and suggest features.",
    tagline: "Help choose what comes next",
    gradientClass: "bg-gradient-to-br from-amber-400 to-orange-600 text-white",
    softBgClass: "bg-amber-500/10 text-amber-800 dark:text-amber-300",
    badgeText: "Vote",
  },
  {
    title: "Documentation",
    href: "/docs",
    icon: BookOpen,
    description:
      "Exhaustive reference for every tool, REST API endpoint, environment variable, Cloudflare KV binding, and Docker setup.",
    tagline: "Complete Reference",
    gradientClass: "bg-gradient-to-br from-[#10B981] to-[#0EA5E9] text-white",
    softBgClass: "bg-emerald-500/12 text-emerald-800 dark:text-emerald-300",
    badgeText: "Guides + API",
  },
  {
    title: "FAQ",
    href: "/faq",
    icon: HelpCircle,
    description:
      "Answers to common questions on privacy, SMTP port 25 behavior, deliverability scoring, self-hosting, and licensing.",
    tagline: "Common Questions",
    gradientClass: "bg-gradient-to-br from-[#7C3AED] to-[#10B981] text-white",
    softBgClass: "bg-violet-500/12 text-violet-800 dark:text-violet-300",
    badgeText: "Q & A",
  },
];

export const LEGAL_ITEMS: NavItem[] = [
  {
    title: "Terms of Service",
    href: "/terms",
    icon: Scale,
    description: "Simple open-source terms governing use of Email Tools.",
    tagline: "Legal",
    gradientClass: "bg-gradient-to-br from-[#111827] to-[#374151] text-white",
    softBgClass: "bg-muted text-foreground",
    badgeText: "Legal",
  },
  {
    title: "Privacy Policy",
    href: "/privacy",
    icon: ShieldCheck,
    description:
      "Plain-English summary of browser-local vs transient tool data.",
    tagline: "Legal",
    gradientClass: "bg-gradient-to-br from-[#10B981] to-[#059669] text-white",
    softBgClass: "bg-muted text-foreground",
    badgeText: "Legal",
  },
  {
    title: "DMCA Policy",
    href: "/dmca",
    icon: FileText,
    description:
      "Copyright notice and takedown procedure for open-source hosting.",
    tagline: "Legal",
    gradientClass: "bg-gradient-to-br from-[#7C3AED] to-[#5B21B6] text-white",
    softBgClass: "bg-muted text-foreground",
    badgeText: "Legal",
  },
  {
    title: "Cookie Policy",
    href: "/cookies",
    icon: Cookie,
    description:
      "How essential browser storage and optional security cookies are used.",
    tagline: "Legal",
    gradientClass: "bg-gradient-to-br from-[#F59E0B] to-[#D97706] text-white",
    softBgClass: "bg-muted text-foreground",
    badgeText: "Legal",
  },
  {
    title: "Disclaimer",
    href: "/disclaimer",
    icon: ShieldAlert,
    description:
      "Diagnostic accuracy notice and MIT as-is software warranty terms.",
    tagline: "Legal",
    gradientClass: "bg-gradient-to-br from-[#EF4444] to-[#B91C1C] text-white",
    softBgClass: "bg-muted text-foreground",
    badgeText: "Legal",
  },
  {
    title: "UGC Disclaimer",
    href: "/ugc-disclaimer",
    icon: MessageSquareWarning,
    description:
      "User-submitted and inbound test email content responsibility notice.",
    tagline: "Legal",
    gradientClass: "bg-gradient-to-br from-[#0EA5E9] to-[#4F46E5] text-white",
    softBgClass: "bg-muted text-foreground",
    badgeText: "Legal",
  },
];

const ALL_NAV_ITEMS = [...NAV_ITEMS, ...RESOURCE_ITEMS, ...LEGAL_ITEMS];

export function getActiveNavItem(pathname: string): NavItem {
  return (
    ALL_NAV_ITEMS.find((item) => isNavItemActive(item, pathname)) ?? HOME_ITEM
  );
}

export function isNavItemActive(item: NavItem, pathname: string) {
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}
