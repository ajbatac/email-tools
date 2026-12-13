<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project Architecture & Conventions

- **Package & Runtime**: Next.js `16.5.1` (`cacheComponents: true`, `partialPrefetching: true`, `reactCompiler: true`) with React `19.3.1`, TypeScript, Tailwind CSS v4 (`@tailwindcss/turbopack`), and Cloudflare Workers deployment via `vinext` (`vite.config.ts` with `kvDataAdapter()`, `cloudflare.config.ts` binding `ASSETS`, `VINEXT_KV_CACHE`, `SPAM_REPORTS_KV`, `TEMP_MAIL_KV`, and domain `tools.emailsig.website`).
- **Canonical URL, META/OG & Branding**: Defined in `src/lib/site-config.ts` (`CANONICAL_URL` defaults to `https://tools.emailsig.website`; `PARENT_SITE_URL`, `BRAND_LOGO_URL` / `OG_IMAGE_URL`, and parent favicons `FAVICON_URL`, `FAVICON_16_URL`, `FAVICON_32_URL`, `APPLE_ICON_URL`, `ANDROID_192_URL`, `ANDROID_512_URL` reuse `https://www.emailsig.website` assets; `buildPageMetadata()` emits page-specific `openGraph`, `twitter`, and `canonical` metadata), wired into `next.config.ts` (`images.remotePatterns`), `src/app/layout.tsx` (with `viewport` light/dark `themeColor` and `manifest: "/manifest.webmanifest"`), `src/app/manifest.ts`, `src/components/site-header.tsx`, `src/components/app-sidebar.tsx`, all tool routes (`email-validator`, `spam-checker`, `email-generator`, `temp-mail`, `email-permutator`, `mailto-generator`, `email-extractor`, `email-header-analyzer`), resource routes (`docs`, `faq`), legal routes (`terms`, `privacy`, `dmca`, `cookies`, `disclaimer`, `ugc-disclaimer`), `src/app/sitemap.ts`, and `src/app/robots.ts`.
- **Cache Components Rules**:
  - Any Client Component calling `usePathname()`, `useSearchParams()`, `useParams()`, or `useSelectedLayoutSegment(s)` must be wrapped in `<Suspense>` with a deterministic fallback (see `src/components/app-sidebar.tsx` and `src/components/site-header.tsx`).
  - Do not call `Date.now()` or `new Date()` directly in prerendered Server Components.
- **UI Primitives (`shadcn/ui` `base-nova`)**:
  - Components live in `src/components/ui/` and use `@base-ui/react` primitives. Prefer Base UI's `render` prop (e.g., `render={<Link href="..." />}`) instead of Radix `asChild`.
  - Class merging uses `import { cn } from "cn"`.
  - React 19 ESLint (`react-hooks/set-state-in-effect`) disallows synchronous `setState` inside `useEffect`, use `useSyncExternalStore` for browser subscriptions (see `src/hooks/use-mobile.ts`).
- **App Shell & Navigation**:
  - Root shell lives in `src/components/app-shell.tsx` (`TooltipProvider` → `SidebarProvider` → `AppSidebar` + `SidebarInset` with `SiteHeader` using `GitHubIcon` from `src/components/icons/github-icon.tsx`, content area, `SiteFooter`, and floating `BackToTop` from `src/components/back-to-top.tsx` backed by `ScrollAdapter`/`useScrollThreshold` in `src/hooks/use-scroll-threshold.ts`).
  - Individual tool headers use the shared `ToolHero` component (`src/components/tool-hero.tsx`) styled with `Inter` and the `EMAILSIG.WEBSITE` palette (`#10B981`, `#7C3AED`, `#FFDD00`, `#111827`).
  - Register new tools in `src/config/navigation.ts` (`NAV_ITEMS`, alongside `RESOURCE_ITEMS` for `/docs` + `/faq` and `LEGAL_ITEMS` for static legal pages) with `tagline`, `gradientClass`, `softBgClass`, and `badgeText` so the sidebar menu, landing bento grid, footer, and header breadcrumbs stay synchronized.
  - Documentation (`src/app/docs/page.tsx`), FAQ (`src/app/faq/page.tsx` + `src/components/faq-accordion.tsx`), and the 6 static legal pages (`src/components/legal-page-shell.tsx` under `/terms`, `/privacy`, `/dmca`, `/cookies`, `/disclaimer`, `/ugc-disclaimer`) must remain purely static with zero dynamic date calls (`Date.now()` / `new Date()`).
- **Email Validator Engine (`src/lib/email-validator/`)**:
  - Server-only modules: `syntax.ts`, `dns.ts`, `disposable-and-role.ts`, `smtp.ts`, `verify.ts`, `cache.ts`, `rate-limit.ts`, `turnstile.ts`.
  - Cloudflare Workers block outbound TCP port 25; `smtp.ts` supports delegating via `SMTP_PROBE_URL` (+ optional `SMTP_PROBE_SECRET`) and otherwise degrades gracefully to `unknown`.
  - API endpoint: `src/app/api/email-validator/route.ts` (`GET` returns Turnstile config status; `POST` applies IP rate limit, Turnstile verification, 24h cache lookup, and email verification) plus `src/app/api/email-validator/batch/route.ts` (`POST` batch verification for up to 150 addresses).
  - Never hardcode secrets or Turnstile keys; use `.env.local` (`.env*` is gitignored except `.env.example`).
- **Spam & Deliverability Checker Engine (`src/lib/spam-checker/`)**:
  - Server-only modules: `types.ts`, `parser.ts`, `auth-audit.ts`, `blacklist.ts`, `content-hygiene.ts`, `spamassassin.ts`, `scorecard.ts`, `store.ts`.
  - API routes: `/api/spam-checker/seed`, `/api/spam-checker/inbound` (authenticated via optional `SPAM_CHECKER_WEBHOOK_SECRET`), and `/api/spam-checker/reports/[id]`.
  - Report persistence (`store.ts`) retains reports for 7 days via in-memory TTL store or optional `SPAM_REPORTS_KV` Cloudflare KV binding (imported dynamically so both `next build` and `vite build` succeed).
  - Companion deployment files: `workers/email-routing-inbound.ts` (Cloudflare Email Routing Worker) and `docker/spamassassin/` (containerized `spamd` HTTP bridge for `SPAMASSASSIN_URL`).
  - Dynamic route `src/app/spam-checker/report/[id]/page.tsx` wraps `await params` inside `<Suspense>` to satisfy `cacheComponents: true`.
- **Business Email Name Generator (`src/lib/email-generator/`)**:
  - Modules: `types.ts`, `generator.ts` (pattern categorization into `personal_executive`, `departmental_alias`, `short_creative` + Markdown/CSV policy export), `domain-check.ts` (DNS + `rdap.org` availability check with 15-min cache).
  - API route: `src/app/api/email-generator/domain/route.ts` (`POST` rate-limited domain availability lookup).
- **Temporary Disposable Email Engine (`src/lib/temp-mail/`)**:
  - Modules: `types.ts`, `alias.ts`, `otp.ts` (4–8 digit verification code extractor), `sanitizer.ts` (strips scripts, tracking pixels, remote images, event handlers, and blocks unsafe attachments), `ingest.ts`, `store.ts` (30-minute auto-destruct TTL store supporting in-memory, optional `TEMP_MAIL_KV`, and optional Upstash Redis REST).
  - API routes: `/api/temp-mail/inbox`, `/api/temp-mail/inbox/[id]` (`GET`/`POST`/`DELETE`), and `/api/temp-mail/inbound` (routed from `workers/email-routing-inbound.ts`).
- **Email Permutator (`src/lib/email-permutator/`)**:
  - Modules: `types.ts`, `permutator.ts` (34+ base corporate patterns and 47+ with middle initial, up to 3 domains, newline & single-column CSV export).
  - Handoff to Email Validator: `src/components/email-permutator-tool.tsx` passes generated addresses via `sessionStorage` (`EMAIL_VALIDATOR_BATCH_KEY`) to `/email-validator?batch=permutator` (wrapped in `<Suspense>` in `src/app/email-validator/page.tsx`).
- **Mailto Link Generator (`src/lib/mailto/`)**:
  - Modules: `types.ts`, `builder.ts` (`encodeMailtoParam` using `%20` and `%0D%0A`, `buildMailtoUri`, HTML-escaped `buildMailtoAnchorHtml`, and email-safe `buildMailtoStyledButtonHtml`).
- **Email Extractor (`src/lib/email-extractor/`)**:
  - Client-only modules: `types.ts`, `extractor.ts` (browser-safe extraction from messy text/HTML/CSV, static asset filtering, deduplication, sorting, role exclusion, domain include/exclude filtering, top-domain stats, comma/semicolon/newline/CSV export).
- **Email Header Analyzer (`src/lib/email-header-analyzer/`)**:
  - Modules: `types.ts`, `parser.ts` (unfolded RFC 5322 parsing, chronological `Received:` hop ordering, transit latency & bottleneck calculation, `Authentication-Results` parsing for SPF/DKIM/DMARC/ARC, `Reply-To` mismatch detection, originating IP extraction), and `geoip.ts` (24h cached batch GeoIP + ASN lookup via `ipwho.is`).
  - API route: `src/app/api/email-header-analyzer/geoip/route.ts` (`POST` IP rate-limited batch GeoIP lookup).
- **Verification Commands**:
  - `npm test` (`node --test src/lib/email-validator/__tests__/validator.test.ts src/lib/spam-checker/__tests__/spam-checker.test.ts src/lib/email-generator/__tests__/generator.test.ts src/lib/temp-mail/__tests__/temp-mail.test.ts src/lib/email-permutator/__tests__/permutator.test.ts src/lib/mailto/__tests__/mailto.test.ts src/lib/email-extractor/__tests__/extractor.test.ts src/lib/email-header-analyzer/__tests__/analyzer.test.ts src/hooks/__tests__/scroll-threshold.test.ts`)
  - `npm run typecheck` (`next typegen && tsc --noEmit`)
  - `npm run lint`
  - `npm run build`
  - `npm run build:vinext`
