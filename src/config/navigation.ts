import type { LucideIcon } from "lucide-react";
import {
  AtSign,
  Clock,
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
  description?: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    title: "Main",
    href: "/",
    icon: Home,
    description: "Workspace overview and landing page",
  },
  {
    title: "Email Validator",
    href: "/email-validator",
    icon: ShieldCheck,
    description:
      "Instant single & batch email verification with syntax, DNS/MX, disposable, role, and SMTP checks.",
  },
  {
    title: "Spam Checker",
    href: "/spam-checker",
    icon: MailCheck,
    description:
      "Send a real test email to a unique seed address for a 0–10 deliverability scorecard.",
  },
  {
    title: "Name Generator",
    href: "/email-generator",
    icon: AtSign,
    description:
      "Generate professional email naming conventions with live domain checks and policy exports.",
  },
  {
    title: "Temp Mail",
    href: "/temp-mail",
    icon: Clock,
    description:
      "Zero-signup 30-minute burner inbox with tracker stripping and OTP extraction.",
  },
  {
    title: "Email Permutator",
    href: "/email-permutator",
    icon: Shuffle,
    description:
      "Generate 30+ corporate B2B email patterns across up to 3 domains and verify in 1 click.",
  },
  {
    title: "Mailto Generator",
    href: "/mailto-generator",
    icon: Link2,
    description:
      "Build percent-encoded mailto URIs, HTML anchor snippets, and inline-CSS buttons.",
  },
  {
    title: "Email Extractor",
    href: "/email-extractor",
    icon: Filter,
    description:
      "Extract, deduplicate, sort, and filter emails from messy text, HTML, CSVs, or logs in-browser.",
  },
];

export function getActiveNavItem(pathname: string): NavItem {
  return (
    NAV_ITEMS.find((item) =>
      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href),
    ) ?? NAV_ITEMS[0]
  );
}
