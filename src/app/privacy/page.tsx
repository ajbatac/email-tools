import { ShieldCheck } from "lucide-react";

import { LegalPageShell } from "@/components/legal-page-shell";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "Plain-English Privacy Policy explaining local-only vs short-TTL server data handling across Email Tools.",
  path: "/privacy",
});

const SECTIONS = [
  {
    title: "1. Browser-Only Tools",
    body: [
      "The favorites list stores only your pinned tool identifiers on this device until removed. Guided transfers of extracted addresses or report headers use temporary tab memory, cleared when read or after one minute.",
      "Recently used tools are stored only in this browser. The list contains up to three tool identifiers and excludes inputs and report details. You can clear it on the homepage.",
      "Email Extractor, Mailto Link Generator, Email Permutator, and the core Email Header Analyzer parser execute locally inside your web browser. Pasted text, dropped files, and raw headers stay on your device during these tasks. Optional location lookups send IP addresses, and Verify All sends the queued addresses to the server.",
    ],
  },
  {
    title: "2. Server-Side & Short-TTL Diagnostic Data",
    body: [
      "Certain tools perform server lookups or receive test messages and retain data only on short, automatic expiration timers:",
      "Email Validator caches verification verdicts for up to 24 hours to minimize repeated DNS/SMTP lookups, and applies short-lived per-IP rate limiting.",
      "Spam & Deliverability Checker stores generated seed checks and incoming diagnostic reports for 7 days in memory or Workers KV so shareable URLs remain accessible.",
      "Temporary Disposable Email allocates burner aliases that automatically purge all stored messages after 30 minutes.",
      "Name Generator domain lookups and Header Analyzer GeoIP lookups cache public DNS/RDAP and IP metadata briefly (15 minutes to 24 hours) to protect upstream APIs.",
    ],
  },
  {
    title: "3. Third-Party Lookups",
    body: [
      "When you trigger DNS/MX/PTR queries, RDAP domain checks (registry servers or rdap.org), GeoIP lookups (ipwho.is, freeipapi.com or get.geojs.io), or Cloudflare Turnstile verification, only the queried domain, IP address, email check target, or verification token needed to answer the request is sent to those infrastructure providers.",
      "The Ko-fi and Buy Me a Coffee support panels load from those providers only after you open them. Anything you do inside a panel, including a donation, is handled by the provider under its own privacy policy.",
    ],
  },
  {
    title: "4. Zero Data Selling & No User Accounts",
    body: [
      "Email Tools requires no user account, creates no user profiles, and never sells, rents, or monetizes submitted addresses or test emails. Anyone wishing strict data residency can self-host the MIT repository on their own Cloudflare account or server.",
    ],
  },
  {
    title: "5. Feature Requests",
    body: [
      "Search terms stay in your browser. When you vote or suggest an idea, the board uses a random browser key. The server stores its hash with votes and suggestions to recognize repeat visits. The board receives no inputs from other tools.",
      "Suggestions are visible to the submitting browser and reviewers until approved. Approved titles and descriptions and total vote counts are public. Omit contact details and private information. Requests remain until removed, and votes remain until withdrawn or the request is removed.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalPageShell
      title="Privacy Policy"
      description="No accounts, no tracking profiles, browser-local processing where possible, and automatic short-TTL purges on server checks."
      icon={ShieldCheck}
      gradientClass="bg-gradient-to-br from-[#10B981] to-[#059669] text-white"
      currentPath="/privacy"
      sections={SECTIONS}
    />
  );
}
