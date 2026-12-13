<div align="center">

# Email Tools

**An open-source Next.js workspace for email utilities and real-time address verification.**

[![Next.js](https://img.shields.io/badge/Next.js-16.5-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3-149eca?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06b6d4?logo=tailwindcss)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

</div>

---

## Overview

**Email Tools** provides a clean, self-hostable developer workspace built on the Next.js App Router and `shadcn/ui` (`base-nova`). It includes a collapsible sidebar shell, shared header/footer chrome, and modular server-side verification engines designed to protect your server IP reputation.

---

## Available Tools

### 1. Main (`/`)
Workspace overview and quick-launch hub for installed tools.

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
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Optional | Cloudflare Turnstile widget site key. |
| `TURNSTILE_SECRET` | Optional | Cloudflare Turnstile secret key used by server-side `siteverify`. |
| `TURNSTILE_HOSTNAMES` | With secret | Comma-separated allowed hostnames (e.g., `localhost,127.0.0.1` for local dev; omit localhost in production). |
| `SMTP_HELO_DOMAIN` | Optional | Custom domain sent in SMTP `EHLO` (defaults to `localhost`). |
| `SMTP_PROBE_FROM` | Optional | Custom envelope sender for `MAIL FROM` (defaults to `verify@<SMTP_HELO_DOMAIN>`). |

> **Note:** When Turnstile variables are omitted locally, the Email Validator displays an unconfigured notice and lets you run verification checks directly in development. Once keys are set, Turnstile verification is enforced fail-closed.

### 3. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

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

---

## Project Structure

```text
src/
├── app/
│   ├── api/email-validator/route.ts   # Rate-limited verification API + Turnstile siteverify
│   ├── email-validator/page.tsx       # Email Validator route
│   ├── layout.tsx                     # Root layout with AppShell
│   └── page.tsx                       # Main landing page
├── components/
│   ├── ui/                            # shadcn/ui primitives (base-nova)
│   ├── app-shell.tsx                  # SidebarProvider + header/content/footer layout
│   ├── app-sidebar.tsx                # Collapsible left navigation menu
│   ├── site-header.tsx                # Sticky global header with breadcrumbs
│   ├── site-footer.tsx                # Global footer
│   └── email-validator-tool.tsx       # Email Validator UI + Turnstile widget
├── config/
│   └── navigation.ts                  # Single source of truth for sidebar & breadcrumbs
└── lib/
    └── email-validator/               # Syntax, DNS/MX, disposable, role, SMTP, cache, rate limit
```

---

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Create production build |
| `npm run start` | Run production server |
| `npm test` | Run Email Validator unit tests (`node --test`) |
| `npm run typecheck` | Run TypeScript compiler checks (`tsc --noEmit`) |
| `npm run lint` | Run ESLint |

---

## Contributing

Contributions, bug reports, and new email utility ideas are welcome:

1. Read [DESIGN.md](DESIGN.md) for UI/layout conventions and [AGENTS.md](AGENTS.md) for Next.js 16 + Cache Components rules.
2. Add new tool routes under `src/app/<tool-slug>/page.tsx` and register them in `src/config/navigation.ts`.
3. Verify your changes pass `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build` before opening a pull request.

---

## License

Released under the [MIT License](LICENSE).
