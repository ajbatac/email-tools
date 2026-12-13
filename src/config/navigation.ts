import type { LucideIcon } from "lucide-react";
import {
  AtSign,
  Clock,
  FileSearch,
  Filter,
  Home,
  Link2,
  MailCheck,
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
}

export const NAV_ITEMS: NavItem[] = [
  {
    title: "Main",
    href: "/",
    icon: Home,
    description: "Explore all 8 free, privacy-first email tools.",
    tagline: "All-in-One Hub",
    gradientClass: "bg-gradient-to-br from-[#10B981] to-[#7C3AED] text-white",
    softBgClass: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    badgeText: "8 Tools",
  },
  {
    title: "Email Validator",
    href: "/email-validator",
    icon: ShieldCheck,
    description:
      "Instant single & batch email checks with syntax, typo detection, MX lookup, disposable filtering, and SMTP probing.",
    tagline: "Real-Time Verification",
    gradientClass: "bg-gradient-to-br from-[#10B981] to-[#059669] text-white",
    softBgClass: "bg-emerald-500/12 text-emerald-800 dark:text-emerald-300",
    badgeText: "Single + Batch",
  },
  {
    title: "Spam Checker",
    href: "/spam-checker",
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
    icon: AtSign,
    description:
      "Craft executive, departmental, and creative team email conventions with live domain availability checks and policy exports.",
    tagline: "Brand Naming",
    gradientClass: "bg-gradient-to-br from-[#FFDD00] to-[#F59E0B] text-[#111827]",
    softBgClass: "bg-amber-400/20 text-amber-950 dark:text-amber-200",
    badgeText: "DNS + RDAP",
  },
  {
    title: "Temp Mail",
    href: "/temp-mail",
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
    icon: FileSearch,
    description:
      "Trace raw Gmail & Outlook headers hop-by-hop, measure transit latency, inspect SPF/DKIM/DMARC/ARC, and look up GeoIP & ASNs.",
    tagline: "Hop Timeline + GeoIP",
    gradientClass: "bg-gradient-to-br from-[#0EA5E9] to-[#7C3AED] text-white",
    softBgClass: "bg-sky-500/12 text-sky-800 dark:text-sky-300",
    badgeText: "Auth + Hops",
  },
];

export function getActiveNavItem(pathname: string): NavItem {
  return (
    NAV_ITEMS.find((item) =>
      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href),
    ) ?? NAV_ITEMS[0]
  );
}
