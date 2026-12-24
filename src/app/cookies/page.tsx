import { Cookie } from "lucide-react";

import { LegalPageShell } from "@/components/legal-page-shell";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "Cookie Policy",
  description:
    "How Email Tools uses minimal essential storage (sidebar state, sessionStorage handoff) with no ad tracking cookies.",
  path: "/cookies",
});

const SECTIONS = [
  {
    title: "1. No Advertising or Analytics Cookies",
    body: [
      "Email Tools does not set third-party advertising, behavioral profiling, or cross-site analytics tracking cookies.",
    ],
  },
  {
    title: "2. Strictly Functional Browser Storage",
    body: [
      "We use minimal local browser storage solely so the workspace functions as expected:",
      "The feature board saves a random key in local storage when you first vote or submit an idea. Clearing it removes your access to your pending ideas and the ability to undo earlier votes.",
      "Favorites saves pinned tool identifiers in this browser until you unpin them or clear site data. Your pins are separate from recently used tools.",
      "The homepage remembers up to three recently opened tool identifiers in local storage. This list excludes inputs, query strings and report IDs. Select Clear beside Recently used on the homepage to remove the list.",
      "The sidebar component stores your collapsed/expanded preference in a local browser cookie named `sidebar_state`.",
      "The \"Verify These\" handoff between Email Permutator and Email Validator passes the generated list strictly within your browser tab using session storage or temporary memory.",
    ],
  },
  {
    title: "3. Infrastructure & Anti-Abuse Cookies",
    body: [
      "The hosted deployment runs behind Cloudflare Workers and may apply standard Cloudflare security or Turnstile anti-bot verification cookies when abuse protection is active. Clearing site data also removes recent tools and resets saved preferences.",
    ],
  },
  {
    title: "4. Optional Support Panels",
    body: [
      "Opening a Ko-fi or Buy Me a Coffee support panel loads that provider's page only after you click. Email Tools sets no cookie for this. Any cookies inside the panel belong to the provider and follow its own cookie policy.",
    ],
  },
];

export default function CookiesPage() {
  return (
    <LegalPageShell
      title="Cookie Policy"
      description="Minimal functional browser state only, with zero advertising or behavioral tracking cookies."
      icon={Cookie}
      gradientClass="bg-gradient-to-br from-[#F59E0B] to-[#D97706] text-white"
      currentPath="/cookies"
      sections={SECTIONS}
    />
  );
}
