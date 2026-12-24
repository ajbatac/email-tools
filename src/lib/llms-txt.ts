const DEFAULT_CANONICAL_URL = "https://tools.emailsig.website";
const DEFAULT_PARENT_SITE_URL = "https://www.emailsig.website";
const GITHUB_REPO_URL = "https://github.com/ajbatac/email-tools";

function normalizeBaseUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim().replace(/\/+$/, "");
  return `${trimmed}/`;
}

/**
 * Generates the root `/llms.txt` markdown document following the llmstxt.org v2.1 specification:
 * H1 title -> blockquote summary -> Base URL -> top-level context (with H3 subheadings) -> H2 file-list sections.
 */
export function buildLlmsTxt(
  baseUrl: string = DEFAULT_CANONICAL_URL,
  parentSiteUrl: string = DEFAULT_PARENT_SITE_URL,
): string {
  const normalizedBaseUrl = normalizeBaseUrl(baseUrl);

  const lines = [
    "# Email Tools by emailsig.website",
    "",
    "> Free, open-source, privacy-first suite of 8 email utilities for address verification, deliverability diagnostics, business email naming, 30-minute disposable OTP inboxes, B2B permutations, mailto link building, local email extraction, and RFC 5322 header forensics.",
    "",
    `Base URL: ${normalizedBaseUrl}`,
    "",
    "Email Tools is built with Next.js 16, React 19, TypeScript, Tailwind CSS v4, shadcn/ui, and Cloudflare Workers (via vinext). Every client-side tool runs strictly in the browser without uploading text dumps, while server diagnostics use sliding-window IP rate limits, ephemeral TTL caches, and optional Cloudflare Turnstile verification.",
    "",
    "Find tools by task",
    "",
    "Search the homepage for a tool name or a task such as remove duplicates. Choose Verify, Diagnose, Generate, Extract or Test to narrow results. All tools keeps the search text and removes the task filter.",
    "Press Ctrl+K or ⌘K to open the tool finder. Use the arrow keys to select a result, Enter to open it or Escape to return to the previous field.",
    "Recently used stores up to three tool identifiers in this browser. It excludes email addresses, message contents, query strings and report links. Clear removes the list across tabs in the same browser profile.",
    "",
    "### Architecture & Runtime Notes",
    "",
    "- Browser-only tools (`/email-permutator`, `/mailto-generator`, `/email-extractor`, and local RFC 5322 parsing in `/email-header-analyzer`) execute 100% client-side with zero payload transmission.",
    "- Cloudflare Workers blocks outbound TCP port 25 by default; `/email-validator` delegates live SMTP RCPT TO probing when `SMTP_PROBE_URL` is configured and otherwise degrades gracefully to `unknown` after syntax, MX, disposable, and role-account checks.",
    "- Interactive `/spam-checker` inbound webhooks and `/temp-mail` live burner reception use Cloudflare Email Routing (`workers/email-routing-inbound.ts`) paired with KV namespaces (`SPAM_REPORTS_KV`, `TEMP_MAIL_KV`) or in-memory TTL stores in local development.",
    "- Static reference routes (`/docs`, `/faq`, and legal notices) contain zero dynamic clock calls and are safe for prerendering.",
    "",
    "### Quick Machine Guidance",
    "",
    "- Prefer `/docs` for complete API JSON schemas, environment variables, KV bindings, and Docker SpamAssassin setup.",
    "- Prefer `/faq` for operational nuances such as SMTP port 25 limits, 0-10 deliverability score weights, privacy guarantees, and MIT licensing.",
    "- API routes under `/api/*` accept and return `application/json` (inbound webhook endpoints also accept raw `message/rfc822` payloads) and enforce per-IP rate limits (`429 Too Many Requests` with `Retry-After` headers).",
    "",
    "## Tools",
    "",
    "Core user-facing email utilities organized by workflow.",
    "",
    "- [Email Validator](email-validator): Single and Bulk (paste or preview CSV, TSV and XLSX columns locally, verify up to 150 unique addresses) email verification covering RFC syntax, domain typo suggestions, live DNS MX lookup, disposable provider filtering, role-account flagging, optional SMTP RCPT TO ping, 24h caching, and Cloudflare Turnstile.",
    "- [Spam & Deliverability Checker](spam-checker): Unique `check-<id>` seed address generator paired with inbound email parsing, SPF/DKIM/DMARC/PTR authentication audits, DNSBL checks (Spamhaus, Barracuda, SpamCop, CBL, SORBS), content hygiene analysis, containerized SpamAssassin scoring, and 7-day shareable `/spam-checker/report/[id]` URLs.",
    "- [Business Email Name Generator](email-generator): Structured corporate email convention generator grouped into Personal Executive, Departmental/Alias, and Short/Creative styles with live DNS + RDAP domain availability checks and Markdown/CSV team policy export.",
    "- [Temporary Disposable Email](temp-mail): Zero-signup 30-minute burner inbox (`adjective.nounNN@domain`) with 5-second polling, automated HTML script/pixel sanitization, dangerous attachment blocking, and 1-click 4-8 digit OTP code extraction.",
    "- [Email Permutator](email-permutator): Generates 34+ standard B2B corporate patterns (47+ with middle initial) across up to 3 company domains, with CSV/newline export and 1-click handoff into `/email-validator?batch=permutator`.",
    "- [Mailto Link Generator](mailto-generator): RFC 6068 percent-encoded `mailto:` URI builder (`%20` spaces, `%0D%0A` CRLF breaks) producing raw links, escaped `<a>` HTML tags, customizable inline-CSS email buttons, and live local client testing.",
    "- [Email Extractor](email-extractor): Client-only harvester processing raw text, HTML, CSVs, and `.txt`/`.log` FileReader drops locally to deduplicate, sort, lowercase, exclude roles, filter domains, summarize top domains, and export comma/semicolon/newline/CSV lists.",
    "- [Email Header Analyzer](email-header-analyzer): Parses raw Gmail (`Show Original`) and Outlook (`Message Details`) headers into chronological `Received:` hop timelines with latency bottleneck metrics, SPF/DKIM/DMARC/ARC summaries, `Reply-To`/`Return-Path` mismatch alerts, and on-demand batch GeoIP/ASN lookups.",
    "",
    "## Documentation & Reference",
    "",
    "- [Feature requests](requests): Search published ideas, vote or submit a suggestion for review without signing up.",
    "Technical manuals, architecture specs, REST payloads, and operator answers.",
    "",
    "- [Full Developer Documentation](docs): Complete operator reference covering architecture, all 8 tools, REST API contracts, environment variables, Cloudflare Workers, Docker SpamAssassin, and test commands.",
    "- [Architecture & Stack Overview](docs#architecture): Framework stack, caching model, KV bindings, and security posture.",
    "- [Tool Engine Specifications](docs#tools): Per-tool execution model and algorithmic behavior across server and client paths.",
    "- [REST API Reference](docs#api-reference): Methods, endpoints, request bodies, auth headers, and rate-limit policies.",
    "- [Environment Variables & Bindings](docs#env-vars): Public/secret variables for Turnstile, SMTP relay, SpamAssassin, Temp Mail, and Redis.",
    "- [Cloudflare Workers & Email Routing](docs#cloudflare-workers): Deploying via `vinext` and forwarding catch-all mail via `workers/email-routing-inbound.ts`.",
    "- [SpamAssassin Docker Bridge](docs#spamassassin): Self-hosting `spamd` HTTP scoring sidecars from `docker/spamassassin/`.",
    "- [Frequently Asked Questions](faq): Practical answers on privacy boundaries, port 25 behavior, deliverability score rules, temporary inbox lifetimes, and self-hosting.",
    "- [Product Changelog](changelog): Non-technical release history of new tools, design updates, improvements, and security fixes.",
    "- [Changelog RSS Feed](changelog/rss): Full-text RSS 2.0 feed mirroring every public changelog release (`rss.xml` alias also available).",
    "- [Domain Availability](email-generator): Checks the domain registry directly when possible, with a fallback lookup service.",
    "- [Mail Server Locations](email-header-analyzer): Tries alternate providers when a location lookup fails.",
    "",
    "## REST APIs",
    "",
    "All JSON and inbound endpoints are documented in [the API reference section](docs#api-reference) and return HTTP `429` when rate-limited.",
    "",
    "- [Email Validator Config & Single Check](docs#api-reference): `GET /api/email-validator` returns Turnstile config status; `POST /api/email-validator` validates one address with optional Turnstile token and 24h caching.",
    "- [Batch Email Validation](docs#api-reference): `POST /api/email-validator/batch` validates up to 150 unique addresses from direct entry or tool handoffs. Oversized batches are rejected in full.",
    "- [Spam Checker Seed & Reports](docs#api-reference): `POST /api/spam-checker/seed` creates a 7-day seed address; `GET` and `POST /api/spam-checker/reports/[id]` read reports or score raw RFC 5322 text locally; `POST /api/spam-checker/inbound` ingests webhook mail via `SPAM_CHECKER_WEBHOOK_SECRET`.",
    "- [Domain Availability Lookup](docs#api-reference): `POST /api/email-generator/domain` runs 15-minute cached DNS and RDAP availability checks.",
    "- [Temp Mail Inbox & Inbound](docs#api-reference): `POST /api/temp-mail/inbox` allocates a 30-minute burner inbox; `GET`/`POST`/`DELETE /api/temp-mail/inbox/[id]` reads messages, injects a sample OTP, or purges immediately; `POST /api/temp-mail/inbound` ingests webhook mail via `TEMP_MAIL_WEBHOOK_SECRET`.",
    "- [Header Analyzer Batch GeoIP](docs#api-reference): `POST /api/email-header-analyzer/geoip` enriches up to 15 public IPv4/IPv6 hops with country and ASN metadata (cached 24h, skipping private RFC 1918 ranges).",
    "",
    "## External Resources",
    "",
    `- [EmailSig Parent Platform](${parentSiteUrl}): Main EmailSig brand site and companion email signature workspace.`,
    `- [GitHub Repository](${GITHUB_REPO_URL}): MIT-licensed source code, Cloudflare Worker scripts, and Docker SpamAssassin setup.`,
    `- [README](${GITHUB_REPO_URL}/blob/main/README.md): Quickstart setup, local development, Wrangler KV bindings, and deployment guide.`,
    `- [AGENTS.md](${GITHUB_REPO_URL}/blob/main/AGENTS.md): Repository architecture conventions, Cache Components rules, and verification commands.`,
    "",
    "## Optional",
    "",
    "Static legal disclosures and crawler discovery files.",
    "",
    "- [Terms of Service](terms): Simple open-source MIT software usage terms.",
    "- [Privacy Policy](privacy): Summary of browser-local processing versus transient server/KV diagnostic state.",
    "- [DMCA Policy](dmca): Copyright notice and takedown contact information.",
    "- [Cookie Policy](cookies): Essential browser storage, theme persistence, and optional Cloudflare Turnstile usage.",
    "- [Disclaimer](disclaimer): Diagnostic accuracy limits and as-is warranty terms.",
    "- [UGC Disclaimer](ugc-disclaimer): Notice covering user-submitted headers and inbound test mail payloads.",
    "- [XML Sitemap](sitemap.xml): Search engine index of canonical public routes.",
    "- [RSS Feed Alias](rss.xml): Root alias for the full-text Changelog RSS 2.0 feed.",
    "- [Robots Directives](robots.txt): Crawler rules allowing public pages and disallowing `/api/` endpoints.",
    "",
  ];

  return lines.join("\n");
}
