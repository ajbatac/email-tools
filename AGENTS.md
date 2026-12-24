<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes, APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev`, verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project Architecture & Conventions

### Icon and punctuation rules

- Use the shared `WizardIcon` from `src/components/icons/wizard-icon.ts` wherever a sparkle icon or emoji would appear. Keep the standard five-point star for Favorites.
- Use commas in place of em dashes in project copy, metadata, feeds, comments and documentation. This includes HTML entities and escaped forms. Preserve user input and imported messages verbatim.
- Run `npm run lint -- --max-warnings=0` before committing. Check generated documentation for punctuation changes after running the development server.

### Application

- **Package & Runtime**: Email Tools `v0.2.2` running on Next.js `16.5.1` (`cacheComponents: true`, `partialPrefetching: true`, `reactCompiler: true`) with React `19.3.1`, TypeScript, Tailwind CSS v4 (`@tailwindcss/turbopack`), `next-themes` + 21-preset theme system (`src/config/themes.ts`, `src/lib/colorTheme.ts`, `src/hooks/useColorTheme.ts`, `src/components/theme-provider.tsx`, `src/components/ui/color-theme-selector.tsx`, `src/components/ui/theme-toggle.tsx`), and Cloudflare Workers deployment via `vinext` (`vite.config.ts` with `kvDataAdapter()`, `cloudflare.config.ts` binding `ASSETS`, `VINEXT_KV_CACHE`, `SPAM_REPORTS_KV`, `TEMP_MAIL_KV`, and domain `tools.emailsig.website`). Note: `vite.config.ts` compiles `src/app/` directly via `vinext`; never add a competing `src/pages/` directory.
- **Canonical URL, META/OG, Discovery & Security Headers**: Defined in `src/lib/site-config.ts` (`CANONICAL_URL` defaults to `https://tools.emailsig.website`; `PARENT_SITE_URL`, `BRAND_LOGO_URL` / `OG_IMAGE_URL`, and parent favicons `FAVICON_URL`, `FAVICON_16_URL`, `FAVICON_32_URL`, `APPLE_ICON_URL`, `ANDROID_192_URL`, `ANDROID_512_URL` reuse `https://www.emailsig.website` assets; `buildPageMetadata()` emits page-specific `openGraph`, `twitter`, and `canonical` metadata). Global headers in `next.config.ts` apply strict `Content-Security-Policy` (permitting `'unsafe-eval'` and `ws: wss:` only in development when `NODE_ENV !== "production"`), `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, and `Link: </llms.txt>; rel="describedby"`. Wired across `src/app/layout.tsx`, `src/app/manifest.ts`, `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/llms.txt/route.ts` (`src/lib/llms-txt.ts`), `src/app/changelog/page.tsx` + `src/app/changelog/rss/route.ts` + `src/app/rss.xml/route.ts` (`src/lib/changelog.ts`), `src/app/not-found.tsx`, all tool routes, resource routes (`docs`, `faq`), and legal routes (`terms`, `privacy`, `dmca`, `cookies`, `disclaimer`, `ugc-disclaimer`).
- **Cache Components Rules**:
  - Any Client Component calling `usePathname()`, `useSearchParams()`, `useParams()`, or `useSelectedLayoutSegment(s)` must be wrapped in `<Suspense>` with a deterministic fallback (see `src/components/app-sidebar.tsx` and `src/components/site-header.tsx`).
  - Do not call `Date.now()` or `new Date()` directly in prerendered Server Components.
- **UI Primitives (`shadcn/ui` `base-nova`)**:
  - Components live in `src/components/ui/` and use `@base-ui/react` primitives. Prefer Base UI's `render` prop (e.g., `render={<Link href="..." />}`) instead of Radix `asChild`.
  - Class merging uses `import { cn } from "cn"`.
  - React 19 ESLint (`react-hooks/set-state-in-effect`) disallows synchronous `setState` inside `useEffect`, use `useSyncExternalStore` for browser subscriptions (see `src/hooks/use-mobile.ts`).
- **App Shell, Changelog & Public/Internal Separation**:
  - Root shell lives in `src/components/app-shell.tsx` (`TooltipProvider` -> `SidebarProvider` -> `AppSidebar` + `SidebarInset` with `SiteHeader` using `GitHubIcon` from `src/components/icons/github-icon.tsx`, content area, `SiteFooter` showing clickable `v0.2.2`, `Changelog`, and `llms.txt` links, and a fixed lower-right stack that renders `BackToTop` from `src/components/back-to-top.tsx` (passed `className="static"` so it sits in normal flow above the launchers) backed by `ScrollAdapter`/`useScrollThreshold` in `src/hooks/use-scroll-threshold.ts`, followed by `SupportWidgets` from `src/components/support-widgets.tsx`).
  - **Support Widgets** are native React replicas of the Ko-fi and Buy Me a Coffee floating widgets, not the vendor scripts. Each launcher opens the provider's official panel (`ko-fi.com/<id>/?hidefeed=true&widget=true&embed=true` and `buymeacoffee.com/widget/page/<id>`) inside a `Sheet` whose `iframe` mounts only after the click and unmounts on close. Never add provider hosts to `script-src`; only `frame-src` lists `https://ko-fi.com` and `https://buymeacoffee.com`, and `img-src` plus `images.remotePatterns` cover the launcher icons.
  - Donation profile IDs and URLs (`KOFI_PAGE_ID`, `KOFI_URL`, `BUY_ME_A_COFFEE_PAGE_ID`, `BUY_ME_A_COFFEE_URL`) live in `src/lib/site-config.ts` and are shared with the sidebar badges in `src/components/app-sidebar.tsx`. `SiteFooter` pads its bottom (`pb-32 sm:pb-36`) so footer links clear the floating stack.
  - Individual tool headers use the shared `ToolHero` component (`src/components/tool-hero.tsx`) styled with `Inter` and theme CSS custom properties.
  - Register new tools in `src/config/navigation.ts` (`NAV_ITEMS`, alongside `RESOURCE_ITEMS` for `/docs` + `/faq` and `LEGAL_ITEMS` for static legal pages) with `tagline`, `gradientClass`, `softBgClass`, and `badgeText` so the sidebar menu, landing bento grid, footer, and header breadcrumbs stay synchronized.
  - Documentation (`src/app/docs/page.tsx`), FAQ (`src/app/faq/page.tsx` + `src/components/faq-accordion.tsx`), Changelog (`src/app/changelog/page.tsx` backed by `src/lib/changelog.ts`), and the 6 static legal pages (`src/components/legal-page-shell.tsx` under `/terms`, `/privacy`, `/dmca`, `/cookies`, `/disclaimer`, `/ugc-disclaimer`) must remain safe for prerendering (zero direct `Date.now()` / `new Date()` calls inside Server Components).
  - **Changelog Separation Security Rule**: Keep `CHANGELOG.md` (internal technical notes, paths, and code snippets) strictly separate from public `src/lib/changelog.ts` (`/changelog`, `/changelog/rss`, `/rss.xml`), which must omit internal paths, filenames, and code symbols and always append newer releases without deleting history.
- **API Rate Limiting**: All `/api/*` endpoints apply per-IP sliding-window rate limits via `src/lib/email-validator/rate-limit.ts` (`extractClientIp`, `checkIpRateLimit`, `buildRateLimitHeaders`).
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
  - Modules: `types.ts`, `generator.ts` (pattern categorization into `personal_executive`, `departmental_alias`, `short_creative` + Markdown/CSV policy export), `domain-check.ts` (DNS + direct TLD registry / IANA-bootstrapped RDAP availability check with `rdap.org` fallback and 15-min cache).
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
  - Modules: `types.ts`, `parser.ts` (unfolded RFC 5322 parsing, chronological `Received:` hop ordering, transit latency & bottleneck calculation, `Authentication-Results` parsing for SPF/DKIM/DMARC/ARC, `Reply-To` mismatch detection, originating IP extraction), and `geoip.ts` (24h cached batch GeoIP + ASN lookup via `ipwho.is` with automatic fallbacks to `freeipapi.com` and `get.geojs.io`).
  - API route: `src/app/api/email-header-analyzer/geoip/route.ts` (`POST` IP rate-limited batch GeoIP lookup).
- **Verification Commands**:
  - `npm test` (`node --test src/lib/email-validator/__tests__/validator.test.ts src/lib/spam-checker/__tests__/spam-checker.test.ts src/lib/email-generator/__tests__/generator.test.ts src/lib/temp-mail/__tests__/temp-mail.test.ts src/lib/email-permutator/__tests__/permutator.test.ts src/lib/mailto/__tests__/mailto.test.ts src/lib/email-extractor/__tests__/extractor.test.ts src/lib/email-header-analyzer/__tests__/analyzer.test.ts src/hooks/__tests__/scroll-threshold.test.ts src/lib/__tests__/color-theme.test.ts src/lib/__tests__/llms-txt.test.ts`)
  - `npm run typecheck` (`next typegen && tsc --noEmit`)
  - `npm run lint`
  - `npm run build`
  - `npm run build:vinext`

## December 13, 2026 Checkpoint (v0.2.1)

- Add new releases to `CHANGELOG_RELEASES` in `src/lib/changelog.ts` in newest-first order. `LATEST_CHANGELOG_RELEASE` drives the footer version, changelog hero, RSS build date, and sitemap modification dates for the changelog and feeds.
- Keep all earlier entries. Record implementation detail in `CHANGELOG.md` and use plain-language bullets in the public release data. The shared RSS generator renders every bullet from `/changelog` in both feed URLs. Verify the RSS self-link for each endpoint and the footer and subscription links during release checks.
- For lookup changes, exercise primary-provider failures, successful fallback, and cache behavior. Header location lookups skip private addresses. Domain checks prefer a direct registry endpoint and keep the aggregator as a fallback. The canonical `/llms.txt` document links to both workflows.

<h2>December 23, 2026 checkpoint · v0.2.3</h2>

<ul>
  <li>Register tools in <code>TOOL_ITEMS</code> in <code>src/config/navigation.ts</code> with one primary task and searchable phrases. The registry supplies <code>NAV_ITEMS</code> and <code>TOOL_GROUPS</code>. Reuse <code>searchTools</code> in both search surfaces.</li>
  <li>Verify exact task names, combined searches, keyboard focus restoration and mobile sidebar navigation. Test recent tools with missing or blocked storage, duplicates, private report URLs and cross-tab clearing. Store only registered tool paths.</li>
  <li>Use the newest public release for the footer and changelog version. Keep historical records intact. Check each RSS item against its version anchor, headings and every bullet in order. Verify both feed self links, the canonical sitemap and the guide after deployment.</li>
</ul>

## Feature requests

- The board at `/requests` uses the `FEATURE_BOARD` D1 binding in Cloudflare and a temporary in-memory SQLite database in Next.js development. Apply `migrations/0001_feature_requests.sql` before first use. Keep personal responses uncached and pending submissions private.
- To moderate, open the `email-tools-requests` database in the Cloudflare D1 console. Run `SELECT id, title, details, created_at FROM feature_requests WHERE published = 0 ORDER BY id`. Check for personal data, links, abuse and duplicates. To publish one approved row, replace the placeholder in `UPDATE feature_requests SET published = 1 WHERE id = <reviewed_id> AND published = 0`. No public API can publish requests.
