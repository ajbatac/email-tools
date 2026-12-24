import Link from "next/link";
import { HelpCircle } from "lucide-react";

import { FaqAccordion, type FaqItem } from "@/components/faq-accordion";
import { GitHubIcon } from "@/components/icons/github-icon";
import { Card, CardContent } from "@/components/ui/card";
import { ToolHero } from "@/components/tool-hero";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "FAQ",
  description:
    "Frequently asked questions about Email Tools privacy, SMTP checks on Cloudflare Workers, Temp Mail security, Spam Checker reports, and open-source self-hosting.",
  path: "/faq",
});

const FAQ_ITEMS: FaqItem[] = [
  {
    id: "feature-requests",
    category: "General & Privacy",
    question: "How can I request a feature or change my vote?",
    answer: "Search the feature board for an existing idea. Select its vote button to support it, then select it again to undo your vote. If you cannot find a match, submit a suggestion for review. Keep using the same browser to see pending ideas and manage your votes.",
    relatedHref: "/requests",
    relatedLabel: "Feature requests",
  },
  {
    id: "free-and-open-source",
    category: "General & Privacy",
    question: "Is Email Tools completely free and open source?",
    answer:
      "Yes. All 8 utilities on tools.emailsig.website are free to use with zero account signup, and the entire codebase is open source under the MIT License on GitHub so anyone can inspect, audit, fork, or self-host it.",
    relatedHref: "/docs",
    relatedLabel: "Documentation",
  },
  {
    id: "client-vs-server",
    category: "General & Privacy",
    question: "Which tools run strictly in my browser without uploading data?",
    answer:
      "Email Extractor (including file drag-and-drop via FileReader), Mailto Link Generator, Email Permutator, and the core Email Header Analyzer parser execute 100% locally in your browser. Server endpoints are only called when you query live DNS/MX, RDAP domain checks, Temp Mail, Spam Checker seed reports, or click GeoIP lookup.",
    relatedHref: "/privacy",
    relatedLabel: "Privacy Policy",
  },
  {
    id: "validator-import",
    category: "Email Validator",
    question: "Can I check a spreadsheet without uploading the whole file?",
    answer: "Yes. Choose Bulk, then Import file. Your browser reads CSV, TSV and Excel (.xlsx) files up to 5 MB. Pick the worksheet and email column, confirm whether the first row contains headings and review the preview. Adding addresses keeps your existing draft. Only Verify All sends the list for checking.",
    relatedHref: "/email-validator",
    relatedLabel: "Email Validator",
  },
  {
    id: "validator-bulk",
    category: "Email Validator",
    question: "Can I paste a list directly into Email Validator?",
    answer: "Yes. Select Bulk and paste addresses separated by commas, semicolons, spaces or new lines. Repeated entries count once, even if capitalization differs. Review the count and choose Verify All to submit. Split lists containing more than 150 unique addresses into smaller groups.",
    relatedHref: "/email-validator",
    relatedLabel: "Email Validator",
  },
  {
    id: "validator-unknown",
    category: "Email Validator",
    question: "Why do valid email addresses sometimes return Unknown for SMTP?",
    answer:
      "Cloudflare Workers (where tools.emailsig.website is hosted) blocks raw outbound TCP port 25 connections to prevent spam. Syntax, typo correction, DNS/MX lookups, disposable provider checks, and role flagging still run at full accuracy, while SMTP degrades gracefully to Unknown unless an external SMTP_PROBE_URL relay is configured on a self-hosted instance.",
    relatedHref: "/email-validator",
    relatedLabel: "Email Validator",
  },
  {
    id: "validator-cache-rate-limit",
    category: "Email Validator",
    question: "How long are verification verdicts cached, and are there rate limits?",
    answer:
      "Verification results are cached for 24 hours to avoid hammering target mail servers with repeat checks. Public requests also enforce an in-memory per-IP sliding-window rate limit (and optional Cloudflare Turnstile checks when configured) to protect server IP reputation.",
    relatedHref: "/email-validator",
    relatedLabel: "Email Validator",
  },
  {
    id: "validator-risky",
    category: "Email Validator",
    question: "What does a Risky badge mean compared to Invalid?",
    answer:
      "Invalid means the address cannot receive mail reliably (bad syntax, missing domain or MX records, disposable throwaway domain, or explicit SMTP 5xx user rejection). Risky means the domain can accept mail, but there is a deliverability caveat: a catch-all mail server, a generic shared role prefix (info@, sales@), or a probable domain typo.",
    relatedHref: "/email-validator",
    relatedLabel: "Email Validator",
  },
  {
    id: "spam-checker-setup",
    category: "Spam & Temp Mail",
    question: "How does Spam & Deliverability Checker receive my test email?",
    answer:
      "When you open the tool, it generates a unique check-<id> seed address paired with a 7-day report URL that polls every 3 seconds. When inbound email routing is connected (via workers/email-routing-inbound.ts), incoming messages trigger POST /api/spam-checker/inbound. For local or offline testing, click the raw .eml toggle on the report card to analyze any full message source directly.",
    relatedHref: "/spam-checker",
    relatedLabel: "Spam Checker",
  },
  {
    id: "spam-checker-retention",
    category: "Spam & Temp Mail",
    question: "How long are shareable Spam Checker reports stored?",
    answer:
      "Each report URL (/spam-checker/report/[id]) is persisted for 7 days in Workers KV (SPAM_REPORTS_KV) or server memory so you can share diagnostics with your IT or DevOps team, after which it expires automatically.",
    relatedHref: "/spam-checker",
    relatedLabel: "Spam Checker",
  },
  {
    id: "temp-mail-security",
    category: "Spam & Temp Mail",
    question: "Is it safe to preview HTML messages inside Temporary Disposable Email?",
    answer:
      "Yes. Before rendering, our HTML sanitizer strips all <script> tags, inline on* event handlers, javascript: URIs, external remote images, and 1x1 tracking pixels, blocks risky attachments (.exe, .js, .svg, etc.), and renders HTML inside a locked-down <iframe sandbox=\"\">. Inboxes self-destruct after 30 minutes.",
    relatedHref: "/temp-mail",
    relatedLabel: "Temp Mail",
  },
  {
    id: "permutator-to-validator",
    category: "Headers, Extractor & Permutator",
    question: "How does the 1-click \"Verify These\" button work in Email Permutator?",
    answer:
      "Verify These queues the generated addresses in this tab using session storage or temporary memory. Review the addresses in Email Validator. Only Verify All submits the queue for server checks.",
    relatedHref: "/email-permutator",
    relatedLabel: "Email Permutator",
  },
  {
    id: "header-analyzer-reply-to",
    category: "Headers, Extractor & Permutator",
    question: "Why does Email Header Analyzer warn when Reply-To differs from From?",
    answer:
      "Spoofing and Business Email Compromise (BEC) campaigns frequently forge a trusted From display domain or lookalike header while pointing Reply-To to an attacker-controlled external domain. Header Analyzer highlights domain mismatches automatically so IT admins can spot suspicious routing immediately.",
    relatedHref: "/email-header-analyzer",
    relatedLabel: "Header Analyzer",
  },
  {
    id: "header-analyzer-geoip",
    category: "Headers, Extractor & Permutator",
    question: "Does Header Analyzer send my raw email headers to the server for GeoIP?",
    answer:
      "No. Raw headers are unfolded and parsed 100% locally in your browser. When you click \"Lookup Hop GeoIP / ASN\", only the extracted IP addresses are sent to POST /api/email-header-analyzer/geoip (which skips private RFC 1918 / loopback IPs and queries ipwho.is with 24-hour caching).",
    relatedHref: "/email-header-analyzer",
    relatedLabel: "Header Analyzer",
  },
  {
    id: "self-host-cloudflare",
    category: "Self-Hosting & Open Source",
    question: "Can I deploy my own copy to Cloudflare Workers or Node.js?",
    answer:
      "Yes. The repository builds both as a standard Next.js 16 server (npm run build && npm run start) and as a Cloudflare Worker via vinext (npm run build:vinext && npm run deploy:vinext) using typed cloudflare.config.ts and automatic KV provisioning.",
    relatedHref: "/docs",
    relatedLabel: "Documentation",
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6">
      <ToolHero
        title="Frequently Asked Questions"
        description="Quick answers about privacy guarantees, Cloudflare Workers port 25 limits, Temp Mail sanitization, deliverability scoring, and self-hosting."
        icon={HelpCircle}
        gradientClass="bg-gradient-to-br from-[#7C3AED] to-[#10B981] text-white"
        badgeText="Q & A"
      />

      <FaqAccordion items={FAQ_ITEMS} />

      <Card className="rounded-3xl border-border/80 bg-muted/20 shadow-sm">
        <CardContent className="flex flex-wrap items-center justify-between gap-3 p-5 text-xs">
          <span className="text-muted-foreground">
            Need deeper API schemas, environment variable details, or deployment steps?
          </span>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/docs"
              className="rounded-full bg-[#10B981] px-4 py-1.5 font-bold text-[#052E16] hover:opacity-90"
            >
              Read Full Documentation
            </Link>
            <a
              href="https://github.com/ajbatac/email-tools/issues"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-4 py-1.5 font-semibold text-foreground hover:bg-muted"
            >
              <GitHubIcon className="size-3.5 shrink-0" />
              Ask on GitHub Issues
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
