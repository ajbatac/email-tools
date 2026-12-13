<div align="center">

<img src="https://www.emailsig.website/images/email-sig-logo.png" alt="Email Tools Logo" width="84" height="84" />

# Email Tools

**An open-source, self-hostable suite of 8 email diagnostics and productivity utilities built with Next.js 16, `shadcn/ui`, and Cloudflare Workers (`vinext`), live at [`tools.emailsig.website`](https://tools.emailsig.website).**

[![Live Site](https://img.shields.io/badge/Live-tools.emailsig.website-10b981)](https://tools.emailsig.website)
[![Next.js](https://img.shields.io/badge/Next.js-16.5-black?logo=next.js)](https://nextjs.org/)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare_Workers-vinext-f38020?logo=cloudflare)](https://workers.cloudflare.com/)
[![React](https://img.shields.io/badge/React-19.3-149eca?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06b6d4?logo=tailwindcss)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

[Live App](https://tools.emailsig.website) · [In-App Docs](https://tools.emailsig.website/docs) · [FAQ](https://tools.emailsig.website/faq) · [Report Issue](https://github.com/ajbatac/email-tools/issues)

</div>

---

## Table of Contents

- [Overview & Privacy Architecture](#overview--privacy-architecture)
- [Available Tools](#available-tools)
- [Quick Start (Local Development)](#quick-start-local-development)
- [Environment Variables & Bindings](#environment-variables--bindings)
- [Cloudflare Workers Deployment](#cloudflare-workers-deployment)
- [Optional Companion Services](#optional-companion-services)
- [REST API Reference](#rest-api-reference)
- [Project Structure](#project-structure)
- [Scripts & Verification](#scripts--verification)
- [Legal, Docs & Contributing](#legal-docs--contributing)

---

## Overview & Privacy Architecture

**Email Tools** is designed for developers, founders, marketers, and IT administrators who need transparent email diagnostics without creating an account or uploading private lists to opaque SaaS databases:

- **Browser-Only Tools Where Possible**: **Email Extractor**, **Mailto Link Generator**, **Email Permutator**, and the core **Email Header Analyzer** parser run 100% locally in your browser.
- **Short-TTL Ephemeral Storage**: Server-assisted checks retain data only for minimal operational windows (24 hours for verification caches, 30 minutes for disposable burner inboxes, 7 days for shareable Spam Checker reports).
- **Zero Ad Tracking**: Functional local state only (`sidebar_state` cookie and `sessionStorage` tab handoff). See [`/privacy`](/privacy) and [`/cookies`](/cookies) for plain-English summaries.
- **Built for Both Node.js and Edge**: Runs cleanly on standard Next.js 16 Node servers as well as Cloudflare Workers (`vinext` + `@cloudflare/vite-plugin` + Workers KV).

---

## Available Tools

### Main Hub (`/`)
Double-bezel workspace featuring an interactive 6-tool quick launcher and asymmetrical 12-column bento grid across all 8 tools.

### 1. Email Validator (`/email-validator`)
Instant single and batch verification (up to 150 addresses from the Email Permutator):

| Check | What It Does |
| --- | --- |
| **Syntax & Typo Check** | Validates RFC length/character/dot rules and flags common domain & TLD typos (`gamil.com` -> `gmail.com`, `.con` -> `.com`). |
| **Domain & MX Lookup** | Performs live `resolveMx` queries (with `A`/`AAAA` fallback) via Node DNS or Cloudflare Workers DoH. |
| **Disposable Detection** | Cross-references [`disposable-email-domains`](https://github.com/disposable-email-domains/disposable-email-domains), including subdomains. |
| **Role-Based Flagging** | Flags shared group prefixes (`info@`, `support@`, `sales@`, `admin@`, including `+tag` subaddresses). |
| **SMTP Mailbox Ping** | Non-intrusive `EHLO` -> `MAIL FROM` -> `RCPT TO` + catch-all probe on Node hosts, or delegates via `SMTP_PROBE_URL`. Gracefully returns `Unknown` when TCP port 25 is blocked. |
| **Abuse Protection** | 24-hour cache, per-IP sliding-window rate limiter, and optional Cloudflare Turnstile CAPTCHA. |

**Status Categories**: **Valid** (all checks pass), **Invalid** (syntax/domain/MX/disposable failure or `5xx` reject), **Risky** (catch-all, role prefix, or typo suggestion), **Unknown** (MX active, SMTP unconfirmed).

### 2. Spam & Deliverability Checker (`/spam-checker`)
Send a real test email to a generated seed address (`check-<id>@tools.emailsig.website`) and receive a **0–10 deliverability scorecard** retained for **7 days** at `/spam-checker/report/[id]`:

- **Authentication Audit**: Live DNS + header evaluation for **SPF**, **DKIM** (`<selector>._domainkey`), **DMARC** (`_dmarc`), and forward-confirmed **Reverse DNS (PTR)**.
- **SpamAssassin Integration**: Optional containerized `spamd` HTTP bridge (`docker/spamassassin/`) displaying numeric scores and triggered rule weights.
- **Content & Link Hygiene**: Flags spam-trigger phrases, ALL-CAPS subjects, missing `text/plain` MIME fallbacks, and broken URLs.
- **Blacklist (DNSBL) Check**: Queries originating IPv4 against `zen.spamhaus.org`, `b.barracudacentral.org`, `bl.spamcop.net`, `cbl.abuseat.org`, and `dnsbl.sorbs.net`.
- **Local `.eml` Testing**: Supports pasting raw RFC 5322 email source directly onto any pending report card.

### 3. Business Email Name Generator (`/email-generator`)
Create clean team naming policies tailored by role (`Founder`, `Support`, `Sales`, `Billing`):

- Groups formats into **Personal Executive** (`alex@`, `alex.rivera@`), **Departmental / Alias** (`hello@`, `support@`), and **Short / Creative** (`a.rivera@`, `ar@`).
- Runs live DNS (`NS`/`MX`/`A`/`AAAA`) + RDAP (`rdap.org`) checks (15-minute cache, IP rate-limited) to show if the brand domain is registered or appears available.
- Exports full team naming convention policies as **Markdown** (`.md`) and **RFC-4180 CSV** (`.csv`).

### 4. Temporary / Disposable Email (`/temp-mail`)
Zero-signup 30-minute burner inbox (`adjective.nounNN@tools.emailsig.website`) that auto-destructs:

- Live `30:00` countdown backed by 1,800s TTL storage (`TEMP_MAIL_KV`, Upstash Redis REST, or in-memory store).
- 5-second polling feed with 1-click **OTP / Verification Code Extractor** (4–8 digits, filtering copyright years).
- HTML sanitizer strips `<script>`, event handlers, `javascript:` URLs, remote images, and 1x1 tracking pixels; blocks dangerous attachments (`.exe`, `.svg`, `.js`, etc.); renders inside `<iframe sandbox="">` with a Plain Text toggle.

### 5. Email Permutator (`/email-permutator`)
Corporate B2B email pattern guesser:

- Builds **34 base formats** (`first@`, `first.last@`, `flast@`, `firstl@`, `last.first@`, etc.) or **47 formats** with a middle initial across up to **3 company domains** simultaneously.
- Filterable by pattern group and domain, with newline copy, single-column CSV download, and **1-Click "Verify These"** handoff into Email Validator (`/email-validator?batch=permutator`).

### 6. Mailto Link Generator (`/mailto-generator`)
Create bug-free RFC 6068 `mailto:` links and email buttons completely in-browser:

- Supports multiple To/CC/BCC recipients, Subject, multi-line Body (`%20` spaces and `%0D%0A` CRLF newlines, safely encoding `&`, `?`, `+`), and client length warning (`> 2000` chars).
- Live **Test Link** button plus both raw `mailto:` URI, HTML `<a>` snippet, and customizable inline-CSS button builder.

### 7. Email Extractor (`/email-extractor`)
100% browser-side address harvester (`FileReader` API, zero uploads):

- Accepts pasted text dumps, HTML, CSVs, or drag-and-dropped `.txt`/`.log`/`.csv` files while ignoring static asset filenames (`.png`, `.css`, `.js`, etc.).
- Toggles for deduplication, A–Z sort, lowercasing, role-account exclusion, and domain include/exclude filtering, paired with a live summary & top-domains chart and comma / semicolon (Outlook) / newline / CSV exports.

### 8. Email Header Analyzer (`/email-header-analyzer`)
Visual RFC 5322 header debugger for Gmail ("Show Original") and Outlook ("Message Details"):

- **Hop-by-Hop Routing Timeline**: Unfolds and orders `Received:` hops chronologically (`#1` origin -> destination), computes exact transit latency in seconds, and flags delivery bottlenecks.
- **Authentication Summary**: Displays `Authentication-Results` (`SPF`, `DKIM`, `DMARC`, `ARC`) Pass/Fail/Missing cards with domain and selector tags.
- **Metadata & Spoofing Warnings**: Surfaces `Message-ID`, `Return-Path`, `X-Mailer` / `User-Agent`, originating IP, and **`Reply-To` mismatch alerts**.
- **GeoIP & ASN Enrichment**: Optional `POST /api/email-header-analyzer/geoip` lookup resolving public hop IPs (skipping private RFC 1918 ranges) with 24-hour caching.

---

## Quick Start (Local Development)

Requires **Node.js 22.18+**.

```bash
git clone https://github.com/ajbatac/email-tools.git
cd email-tools
npm install
cp .env.example .env.local   # Optional: customize canonical URL, Turnstile, or secrets
npm run dev                  # Next.js 16 dev server at http://localhost:3000
```

To test inside the Cloudflare Workers (`workerd`) runtime locally:

```bash
npm run dev:vinext           # Vite + vinext dev server at http://localhost:3001
```

---

## Environment Variables & Bindings

Every environment variable is optional for local development. Copy `.env.example` to `.env.local` to customize any setting:

| Variable | Kind | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public | Canonical URL for metadata, `sitemap.xml`, and `robots.txt` (defaults to `https://tools.emailsig.website`). |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Public | Cloudflare Turnstile widget site key for Email Validator. |
| `TURNSTILE_SECRET` | Secret | Cloudflare Turnstile server-side `siteverify` secret. |
| `TURNSTILE_HOSTNAMES` | Config | Allowed hostnames (e.g., `localhost,tools.emailsig.website`). |
| `SMTP_PROBE_URL` | Config | External HTTP relay endpoint (`POST { email, domain, mxRecords }`) for SMTP probing when TCP port 25 is blocked. |
| `SMTP_PROBE_SECRET` | Secret | Bearer token sent to `SMTP_PROBE_URL`. |
| `SMTP_HELO_DOMAIN` | Config | Custom `EHLO` domain on Node hosts (defaults to `localhost`). |
| `SMTP_PROBE_FROM` | Config | Custom `MAIL FROM` envelope sender on Node hosts. |
| `SPAM_CHECKER_SEED_DOMAIN` | Config | Domain used when generating `check-*` seed addresses (defaults to `CANONICAL_HOSTNAME`). |
| `SPAM_CHECKER_WEBHOOK_SECRET` | Secret | Bearer / `x-webhook-secret` required on `POST /api/spam-checker/inbound`. |
| `SPAMASSASSIN_URL` | Config | URL of the containerized SpamAssassin HTTP bridge (`docker/spamassassin/`). |
| `SPAMASSASSIN_SECRET` | Secret | Bearer token sent to `SPAMASSASSIN_URL`. |
| `TEMP_MAIL_DOMAIN` | Config | Domain used for generated burner aliases (defaults to `CANONICAL_HOSTNAME`). |
| `TEMP_MAIL_WEBHOOK_SECRET` | Secret | Bearer / `x-webhook-secret` on `POST /api/temp-mail/inbound` (falls back to `SPAM_CHECKER_WEBHOOK_SECRET`). |
| `UPSTASH_REDIS_REST_URL` | Secret | Optional Upstash Redis REST endpoint for shared 30-minute Temp Mail storage. |
| `UPSTASH_REDIS_REST_TOKEN` | Secret | Upstash Redis REST bearer token. |

---

## Cloudflare Workers Deployment

This repository deploys with [`vinext`](https://github.com/cloudflare/vinext), [`cf`](https://developers.cloudflare.com/cf/), and `@cloudflare/vite-plugin` configured in `cloudflare.config.ts` and `vite.config.ts`:

- `vite.config.ts` enables `kvDataAdapter()` for Next.js Cache Components / ISR persistence (`VINEXT_KV_CACHE`).
- `cloudflare.config.ts` binds `ASSETS`, `VINEXT_KV_CACHE`, `SPAM_REPORTS_KV`, `TEMP_MAIL_KV`, and custom domain `tools.emailsig.website`.

```bash
npx cf auth login          # Or export CLOUDFLARE_API_TOKEN in CI
npm run build:vinext       # Verify Worker bundle build
npm run deploy:vinext      # Build, auto-provision KV namespaces, deploy & attach custom domain
```

Add optional production secrets on your Worker using:

```bash
npx wrangler secret put TURNSTILE_SECRET --name email-tools
```

> **Cloudflare Workers & Port 25:** Outbound TCP port 25 is blocked on Workers. All syntax, typo, DNS/MX (DoH), disposable, role, rate limiting, and Turnstile checks execute natively at the edge; SMTP degrades safely to `Unknown` unless `SMTP_PROBE_URL` is configured.

---

## Optional Companion Services

### Cloudflare Email Routing Worker (`workers/email-routing-inbound.ts`)
Deploy as a catch-all Email Routing Worker on your domain so live test messages arrive automatically in **Spam Checker** (`check-*`) and **Temporary Email** (`*`):

- Routes `check-*` recipients to `POST https://<your-domain>/api/spam-checker/inbound`
- Routes other active burner recipients to `POST https://<your-domain>/api/temp-mail/inbound`

### Containerized SpamAssassin (`docker/spamassassin/`)
Run Apache SpamAssassin (`spamd`) behind an HTTP bridge for full rule scoring on inbound messages:

```bash
cd docker/spamassassin
SPAMASSASSIN_SECRET=replace-with-strong-secret docker compose up -d
```

---

## REST API Reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/email-validator` | Returns Turnstile configuration (`{ turnstile: { configured, siteKey } }`). |
| `POST` | `/api/email-validator` | Verifies a single address (`{ email, turnstileToken? }`). |
| `POST` | `/api/email-validator/batch` | Verifies up to 150 addresses (`{ emails, turnstileToken? }`). |
| `POST` | `/api/spam-checker/seed` | Allocates a `check-<id>` seed address and 7-day report. |
| `POST` | `/api/spam-checker/inbound` | Webhook ingesting `message/rfc822` or `{ to, rawEmail, sourceIp? }`. |
| `GET` / `POST` | `/api/spam-checker/reports/[id]` | Fetches or runs local `.eml` analysis for a 7-day report. |
| `POST` | `/api/email-generator/domain` | Rate-limited DNS + RDAP domain check (`{ domain }`, 15m cache). |
| `POST` | `/api/temp-mail/inbox` | Allocates a 30-minute burner inbox. |
| `GET` / `POST` / `DELETE` | `/api/temp-mail/inbox/[id]` | Polls messages, injects sample OTP, or purges inbox immediately. |
| `POST` | `/api/temp-mail/inbound` | Webhook ingesting burner mail, sanitizing HTML, and extracting OTPs. |
| `POST` | `/api/email-header-analyzer/geoip` | Batch GeoIP + ASN lookup for public hop IPs (`{ ips }`, 24h cache). |

---

## Project Structure

```text
cloudflare.config.ts                        # Typed Cloudflare Worker, KV bindings & custom domain config
vite.config.ts                              # Vite + vinext + kvDataAdapter + Cloudflare plugin config
docker/spamassassin/                        # Containerized spamd + HTTP bridge
workers/email-routing-inbound.ts            # Cloudflare Email Routing Worker forwarding to inbound APIs
src/
├── app/
│   ├── api/                                # REST API endpoints for validator, spam-checker, generator, temp-mail, geoip
│   ├── docs/page.tsx                       # Exhaustive in-app Documentation route
│   ├── faq/page.tsx                        # Interactive FAQ route
│   ├── terms/page.tsx                      # Static Terms of Service
│   ├── privacy/page.tsx                    # Static Privacy Policy
│   ├── dmca/page.tsx                       # Static DMCA Policy
│   ├── cookies/page.tsx                    # Static Cookie Policy
│   ├── disclaimer/page.tsx                 # Static Disclaimer
│   ├── ugc-disclaimer/page.tsx             # Static UGC Disclaimer
│   ├── email-extractor/page.tsx
│   ├── email-generator/page.tsx
│   ├── email-header-analyzer/page.tsx
│   ├── email-permutator/page.tsx
│   ├── email-validator/page.tsx
│   ├── mailto-generator/page.tsx
│   ├── spam-checker/page.tsx
│   ├── spam-checker/report/[id]/page.tsx
│   ├── temp-mail/page.tsx
│   ├── layout.tsx                          # Inter font, AppShell, META/OG/Twitter tags, viewport & parent icons
│   ├── manifest.ts                         # Dynamic /manifest.webmanifest reusing parent site icons
│   ├── page.tsx                            # Landing bento grid & quick-launch hero
│   ├── robots.ts
│   └── sitemap.ts
├── components/
│   ├── icons/github-icon.tsx               # Reusable GitHub Octocat SVG icon component
│   ├── ui/                                 # shadcn/ui primitives (base-nova)
│   ├── app-shell.tsx                       # Root shell with ambient glow & global BackToTop trigger
│   ├── back-to-top.tsx                     # XSmall circular gradient Back-to-Top button with stacked B&W chevrons
│   ├── app-sidebar.tsx                     # Collapsible sidebar with 56px logo, tools, resources & donation links
│   ├── site-header.tsx                     # Sticky header with dynamic breadcrumbs
│   ├── site-footer.tsx                     # Footer with Resources & LEGAL links
│   ├── tool-hero.tsx                       # Shared gradient icon + display heading hero
│   ├── legal-page-shell.tsx                # Shared static open-source Legal page layout
│   ├── faq-accordion.tsx                   # Searchable & category-filtered FAQ accordion
│   └── *-tool.tsx                          # Interactive tool UI components
├── config/
│   └── navigation.ts                       # Single source of truth for Toolkit, Resources & Legal nav items
├── hooks/
│   └── use-scroll-threshold.ts             # SyncExternalStore scroll observer & pure overflow threshold helper
└── lib/
    ├── site-config.ts                      # Canonical URL, parent favicons/OG image & buildPageMetadata helper
    └── <tool>/                             # Pure TypeScript engines & unit test suites
```

---

## Scripts & Verification

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js 16 development server (`http://localhost:3000`) |
| `npm run build` | Production Next.js build |
| `npm run start` | Serve Next.js production build |
| `npm run dev:vinext` | Start Vite + `vinext` Workers runtime dev server (`http://localhost:3001`) |
| `npm run build:vinext` | Build Cloudflare Worker bundle via `vite build` |
| `npm run start:vinext` | Preview built Cloudflare Worker locally |
| `npm run deploy:vinext` | Build & deploy to Cloudflare Workers via `vinext-cloudflare deploy` |
| `npm test` | Run all 39 unit tests (`node --test`) |
| `npm run typecheck` | Run `next typegen && tsc --noEmit` |
| `npm run lint` | Run ESLint |

---

## Legal, Docs & Contributing

- **Documentation & FAQ**: Available in-app at [`/docs`](/docs) and [`/faq`](/faq), plus [`DESIGN.md`](DESIGN.md) and [`AGENTS.md`](AGENTS.md).
- **Legal Pages**: Static, date-free open-source policies live at [`/terms`](/terms), [`/privacy`](/privacy), [`/dmca`](/dmca), [`/cookies`](/cookies), [`/disclaimer`](/disclaimer), and [`/ugc-disclaimer`](/ugc-disclaimer).
- **Contributing**: Please ensure `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, and `npm run build:vinext` pass cleanly before opening a pull request.
- **License**: Released under the [MIT License](LICENSE).
