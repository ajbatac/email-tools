import type { LucideIcon } from "lucide-react";
import { AtSign, Clock, Home, MailCheck, ShieldCheck } from "lucide-react";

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
      "Instant single-email verification with syntax, DNS/MX, disposable, role, and SMTP checks.",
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
];

export function getActiveNavItem(pathname: string): NavItem {
  return (
    NAV_ITEMS.find((item) =>
      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href),
    ) ?? NAV_ITEMS[0]
  );
}
