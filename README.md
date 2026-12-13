<div align="center">

<img src="https://www.emailsig.website/images/email-sig-logo.png" alt="Email Tools Logo" width="72" height="72" />

# Email Tools

**An open-source Next.js workspace for email utilities and real-time address verification — deployed at [`tools.emailsig.website`](https://tools.emailsig.website).**

[![Next.js](https://img.shields.io/badge/Next.js-16.5-black?logo=next.js)](https://nextjs.org/)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare_Workers-vinext-f38020?logo=cloudflare)](https://workers.cloudflare.com/)
[![React](https://img.shields.io/badge/React-19.3-149eca?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06b6d4?logo=tailwindcss)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

</div>

---

## Overview

**Email Tools** provides a vibrant, open-source, self-hostable email toolkit built on Next.js App Router, `shadcn/ui` (`base-nova`), and the **EMAILSIG.WEBSITE** design system (`#10B981`, `#7C3AED`, `#FFDD00`, `Inter` typography). It pairs a collapsible icon-medallion sidebar, interactive bento landing page, shared `ToolHero` headers, and modular server-side verification engines.

---

## Available Tools

### 1. Main (`/`)
Double-bezel hero workspace featuring an interactive tool playground and asymmetrical 12-column bento grid across all 8 tools.

### 2. Email Validator (`/email-validator`)
Instant single-email verification without sending an actual email:

| Check | What It Does |
| --- | --- |
| **Syntax & Typo Check** | Validates RFC length/character/dot rules and suggests fixes for common domain & TLD typos (e.g., `gamil.com` → `gmail.com`, `.con` → `.com`). |
| **Domain & MX Lookup** | Performs real-time `resolveMx` queries (with `A`/`AAAA` fallback) to verify the domain exists and has active Mail Exchange servers. |
| **Disposable Detection** | Cross-references the open-source [`disposable-email-domains`](https://github.com/disposable-email-domains/disposable-email-domains) blocklist, including subdomains. |
| **Role-Based Flagging** | Identifies shared group prefixes (`info@`, `support@`, `sales@`, `admin@`, etc., including `+tag` subaddresses). |
| **SMTP Mailbox Ping** | Executes a non-intrusive TCP port 25 `EHLO` → `MAIL FROM` → `RCPT TO` handshake plus a catch-all probe (no `DATA` sent), distinguishing user-unknown rejections from IP/policy blocks. |
| **Abuse Protection** | Built-in 24-hour LRU/TTL result cache, per-IP sliding-window rate limiting (`10` requests / 60s), and optional Cloudflare Turnstile verification. |

#### Result Categories

| Status | Meaning |
| --- | --- |
| **Valid** | Valid syntax, active MX records, not disposable or role-based, and SMTP `RCPT TO` confirmed without catch-all. |
| **Invalid** | Invalid syntax, nonexistent domain, missing MX records, disposable provider, or SMTP `5xx` mailbox rejection. |
| **Risky** | Deliverable risk detected: Catch-All server, shared role-based account, or probable domain typo. |
| **Unknown** | Syntax and MX checks passed, but SMTP could not confirm (port 25 blocked/timed out, greylisting, or policy block). |

### 3. Spam & Deliverability Checker (`/spam-checker`)
Send a real test email to a generated seed address and receive an actionable **0–10 deliverability scorecard** retained for **7 days** at a shareable URL (`/spam-checker/report/[id]`):

| Feature | What It Does |
| --- | --- |
| **Unique Seed Address Generator** | Generates temporary `check-<id>@tools.emailsig.website` addresses with a one-click copy button and automatic 3-second polling. |
| **Automated Inbox Listener** | Webhook (`POST /api/spam-checker/inbound`) + [Cloudflare Email Routing Worker](workers/email-routing-inbound.ts) catches incoming messages and parses raw RFC 5322 headers, MIME parts, and sending IP. |
| **Authentication Audit** | Queries live DNS and headers for **SPF**, **DKIM** (`<selector>._domainkey`), **DMARC** (`_dmarc`), and **Reverse DNS (PTR)** with forward confirmation. |
| **SpamAssassin Score** | Integrates with a containerized SpamAssassin HTTP bridge ([`docker/spamassassin/`](docker/spamassassin/docker-compose.yml)) via `SPAMASSASSIN_URL` to report numeric scores and triggered rule weights. |
| **Content & Link Hygiene** | Flags spam-trigger phrases, ALL-CAPS subject lines, missing `text/plain` MIME fallbacks, and broken URLs. |
| **Blacklist (DNSBL) Check** | Queries the originating IPv4 against major public DNSBLs (`zen.spamhaus.org`, `b.barracudacentral.org`, `bl.spamcop.net`, `cbl.abuseat.org`, `dnsbl.sorbs.net`). |
| **Shareable Report URL** | Persists scorecards for 7 days (in-memory or optional `SPAM_REPORTS_KV` Cloudflare KV binding) at `/spam-checker/report/[id]`. |

### 4. Business Email Name Generator (`/email-generator`)
Generate clean, professional team email conventions and check live domain availability:

| Feature | What It Does |
| --- | --- |
| **Smart Input Form** | Accepts first name, last name, company/brand or domain, and department/role focus (`Founder`, `Support`, `Sales`, `Billing`). |
| **Pattern Categorization** | Groups suggestions into **Personal Executive** (`alex@`, `alex.rivera@`), **Departmental / Alias** (`hello@`, `team@`, `support@`), and **Short / Creative** (`a.rivera@`, `ar@`). |
| **Live Domain Check** | Queries DNS (`NS`/`MX`/`A`/`AAAA`) and RDAP (`rdap.org`) with 15-minute caching and IP rate limiting to report if the brand domain is registered or available to buy. |
| **One-Click Copy & Policy Export** | Copies individual email addresses or exports the full team naming convention policy in **Markdown** (`.md`) and **CSV** (`.csv`). |

### 5. Temporary / Disposable Email (`/temp-mail`)
Zero-signup 30-minute burner inbox that auto-purges messages for privacy:

| Feature | What It Does |
| --- | --- |
| **Instant Address Allocation** | Generates a random alias (e.g., `swift.fox82@tools.emailsig.website`) on load with **Copy**, **New Address**, and **Refresh** buttons. |
| **Real-Time Inbox Feed** | Polls every 5 seconds for incoming messages (via `POST /api/temp-mail/inbound` + [Cloudflare Email Routing Worker](workers/email-routing-inbound.ts)), displaying sender, subject, and timestamp. |
| **Sandboxed Message Viewer** | Strips scripts, event handlers, `javascript:` URIs, tracking pixels, external images, and dangerous attachments (`.exe`, `.svg`, etc.); renders safe HTML in `<iframe sandbox="">` alongside a Plain Text toggle. |
| **Auto-Destruct Timer** | Live `30:00` countdown timer backed by 1,800s TTL purge (in-memory, optional `TEMP_MAIL_KV`, or optional Upstash Redis REST). |
| **OTP Code Extractor** | Automatically detects 4–8 digit verification codes and pins them at the top of the message viewer for 1-click copy. |

### 6. Email Permutator (`/email-permutator`)
Generate standard corporate B2B email patterns for lead generation and verification:

| Feature | What It Does |
| --- | --- |
| **Multi-Field & Multi-Domain Input** | Accepts first name, optional middle initial, last name, and up to **3 company domains** simultaneously. |
| **30+ Pattern Combinations** | Outputs 34 base patterns (`first@`, `first.last@`, `flast@`, `firstl@`, `last.first@`, `first_last@`, etc.) plus middle-initial variants (47 patterns total when middle initial is supplied). |
| **1-Click "Verify These"** | Passes generated addresses directly into [Email Validator (`/email-validator`)](/email-validator) for single-pass batch verification (`POST /api/email-validator/batch`). |
| **Bulk Export** | Copies all addresses newline-separated or downloads a single-column `.csv` file. |

### 7. Mailto Link Generator (`/mailto-generator`)
Eliminate manual URL-encoding errors when creating pre-filled HTML email links:

| Feature | What It Does |
| --- | --- |
| **Full Parameter Form** | Supports To (single or comma-separated), CC, BCC, Subject, multi-line Body, and Link/Button label. |
| **RFC 6068 Percent-Encoding** | Encodes spaces as `%20`, line breaks as `%0D%0A`, and `&`, `?`, `+` safely. |
| **Dual Output + Live Test** | Outputs both the raw `mailto:` URI and escaped `<a href="mailto:...">` HTML snippet, plus a **Test Link** button for local mail clients. |
| **Inline CSS Button Builder** | Customizes background color, text color, padding, border radius, and font weight with a live preview and email-safe inline-CSS snippet. |

### 8. Email Extractor (`/email-extractor`)
Cleanly harvest, deduplicate, and filter email addresses from messy text dumps 100% in the browser:

| Feature | What It Does |
| --- | --- |
| **Paste & File Drop Zone** | Supports raw text, HTML source, CSVs, and drag-and-drop `.txt`/`.log`/`.csv` files read locally via `FileReader` (never uploaded). |
| **Extraction & Domain Controls** | Toggle deduplication, alphabetical sorting, lowercasing, role-account exclusion, and include/exclude domain filters. |
| **Export Options** | Copy comma-separated, semicolon-separated (for Outlook), newline-separated, or download as CSV. |
| **Summary & Top Domains** | Side-by-side breakdown showing raw matches, duplicates removed, role exclusions, and top extracted domains. |

### 9. Email Header Analyzer (`/email-header-analyzer`)
Diagnose routing delays and authentication failures visually from raw Gmail ("Show Original") or Outlook ("Message Details") headers:

| Feature | What It Does |
| --- | --- |
| **Raw Header Paste + Guide** | Accepts unfolded or raw headers/messages completely in-browser with collapsible copy instructions for Gmail and Outlook. |
| **Hop-by-Hop Routing Timeline** | Parses `Received:` headers in chronological order, computes exact per-hop transit latency in seconds, and flags delivery bottlenecks. |
| **Authentication Summary** | Surfaces `Authentication-Results` (`SPF`, `DKIM`, `DMARC`, `ARC`) Pass/Fail/Missing badges with domain and selector metadata. |
| **Key Metadata & Anomaly Checks** | Inspects `Message-ID`, `Return-Path`, `Reply-To` spoofing/BEC mismatch warnings, `X-Mailer` / `User-Agent`, and originating IP. |
| **GeoIP & ASN Enrichment** | Optional server-side batch lookup (`POST /api/email-header-analyzer/geoip`) resolving public hop IPs to country, city, ASN, and ISP. |

---

## Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/ajbatac/email-tools.git
cd email-tools
npm install
```

### 2. Configure Environment (Optional)

Copy `.env.example` to `.env.local` to enable Cloudflare Turnstile CAPTCHA protection or customize the SMTP `EHLO` probe identity:

```bash
cp .env.example .env.local
```

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Optional | Canonical base URL used for metadata, `sitemap.xml`, and `robots.txt` (defaults to `https://tools.emailsig.website`). |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Optional | Cloudflare Turnstile widget site key. |
| `TURNSTILE_SECRET` | Optional | Cloudflare Turnstile secret key used by server-side `siteverify`. |
| `TURNSTILE_HOSTNAMES` | With secret | Comma-separated allowed hostnames (e.g., `localhost,127.0.0.1` for local dev; `tools.emailsig.website` in production). |
| `SMTP_PROBE_URL` | Optional | External HTTP relay endpoint (`POST { email, domain, mxRecords }`) for SMTP `RCPT TO` probing when deployed on Cloudflare Workers (which block outbound TCP port 25). |
| `SMTP_PROBE_SECRET` | Optional | Bearer token sent in `Authorization: Bearer <secret>` to `SMTP_PROBE_URL`. |
| `SMTP_HELO_DOMAIN` | Optional | Custom domain sent in direct SMTP `EHLO` on Node hosts (defaults to `localhost`). |
| `SMTP_PROBE_FROM` | Optional | Custom envelope sender for `MAIL FROM` on Node hosts (defaults to `verify@<SMTP_HELO_DOMAIN>`). |
| `SPAM_CHECKER_SEED_DOMAIN` | Optional | Domain used when generating `check-*` seed addresses (defaults to `CANONICAL_HOSTNAME`). |
| `SPAM_CHECKER_WEBHOOK_SECRET` | Optional | Bearer / `x-webhook-secret` required on `POST /api/spam-checker/inbound`. |
| `SPAMASSASSIN_URL` | Optional | URL of the containerized SpamAssassin HTTP bridge (`docker/spamassassin/`). |
| `SPAMASSASSIN_SECRET` | Optional | Bearer token sent to `SPAMASSASSIN_URL`. |
| `TEMP_MAIL_DOMAIN` | Optional | Domain used for generated burner aliases (defaults to `CANONICAL_HOSTNAME`). |
| `TEMP_MAIL_WEBHOOK_SECRET` | Optional | Bearer / `x-webhook-secret` required on `POST /api/temp-mail/inbound` (falls back to `SPAM_CHECKER_WEBHOOK_SECRET`). |
| `UPSTASH_REDIS_REST_URL` | Optional | Upstash Redis REST endpoint for shared 30-minute auto-destruct inbox storage. |
| `UPSTASH_REDIS_REST_TOKEN` | Optional | Upstash Redis REST bearer token. |

> **Note on Cloudflare Workers & Port 25:** Cloudflare Workers block outbound TCP port 25 to prevent spam. Syntax, typo detection, DNS/MX lookups (`node:dns` via DoH), disposable detection, role flagging, caching, rate limiting, and Turnstile all run natively on Workers. If `SMTP_PROBE_URL` is not configured, SMTP probing gracefully falls back to `Unknown` with a plain-English explanation.

### 3. Run Locally

```bash
npm run dev          # Next.js dev server (http://localhost:3000)
# or test the Cloudflare Workers runtime locally:
npm run dev:vinext   # Vite + vinext dev server (http://localhost:3001)
```

---

## Deploying to Cloudflare Workers

This project is configured with [`vinext`](https://github.com/cloudflare/vinext) and `@cloudflare/vite-plugin` (`cloudflare.config.ts` and `vite.config.ts`):

```bash
npx cf auth login          # Authenticate with Cloudflare (or set CLOUDFLARE_API_TOKEN)
npm run build:vinext       # Build the Worker bundle
npm run start:vinext       # Preview the built Worker locally in workerd
npm run deploy:vinext      # Deploy to Cloudflare Workers
```

Configure `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET`, `TURNSTILE_HOSTNAMES=tools.emailsig.website`, and optional `SMTP_PROBE_URL` / `SMTP_PROBE_SECRET` as Worker variables/secrets, and attach the custom domain `tools.emailsig.website` in the Cloudflare dashboard.

---

## API Reference

### `GET /api/email-validator`
Returns Turnstile configuration status (`{ turnstile: { configured, siteKey } }`).

### `POST /api/email-validator`
Verifies a single email address with IP rate limiting, optional Turnstile verification, and 24-hour caching.

```json
{
  "email": "user@example.com",
  "turnstileToken": "optional-when-turnstile-configured"
}
```

### `POST /api/email-validator/batch`
Verifies a queued batch of email permutations (up to 150) using IP rate limiting, optional Turnstile verification, and 24-hour caching (`{ emails, turnstileToken? }`).

### `POST /api/spam-checker/seed`
Generates a unique `check-<id>` seed address and initializes a 7-day pending report.

### `POST /api/spam-checker/inbound`
Automated inbox webhook accepting raw `message/rfc822` or `{ to, rawEmail, sourceIp }` JSON (protected by `SPAM_CHECKER_WEBHOOK_SECRET`), running auth, DNSBL, content/link, and SpamAssassin audits.

### `GET /api/spam-checker/reports/[id]`
Returns the pending or completed 0–10 deliverability scorecard JSON (retained 7 days).

### `POST /api/email-generator/domain`
Checks domain availability via DNS (`NS`/`MX`/`A`/`AAAA`) and RDAP (`rdap.org`) with IP rate limiting and 15-minute caching (`{ domain }`).

### `POST /api/temp-mail/inbox` & `GET / DELETE /api/temp-mail/inbox/[id]`
Allocates, polls, or manually purges a 30-minute temporary inbox (`POST` on `[id]` also supports local sample delivery).

### `POST /api/temp-mail/inbound`
Inbound webhook accepting raw `message/rfc822` or `{ to, rawEmail }` JSON for active burner aliases, stripping trackers/scripts and extracting OTP codes.

### `POST /api/email-header-analyzer/geoip`
Rate-limited batch GeoIP + ASN lookup for public hop IPv4/IPv6 addresses with 24-hour caching (`{ ips: string[] }`).

---

## Project Structure

```text
cloudflare.config.ts                       # Cloudflare Workers binding & asset routing config
vite.config.ts                             # Vite + vinext + @cloudflare/vite-plugin config
docker/spamassassin/                       # Containerized SpamAssassin daemon + HTTP bridge
workers/email-routing-inbound.ts           # Cloudflare Email Routing Worker forwarding to /inbound
src/
├── app/
│   ├── api/email-generator/domain/route.ts # Rate-limited DNS/RDAP domain availability API
│   ├── api/email-header-analyzer/geoip/    # Rate-limited batch GeoIP + ASN enrichment API
│   ├── api/email-validator/route.ts        # Rate-limited verification API + Turnstile siteverify
│   ├── api/email-validator/batch/route.ts  # Batch verification endpoint for permutator handoff
│   ├── api/spam-checker/                   # seed, inbound webhook, and reports/[id] API routes
│   ├── api/temp-mail/                      # inbox allocation/polling/purge and inbound webhook routes
│   ├── email-extractor/page.tsx            # Client-side Email Extractor route
│   ├── email-header-analyzer/page.tsx      # Email Header Analyzer route
│   ├── email-generator/page.tsx            # Business Email Name Generator route
│   ├── email-permutator/page.tsx           # Email Permutator / Address Guesser route
│   ├── email-validator/page.tsx            # Email Validator route
│   ├── mailto-generator/page.tsx           # Mailto Link Generator route
│   ├── spam-checker/page.tsx               # Spam & Deliverability Checker route
│   ├── spam-checker/report/[id]/page.tsx   # 7-day shareable deliverability report route
│   ├── temp-mail/page.tsx                  # Temporary Disposable Email route
│   ├── layout.tsx                          # Root layout with AppShell & canonical metadata
│   ├── page.tsx                            # Main landing page
│   ├── robots.ts                           # Dynamic robots.txt for canonical domain
│   └── sitemap.ts                          # XML sitemap for canonical URLs
├── components/
│   ├── ui/                                 # shadcn/ui primitives (base-nova)
│   ├── app-shell.tsx                       # SidebarProvider + header/content/footer layout
│   ├── app-sidebar.tsx                     # Collapsible left navigation menu
│   ├── site-header.tsx                     # Sticky global header with breadcrumbs & emailsig CTA
│   ├── site-footer.tsx                     # Global footer
│   ├── tool-hero.tsx                       # Shared colorful icon medallion + display header hero
│   ├── email-extractor-tool.tsx            # Email Extractor drop zone, filters & summary
│   ├── email-header-analyzer-tool.tsx      # Header parser UI, hop timeline, auth summary & GeoIP
│   ├── email-generator-tool.tsx            # Name Generator UI, domain check & policy export
│   ├── email-permutator-tool.tsx           # Email Permutator UI, multi-domain & Verify These handoff
│   ├── email-validator-tool.tsx            # Email Validator UI, batch queue & Turnstile widget
│   ├── mailto-generator-tool.tsx           # Mailto URI, HTML tag & inline-CSS button builder
│   ├── spam-checker-tool.tsx               # Seed address generator + live polling tool
│   ├── spam-report-view.tsx                # 0–10 scorecard, audit breakdowns, raw headers
│   └── temp-mail-tool.tsx                  # Burner inbox, 30m timer, OTP & sandboxed viewer
├── config/
│   └── navigation.ts                       # Single source of truth for sidebar & breadcrumbs
└── lib/
    ├── site-config.ts                      # Canonical URL & logo URL configuration
    ├── email-extractor/                    # Client-side regex extractor, role/domain filters & CSV
    ├── email-header-analyzer/              # Chronological Received parser, SPF/DKIM/DMARC/ARC & GeoIP
    ├── email-generator/                    # Name patterns, Markdown/CSV policy export, RDAP/DNS check
    ├── email-permutator/                   # B2B pattern generator (30+ formats, 3 domains) & CSV export
    ├── email-validator/                    # Syntax, DNS/MX, disposable, role, SMTP, cache, rate limit
    ├── mailto/                             # RFC 6068 percent-encoder, HTML tag & inline-CSS builder
    ├── spam-checker/                       # RFC 5322 parser, SPF/DKIM/DMARC/PTR, DNSBL, hygiene, SA, 7d store
    └── temp-mail/                          # Alias generator, OTP extractor, HTML sanitizer, 30m TTL store
```

---

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Create Next.js production build |
| `npm run start` | Run Next.js production server |
| `npm run dev:vinext` | Start `vinext` (Vite + Workers) development server |
| `npm run build:vinext` | Build Cloudflare Worker bundle via `vite build` |
| `npm run start:vinext` | Preview built Cloudflare Worker locally |
| `npm run deploy:vinext` | Deploy Worker to Cloudflare via `vinext-cloudflare deploy` |
| `npm test` | Run unit tests (`node --test`) |
| `npm run typecheck` | Run TypeScript compiler checks (`tsc --noEmit`) |
| `npm run lint` | Run ESLint |

---

## Contributing

Contributions, bug reports, and new email utility ideas are welcome:

1. Read [DESIGN.md](DESIGN.md) for UI/layout conventions and [AGENTS.md](AGENTS.md) for Next.js 16 + Cache Components rules.
2. Add new tool routes under `src/app/<tool-slug>/page.tsx` and register them in `src/config/navigation.ts`.
3. Verify your changes pass `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, and `npm run build:vinext` before opening a pull request.

---

## License

Released under the [MIT License](LICENSE).
