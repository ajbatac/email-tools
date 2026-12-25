import Link from "next/link";
import {
  BookOpen,
  Cloud,
  Code2,
  Cpu,
  KeyRound,
  Layers,
  Server,
  ShieldCheck,
  Terminal,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { GitHubIcon } from "@/components/icons/github-icon";
import { ToolHero } from "@/components/tool-hero";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "Documentation",
  description:
    "Exhaustive technical reference for Email Tools: architecture, all 8 tools, REST APIs, environment variables, Cloudflare Workers KV, SpamAssassin Docker, and contributing.",
  path: "/docs",
});

const QUICK_NAV = [
  { id: "architecture", label: "Architecture" },
  { id: "tools", label: "All 8 Tools" },
  { id: "api-reference", label: "REST API Reference" },
  { id: "env-vars", label: "Environment & Bindings" },
  { id: "cloudflare-workers", label: "Cloudflare Workers & Email Routing" },
  { id: "spamassassin", label: "SpamAssassin Docker" },
  { id: "commands", label: "Scripts & Verification" },
];

const TOOL_SPECS = [
  {
    name: "1. Email Validator",
    href: "/email-validator",
    execution: "Server (Node.js / Cloudflare Workers)",
    details: [
      "Syntax & Typo Check: Validates RFC length limits (<= 254 total chars, <= 64 local part), character classes, dot placement, and common domain/TLD typos (e.g., gamil.com -> gmail.com, .con -> .com).",
      "DNS & MX Lookup: Queries live MX records using node:dns resolveMx (backed by DoH inside Cloudflare Workers) with A/AAAA fallback when domains omit explicit MX records.",
      "Disposable & Role Filtering: Cross-references the disposable-email-domains blocklist (including subdomains) and shared group prefixes (info@, support@, sales@, admin@, including +tag subaddressing).",
      "SMTP Mailbox Ping: Executes a non-intrusive EHLO -> MAIL FROM -> RCPT TO handshake plus a randomized catch-all check when outbound TCP port 25 is available, or delegates via SMTP_PROBE_URL. Gracefully degrades to Unknown when port 25 is blocked.",
      "Single and Bulk tabs: Check one address or paste a list separated by spaces, commas, semicolons or new lines. Bulk shows duplicate counts and accepts up to 150 unique entries. Verify All submits the list. Both modes use a 24-hour result cache, per-IP rate limits and optional Cloudflare Turnstile verification.",
      "In Bulk, choose Import file for a UTF-8 CSV, TSV or Excel (.xlsx) workbook up to 5 MB. Select a visible sheet and a column with one address per cell. Review the header setting, skipped rows and duplicates before adding new addresses. Formula cells are skipped. Split lists above 150 unique addresses before verifying.",
      "After Verify All, select All or a verdict. Choose Export report for a CSV with addresses, verdicts, reasons, suggested corrections and original check times in UTC. A blank suggestion means no correction was offered. Choose Export addresses for a single column.",
    ],
  },
  {
    name: "2. Spam & Deliverability Checker",
    href: "/spam-checker",
    execution: "Server + Optional Email Routing + Docker spamd",
    details: [
      "Unique Seed Generation: Issues check-<id>@<domain> test addresses and creates a pending 7-day report polling every 3 seconds.",
      "Header & Auth Audit: Unfolds raw RFC 5322 messages, resolves SPF, DKIM (<selector>._domainkey), DMARC (_dmarc), and forward-confirmed Reverse DNS (PTR).",
      "DNSBL Blacklist Check: Queries the sending IPv4 against zen.spamhaus.org, b.barracudacentral.org, bl.spamcop.net, cbl.abuseat.org, and dnsbl.sorbs.net.",
      "Content & Link Hygiene: Inspects subject lines for ALL-CAPS shouting, promotional spam triggers, missing text/plain MIME fallbacks, and broken HTTP/HTTPS URLs.",
      "SpamAssassin Scoring & 7-Day Persistence: Integrates with containerized spamd via SPAMASSASSIN_URL and persists scorecards for 7 days at /spam-checker/report/[id] via SPAM_REPORTS_KV or memory.",
    ],
  },
  {
    name: "3. Business Email Name Generator",
    href: "/email-generator",
    execution: "Client Generator + Server DNS/RDAP Check",
    details: [
      "Smart Convention Grouping: Splits suggestions into Personal Executive (alex@, alex.rivera@), Departmental / Alias (hello@, billing@, support@), and Short / Creative (a.rivera@, ar@) based on Founder, Support, Sales, or Billing role focus.",
      "Live Domain Check: Queries DNS (NS/MX/A/AAAA) and rdap.org with 15-minute TTL caching and IP rate limiting to determine whether the brand domain is registered or appears available.",
      "Policy Export: Downloads a complete team naming convention handbook in formatted Markdown (.md) or RFC-4180 CSV (.csv).",
    ],
  },
  {
    name: "4. Temporary Disposable Email",
    href: "/temp-mail",
    execution: "Server TTL Store + Sandboxed Client Preview",
    details: [
      "Instant 30-Minute Inbox: Allocates adjective.nounNN@<domain> burner aliases on load with 1,800-second auto-destruct countdown and 5-second message polling.",
      "HTML Sanitizer & Attachment Blocker: Strips <script>, inline on* event handlers, javascript: URIs, remote images, and 1x1 tracking pixels; blocks executable/scriptable attachments (.exe, .js, .svg, etc.) and renders inside <iframe sandbox=\"\">.",
      "OTP Extractor: Scans plain and HTML bodies for 4-to-8 digit verification codes while filtering false positives like copyright years, pinning clickable OTP pills at the top.",
      "Storage Backends: Supports in-memory TTL map, TEMP_MAIL_KV Cloudflare KV namespace, or shared Upstash Redis REST.",
    ],
  },
  {
    name: "5. Email Permutator",
    href: "/email-permutator",
    execution: "100% Browser-Side + SessionStorage Validator Handoff",
    details: [
      "Pattern Generation: Generates 34 distinct B2B patterns from first + last name and expands to 47 unique patterns when a middle initial is provided.",
      "Multi-Domain Support: Accepts up to 3 company domains simultaneously, producing grouped combinations filterable by Standard, Initials, Reversed, and Middle Initial.",
      "Direct Validator Handoff: One-click \"Verify These\" writes up to 150 permutations into sessionStorage and launches /email-validator?batch=permutator, alongside newline clipboard copy and single-column CSV download.",
    ],
  },
  {
    name: "6. Mailto Link Generator",
    href: "/mailto-generator",
    execution: "100% Browser-Side",
    details: [
      "RFC 6068 Percent-Encoding: Safely encodes spaces (%20), CRLF line breaks (%0D%0A), and reserved query characters (&, ?, +) across To, CC, BCC, Subject, and Body.",
      "Dual Snippets + Live Client Test: Produces both raw mailto: URIs (with length warnings above 2,000 chars) and escaped <a> HTML links, plus an immediate Test Link button.",
      "Inline-CSS Button Builder: Live preview and copyable email-client-safe styled HTML anchor button with configurable colors, padding, radius, and weight.",
    ],
  },
  {
    name: "7. Email Extractor",
    href: "/email-extractor",
    execution: "100% Browser-Side (FileReader API)",
    details: [
      "Local Text & File Processing: Accepts pasted text dumps, HTML, CSVs, or dragged .txt/.log/.csv files processed entirely locally via FileReader with zero server uploads.",
      "Smart Cleanup Controls: Ignores image/static asset suffixes (.png, .webp, .css, .js), supports deduplication, A-Z sorting, lowercasing, role-account exclusion, and domain include/exclude filtering.",
      "Analytics & Exports: Displays raw match count, duplicates removed, and top domains with share bars; exports comma-separated, semicolon-separated (Outlook), newline, or CSV.",
    ],
  },
  {
    name: "8. Email Header Analyzer",
    href: "/email-header-analyzer",
    execution: "Browser Parser + Optional Server Batch GeoIP API",
    details: [
      "Unfolded RFC 5322 Parsing: Handles Gmail \"Show Original\" and Outlook \"Message Details\" dumps, separating header blocks from bodies cleanly.",
      "Chronological Hop Timeline: Reverses Received: chains from Hop #1 (origin) to final server, parsing hosts, IPs, TLS ciphers, protocols, timestamps, cumulative seconds, and delay bottlenecks.",
      "Auth & Anomaly Audit: Summarizes SPF, DKIM, DMARC, and ARC verdicts and flags Reply-To / Return-Path domain mismatches alongside Message-ID, X-Mailer, and originating public IP.",
      "Batch GeoIP / ASN Lookup: Enriches public hop IPs on demand via POST /api/email-header-analyzer/geoip (24h cached ipwho.is lookup, skipping private/loopback RFC 1918 ranges).",
    ],
  },
];

const API_ENDPOINTS = [
  {
    method: "GET",
    path: "/api/email-validator",
    body: "None",
    notes: "Returns Turnstile status: { turnstile: { configured, siteKey } }.",
  },
  {
    method: "POST",
    path: "/api/email-validator",
    body: '{ "email": "alex@example.com", "turnstileToken?": "..." }',
    notes: "IP rate-limited, optional Turnstile check, 24h cache, full verification result.",
  },
  {
    method: "POST",
    path: "/api/email-validator/batch",
    body: '{ "emails": ["..."], "turnstileToken?": "..." }',
    notes: "Verifies up to 150 unique addresses from direct entry, Extractor or Permutator. Larger batches return HTTP 400 without processing a partial list.",
  },
  {
    method: "POST",
    path: "/api/spam-checker/seed",
    body: "None",
    notes: "Generates unique check-<id> seed address and creates 7-day report.",
  },
  {
    method: "POST",
    path: "/api/spam-checker/inbound",
    body: 'raw message/rfc822 OR { "to": "...", "rawEmail": "...", "sourceIp?": "..." }',
    notes: "Authenticated via SPAM_CHECKER_WEBHOOK_SECRET; runs full deliverability audit.",
  },
  {
    method: "GET / POST",
    path: "/api/spam-checker/reports/[id]",
    body: 'POST accepts { "rawEmail": "..." } for local analysis',
    notes: "Fetches pending/completed 0-10 scorecard retained for 7 days.",
  },
  {
    method: "POST",
    path: "/api/email-generator/domain",
    body: '{ "domain": "acmelabs.io" }',
    notes: "IP rate-limited DNS + RDAP domain availability lookup cached 15 minutes.",
  },
  {
    method: "POST",
    path: "/api/temp-mail/inbox",
    body: "None",
    notes: "Allocates a new 30-minute disposable alias and returns inbox metadata.",
  },
  {
    method: "GET / POST / DELETE",
    path: "/api/temp-mail/inbox/[id]",
    body: "POST optionally injects a local sample OTP message",
    notes: "Polls messages (GET), delivers sample OTP (POST), or purges inbox immediately (DELETE).",
  },
  {
    method: "POST",
    path: "/api/temp-mail/inbound",
    body: 'raw message/rfc822 OR { "to": "...", "rawEmail": "..." }',
    notes: "Authenticated via TEMP_MAIL_WEBHOOK_SECRET (or SPAM_CHECKER_WEBHOOK_SECRET); sanitizes & extracts OTP.",
  },
  {
    method: "POST",
    path: "/api/email-header-analyzer/geoip",
    body: '{ "ips": ["8.8.8.8", "1.1.1.1"] }',
    notes: "IP rate-limited batch GeoIP + ASN lookup (max 15 IPs, 24h cache, skips RFC 1918).",
  },
];

const ENV_VARS = [
  { name: "NEXT_PUBLIC_SITE_URL", scope: "Public", desc: "Canonical URL used in metadata, sitemap.xml, and robots.txt (defaults to https://tools.emailsig.website)." },
  { name: "NEXT_PUBLIC_TURNSTILE_SITE_KEY", scope: "Public", desc: "Cloudflare Turnstile widget site key rendered on Email Validator." },
  { name: "TURNSTILE_SECRET", scope: "Secret", desc: "Cloudflare Turnstile secret verified server-side via siteverify." },
  { name: "TURNSTILE_HOSTNAMES", scope: "Config", desc: "Comma-separated allowed Turnstile hostnames (e.g., localhost,tools.emailsig.website)." },
  { name: "SMTP_PROBE_URL", scope: "Config", desc: "Optional HTTP relay endpoint ({ email, domain, mxRecords }) used when TCP port 25 is blocked on Workers." },
  { name: "SMTP_PROBE_SECRET", scope: "Secret", desc: "Bearer token sent to SMTP_PROBE_URL." },
  { name: "SMTP_HELO_DOMAIN", scope: "Config", desc: "Custom EHLO domain for direct Node SMTP checks (defaults to localhost)." },
  { name: "SMTP_PROBE_FROM", scope: "Config", desc: "Custom MAIL FROM address for Node SMTP checks." },
  { name: "SPAM_CHECKER_SEED_DOMAIN", scope: "Config", desc: "Domain for check-* seed addresses (defaults to CANONICAL_HOSTNAME)." },
  { name: "SPAM_CHECKER_WEBHOOK_SECRET", scope: "Secret", desc: "Bearer or x-webhook-secret required by POST /api/spam-checker/inbound." },
  { name: "SPAMASSASSIN_URL", scope: "Config", desc: "URL of containerized SpamAssassin HTTP bridge (docker/spamassassin/)." },
  { name: "SPAMASSASSIN_SECRET", scope: "Secret", desc: "Bearer token sent to SPAMASSASSIN_URL." },
  { name: "TEMP_MAIL_DOMAIN", scope: "Config", desc: "Domain used for burner aliases (defaults to CANONICAL_HOSTNAME)." },
  { name: "TEMP_MAIL_WEBHOOK_SECRET", scope: "Secret", desc: "Bearer or x-webhook-secret for POST /api/temp-mail/inbound (falls back to SPAM_CHECKER_WEBHOOK_SECRET)." },
  { name: "UPSTASH_REDIS_REST_URL", scope: "Secret", desc: "Optional Upstash Redis REST URL for shared 30m Temp Mail persistence." },
  { name: "UPSTASH_REDIS_REST_TOKEN", scope: "Secret", desc: "Upstash Redis REST bearer token." },
];

export default function DocsPage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6">
      <ToolHero
        title="Documentation"
        description="Exhaustive developer and operator manual covering architecture, every tool engine, REST API payloads, environment configuration, Cloudflare Workers bindings, and local verification."
        icon={BookOpen}
        gradientClass="bg-gradient-to-br from-[#10B981] to-[#0EA5E9] text-white"
        badgeText="Complete Reference"
      />

      {/* Quick Navigation */}
      <Card className="rounded-3xl border-border/80 bg-muted/20 shadow-sm">
        <CardContent className="flex flex-wrap items-center gap-2 p-4 sm:p-5">
          <span className="mr-1 text-xs font-extrabold tracking-wider uppercase text-muted-foreground">
            Jump to:
          </span>
          {QUICK_NAV.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="rounded-full border border-border bg-background px-3 py-1 text-xs font-semibold text-foreground transition-colors hover:border-[#10B981]/50 hover:bg-muted"
            >
              {item.label}
            </a>
          ))}
        </CardContent>
      </Card>

      {/* Architecture */}
      <Card id="architecture" className="scroll-mt-20 rounded-3xl border-border/80 shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Layers className="size-5 text-[#10B981]" />
            <CardTitle>Architecture &amp; Tech Stack</CardTitle>
          </div>
          <CardDescription>
            Next.js 16.5 App Router + React 19 + Tailwind CSS v4 compiled to Cloudflare Workers via vinext.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 @xl/content:grid-cols-2">
          <div className="space-y-2 rounded-2xl border border-border/70 bg-muted/20 p-4 text-sm">
            <p className="font-bold text-foreground">Frontend &amp; Cache Components</p>
            <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-muted-foreground">
              <li>Next.js 16.5.1 with cacheComponents, partialPrefetching, and React Compiler enabled.</li>
              <li>UI primitives in src/components/ui/ built on @base-ui/react using Base UI render props.</li>
              <li>Navigation driven by src/config/navigation.ts across sidebar, breadcrumbs, and landing bento grid.</li>
              <li>Browser-only tools (Permutator, Mailto, Extractor, Header parser) require zero backend round-trips.</li>
            </ul>
          </div>
          <div className="space-y-2 rounded-2xl border border-border/70 bg-muted/20 p-4 text-sm">
            <p className="font-bold text-foreground">Backend Engines &amp; Isolation</p>
            <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-muted-foreground">
              <li>Modular TypeScript engines under src/lib/&lt;tool&gt;/ tested via native Node test runner.</li>
              <li>Dynamic @cloudflare/workers KV lookups let both next build and vinext Vite builds succeed.</li>
              <li>Abuse protection combines sliding-window IP rate limits, TTL caches, and Cloudflare Turnstile.</li>
              <li>Static legal and resource pages contain zero volatile runtime dates for clean prerendering.</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* All 8 Tools */}
      <Card id="tools" className="scroll-mt-20 rounded-3xl border-border/80 shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Cpu className="size-5 text-[#7C3AED]" />
            <CardTitle>Detailed Tool Guides (All 8 Tools)</CardTitle>
          </div>
          <CardDescription>
            Inputs, algorithms, TTLs, exports, and execution boundaries for each utility.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {TOOL_SPECS.map((tool) => (
            <div
              key={tool.href}
              className="space-y-2.5 rounded-2xl border border-border/80 bg-card p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link
                  href={tool.href}
                  className="text-base font-extrabold text-foreground underline-offset-4 hover:text-[#10B981] hover:underline"
                >
                  {tool.name}
                </Link>
                <Badge variant="outline" className="font-mono text-[11px]">
                  {tool.execution}
                </Badge>
              </div>
              <ul className="list-disc space-y-1 pl-5 text-xs leading-relaxed text-muted-foreground">
                {tool.details.map((detail, idx) => (
                  <li key={idx}>{detail}</li>
                ))}
              </ul>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* REST API Reference */}
      <Card id="api-reference" className="scroll-mt-20 rounded-3xl border-border/80 shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Code2 className="size-5 text-[#0EA5E9]" />
            <CardTitle>REST API Reference</CardTitle>
          </div>
          <CardDescription>
            JSON endpoints exposed under src/app/api/. Protected by IP rate limiting headers (X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div role="region" aria-label="REST API endpoints" tabIndex={0} className="overflow-x-auto rounded-2xl border border-border/80 focus-visible:outline-2 focus-visible:outline-ring">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border/80 bg-muted/40 text-[11px] font-bold uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3">Endpoint</th>
                  <th className="px-4 py-3">Payload</th>
                  <th className="px-4 py-3">Behavior</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {API_ENDPOINTS.map((ep) => (
                  <tr key={`${ep.method}-${ep.path}`} className="align-top">
                    <td className="px-4 py-3 font-mono font-bold text-foreground whitespace-nowrap">
                      {ep.method}
                    </td>
                    <td className="px-4 py-3 font-mono text-foreground whitespace-nowrap">
                      {ep.path}
                    </td>
                    <td className="px-4 py-3 font-mono text-muted-foreground">
                      {ep.body}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {ep.notes}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Environment Variables & KV Bindings */}
      <Card id="env-vars" className="scroll-mt-20 rounded-3xl border-border/80 shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-2">
            <KeyRound className="size-5 text-[#F59E0B]" />
            <CardTitle>Environment Variables &amp; KV Bindings</CardTitle>
          </div>
          <CardDescription>
            Every variable is optional for local development. Never commit .env.local or raw secret values.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div role="region" aria-label="Environment variables and bindings" tabIndex={0} className="overflow-x-auto rounded-2xl border border-border/80 focus-visible:outline-2 focus-visible:outline-ring">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border/80 bg-muted/40 text-[11px] font-bold uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Variable</th>
                  <th className="px-4 py-3">Kind</th>
                  <th className="px-4 py-3">Purpose</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {ENV_VARS.map((v) => (
                  <tr key={v.name} className="align-top">
                    <td className="px-4 py-2.5 font-mono font-semibold text-foreground whitespace-nowrap">
                      {v.name}
                    </td>
                    <td className="px-4 py-2.5">
                      <Badge variant="outline" className="text-[10px]">
                        {v.scope}
                      </Badge>
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground">
                      {v.desc}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 gap-3 @xl/content:grid-cols-3">
            <div className="rounded-2xl border border-border/80 bg-muted/20 p-3.5 text-xs">
              <p className="font-mono font-bold text-foreground">VINEXT_KV_CACHE</p>
              <p className="mt-1 text-muted-foreground">
                Required by vinext kvDataAdapter() in vite.config.ts for production ISR / Cache Components storage.
              </p>
            </div>
            <div className="rounded-2xl border border-border/80 bg-muted/20 p-3.5 text-xs">
              <p className="font-mono font-bold text-foreground">SPAM_REPORTS_KV</p>
              <p className="mt-1 text-muted-foreground">
                Optional Cloudflare KV namespace retaining Spam Checker scorecards for 7 days across isolates.
              </p>
            </div>
            <div className="rounded-2xl border border-border/80 bg-muted/20 p-3.5 text-xs">
              <p className="font-mono font-bold text-foreground">TEMP_MAIL_KV</p>
              <p className="mt-1 text-muted-foreground">
                Optional Cloudflare KV namespace retaining temporary burner aliases and messages for 30 minutes.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cloudflare Workers & Inbound Email Routing */}
      <div className="grid grid-cols-1 gap-4 @3xl/content:grid-cols-2 @3xl/content:gap-6">
        <Card id="cloudflare-workers" className="scroll-mt-20 rounded-3xl border-border/80 shadow-sm">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Cloud className="size-5 text-[#F97316]" />
              <CardTitle>Cloudflare Workers &amp; Email Routing</CardTitle>
            </div>
            <CardDescription>
              Typed deployment config in cloudflare.config.ts + companion Email Routing handler.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs leading-relaxed text-muted-foreground">
            <p>
              <strong className="text-foreground">Port 25 Behavior:</strong> Cloudflare Workers block outbound TCP port 25. Syntax, typo, DNS/MX (DoH), disposable, role, cache, rate limiting, and Turnstile run natively on Workers. Set <code className="font-mono text-foreground">SMTP_PROBE_URL</code> if you operate an external SMTP relay.
            </p>
            <p>
              <strong className="text-foreground">Inbound Email Routing Worker:</strong> Deploy <code className="font-mono text-foreground">workers/email-routing-inbound.ts</code> as your Cloudflare Email Routing catch-all handler. It routes <code className="font-mono text-foreground">check-*</code> recipients to <code className="font-mono text-foreground">/api/spam-checker/inbound</code> and other active addresses to <code className="font-mono text-foreground">/api/temp-mail/inbound</code>.
            </p>
            <pre className="overflow-x-auto rounded-2xl border border-border/70 bg-muted/40 p-3 font-mono text-[11px] text-foreground">
{`npx cf auth login
npm run build:vinext
npm run deploy:vinext`}
            </pre>
          </CardContent>
        </Card>

        <Card id="spamassassin" className="scroll-mt-20 rounded-3xl border-border/80 shadow-sm">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Server className="size-5 text-[#7C3AED]" />
              <CardTitle>Containerized SpamAssassin Bridge</CardTitle>
            </div>
            <CardDescription>
              Optional sidecar under docker/spamassassin/ for real spamd rule weights.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs leading-relaxed text-muted-foreground">
            <p>
              Start the bundled Docker Compose service (runs Apache SpamAssassin <code className="font-mono text-foreground">spamd</code> behind a lightweight HTTP bridge) and point <code className="font-mono text-foreground">SPAMASSASSIN_URL</code> + <code className="font-mono text-foreground">SPAMASSASSIN_SECRET</code> at it.
            </p>
            <pre className="overflow-x-auto rounded-2xl border border-border/70 bg-muted/40 p-3 font-mono text-[11px] text-foreground">
{`cd docker/spamassassin
SPAMASSASSIN_SECRET=replace-me docker compose up -d`}
            </pre>
            <p>
              When <code className="font-mono text-foreground">SPAMASSASSIN_URL</code> is unset, Spam Checker reports still compute authentication, DNSBL, and content hygiene scores and note SpamAssassin as unconfigured.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Scripts & Contributing */}
      <Card id="commands" className="scroll-mt-20 rounded-3xl border-border/80 shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Terminal className="size-5 text-[#10B981]" />
            <CardTitle>CLI Scripts, Testing &amp; Contributing</CardTitle>
          </div>
          <CardDescription>
            Every PR should pass unit tests, TypeScript checks, ESLint, Next.js build, and vinext build.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <pre className="overflow-x-auto rounded-2xl border border-border/70 bg-muted/40 p-4 font-mono text-xs text-foreground">
{`npm run dev            # Next.js 16 Turbopack dev server (http://localhost:3000)
npm run dev:vinext     # Vite + vinext Workers runtime dev server (http://localhost:3001)
npm test               # Run all 39 unit tests across 9 test suites (node --test)
npm run typecheck      # next typegen && tsc --noEmit
npm run lint           # ESLint (eslint-config-next/core-web-vitals + typescript)
npm run build          # Production Next.js build (Cache Components verification)
npm run build:vinext   # Production Cloudflare Workers bundle (vite build)
npm run deploy:vinext  # Deploy Worker + KV bindings + custom domain via cf`}
          </pre>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-muted/20 p-4 text-xs">
            <span className="flex items-center gap-2 text-muted-foreground">
              <ShieldCheck className="size-4 text-[#10B981]" />
              Have questions or want to request a tool? Check the FAQ or open an issue on GitHub.
            </span>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/faq"
                className="rounded-full border border-border bg-background px-3 py-1.5 font-semibold text-foreground hover:border-[#10B981]/50"
              >
                Read FAQ
              </Link>
              <a
                href="https://github.com/ajbatac/email-tools"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-3 py-1.5 font-semibold text-white hover:opacity-90"
              >
                <GitHubIcon className="size-3.5 shrink-0" />
                GitHub Repo
              </a>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
