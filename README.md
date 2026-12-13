# Email Tools

A Next.js workspace for email utilities, built with the App Router, TypeScript, Tailwind CSS v4, and `shadcn/ui` (`base-nova`).

## Tools

### 1. Main (`/`)
Landing overview and quick-launch hub for workspace tools.

### 2. Email Validator (`/email-validator`)
Instant single-email verification without sending an actual email:
- **Syntax & Typo Check**: RFC-compliant syntax validation with common provider and TLD typo suggestions (e.g., `gamil.com` → `gmail.com`).
- **Domain & MX Lookup**: Real-time DNS `resolveMx` lookup (with `A`/`AAAA` fallback to distinguish nonexistent domains from domains without MX records).
- **Disposable Email Detection**: Cross-references the open-source `disposable-email-domains` blocklist (including subdomain matches).
- **Role-Based Account Flagging**: Flags shared prefixes (`info@`, `support@`, `sales@`, `admin@`, etc., including `+tag` variants).
- **SMTP Mailbox Ping**: Non-intrusive TCP port 25 `EHLO` → `MAIL FROM` → `RCPT TO` handshake plus catch-all probe (no `DATA` sent), with IP/policy block vs. user-unknown distinction.
- **Status Categorization**: Plain-English summary and `Valid`, `Invalid`, `Risky` (Catch-All / Role / Typo), or `Unknown` badges.
- **Abuse Protection**: 24-hour in-memory LRU/TTL result cache, per-IP sliding-window rate limiting (`10` requests / 60s), and Cloudflare Turnstile verification.

## Tech Stack

- **Framework**: Next.js `16.5.1` (App Router, Turbopack, React Compiler, Cache Components)
- **UI**: React `19.3.1`, Tailwind CSS `4.3.3`, `shadcn/ui` (`base-nova` / `@base-ui/react`), `lucide-react`
- **Verification**: Node `node:dns/promises`, `node:net`, `disposable-email-domains`

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. (Optional) Configure Cloudflare Turnstile & SMTP probe identity in `.env.local` using `.env.example`:
   ```bash
   cp .env.example .env.local
   ```
   - `NEXT_PUBLIC_TURNSTILE_SITE_KEY` — Cloudflare Turnstile widget site key
   - `TURNSTILE_SECRET` — Cloudflare Turnstile secret key
   - `TURNSTILE_HOSTNAMES` — Comma-separated allowed hostnames (e.g., `localhost,127.0.0.1` in local dev; omit localhost in production)

   If Turnstile env vars are omitted locally, the Email Validator runs with a visible unconfigured notice so you can test locally before adding keys.

3. Run the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Production build
- `npm run start` — Start production server
- `npm run lint` — Run ESLint
- `npx tsc --noEmit` — Type-check TypeScript
- `node --test src/lib/email-validator/__tests__/validator.test.ts` — Run Email Validator unit tests
