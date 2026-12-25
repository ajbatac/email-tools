# Internal Engineering Changelog

> Internal technical release ledger for maintainers and contributors.
> For the public, non-technical release log without file paths or implementation details, see `/changelog`, `/changelog/rss`, and `/rss.xml`.

---

<h2>0.2.10 · December 24, 2026 · Bulk verification report</h2>

<ul>
  <li><code>src/components/email-validator-tool.tsx</code> passes <code>filteredBatchResults</code> to both exports and disables them for empty filters. The report runs locally without another verification request.</li>
  <li><code>src/lib/email-validator/report.ts</code> maps the existing email, status, summary, suggestion and checkedAt values to five CSV columns. Papa Parse quotes multiline fields and escapes formula prefixes. Cached rows retain their original UTC timestamps.</li>
  <li><code>src/lib/download-csv.ts</code> shares Blob download and URL cleanup with <code>src/lib/email-extractor/download.ts</code>. Round-trip and formula handling tests live in <code>src/lib/email-validator/__tests__/validator.test.ts</code>.</li>
</ul>

<h2>0.2.9 · December 24, 2026 · Bulk file import</h2>

<ul>
  <li><code>src/components/email-validator-tool.tsx</code> and <code>src/components/validator-import.tsx</code> append confirmed additions through the existing draft update. <code>prepareBatch([...existing, ...emails])</code> preserves first casing and removes duplicates across the draft and preview. Verification still requires an explicit action and caps batches at 150 unique entries.</li>
  <li><code>src/lib/email-validator/spreadsheet.ts</code> loads on demand. Papa Parse reads quoted UTF-8 CSV and TSV rows. fflate and DOMParser read selected workbook XML, shared and inline strings, skipping formulas and hidden sheets. Limits include 5 MB input, 16 MiB expanded XML, 10,000 rows per sheet, 256 columns and 100,000 cells.</li>
  <li><code>src/lib/email-validator/import-preview.ts</code> suggests a column and header setting and filters individual cells. <code>src/lib/email-validator/__tests__/validator.test.ts</code> covers parsing, selection, malformed input and limits. Browser checks include sparse worksheets, switching columns, cancellation and the outgoing batch payload.</li>
</ul>

<h2>0.2.8 · December 24, 2026 · Direct bulk validation</h2>

<ul>
<li>Backlog 11 and 18. <code>src/components/email-validator-tool.tsx</code> provides controlled Base UI tabs, editable drafts, explicit submission, individual inspection and a shared verification challenge. Existing Extractor and Permutator transfers open Bulk. Editing clears stale filters and results.</li>
<li><code>src/lib/email-validator/batch.ts</code> shares <code>MAX_BATCH_SIZE = 150</code> and case-insensitive deduplication with <code>src/components/tool-guides.tsx</code> and <code>src/app/api/email-validator/batch/route.ts</code>. The endpoint returns HTTP 400 for oversized batches before starting verification. The previous early exit could silently drop excess entries.</li>
<li><code>src/lib/email-validator/__tests__/validator.test.ts</code> covers mixed delimiters, empty and malformed entries, duplicates and 149, 150 and 151 unique inputs.</li>
</ul>

<h2>0.2.7 · December 24, 2026 · Community feature board</h2>

<ul>
<li>Backlog 10. <code>src/app/requests/page.tsx</code> and <code>src/components/feature-board.tsx</code> provide local text search, ordering, personal filtering, reversible votes and a moderated proposal form. Entry points include the homepage, Resources and FAQ.</li>
<li><code>src/app/api/requests/route.ts</code> limits requests by IP, hashes the random browser key and sends private, uncached responses. <code>src/lib/requests/board.ts</code> shares validation and filtering. <code>src/lib/requests/store.ts</code> restricts unpublished rows to their author and inserts votes only for published ideas.</li>
<li><code>migrations/0001_feature_requests.sql</code> seeds six open backlog ideas and enforces <code>PRIMARY KEY (request_id, voter)</code>. The <code>FEATURE_BOARD</code> binding in <code>cloudflare.config.ts</code> connects D1. Review instructions are in <code>AGENTS.md</code>. Next development uses temporary SQLite. Database tests are in <code>src/lib/__tests__/requests.test.mjs</code>.</li>
</ul>

<h2>0.2.6 · December 24, 2026 · Populated tool demos</h2>

<ul>
<li>Backlog 09. <code>src/components/tool-search.tsx</code> and <code>src/components/tool-hero.tsx</code> expose the same <code>ToolDemo</code> trigger. The Base UI dialog in <code>src/components/tool-demo.tsx</code> loads its content on demand and isolates demo state from live tool inputs.</li>
<li><code>src/config/tool-demos.ts</code> supplies two fictional examples per tool. Validator and Spam Checker use labeled simulated results. <code>src/components/demo-content.tsx</code> runs the existing generator, permutation, mailto, extraction, OTP and header logic locally. No API or storage calls are needed for demo content.</li>
<li><code>src/lib/__tests__/tool-search.test.ts</code> checks tool coverage, reserved address domains and the boundary between simulated and computed results.</li>
</ul>

<h2>0.2.5 · December 24, 2026 · Service availability at task entry</h2>

<ul>
<li>Backlog 08. <code>src/app/api/tool-status/route.ts</code> provides rate-limited, uncached status codes for five server-backed capabilities. <code>src/lib/tool-status.ts</code> combines configuration with optional operator overrides. Set <code>TOOL_OUTAGES</code> or <code>TOOL_LIMITATIONS</code> to comma-separated tool slugs from <code>.env.example</code>, then clear them after recovery. Outages take precedence. Notices are advisory.</li>
<li><code>src/lib/service-monitor.ts</code> shares one visible-tab status check across subscribers, rechecks after reconnect and tracks request failures and rate limits in memory. <code>src/components/tool-status.tsx</code> renders warnings on homepage tiles, cards, guides and tool headers. Direct visits to local tools skip status requests. No synthetic email or provider probes run.</li>
<li><code>src/lib/email-validator/turnstile.ts</code> shares enforcement settings between readiness and verification. <code>src/components/email-validator-tool.tsx</code> requires a successful configuration response before single or batch submissions. Setup retries preserve the input and pending queue.</li>
</ul>

<h2>0.2.4 · December 23, 2026 · Favorites, guides and processing disclosures</h2>

<ul>
<li>05. <code>src/hooks/use-tool-list.ts</code> shares browser subscriptions and whitelist parsing across recent and favorite tools. <code>src/components/favorite-tools.tsx</code> saves only tool paths under <code>email-tools:favorites</code>.</li>
<li>06. <code>src/components/tool-guides.tsx</code> connects Extractor to Validator and spam reports to Header Analyzer. <code>src/lib/tool-handoff.ts</code> clears pending data on read or after 60 seconds. The batch API and guide share <code>MAX_BATCH_SIZE = 150</code>. Filtered CSV export uses <code>src/lib/email-extractor/download.ts</code>.</li>
<li>07. <code>src/config/tool-privacy.ts</code> supplies labels and retention details to navigation, cards and tool headers. Permutator falls back to tab memory when session storage fails. Header Analyzer filters private and reserved addresses before location requests.</li>
</ul>

<h2>0.2.3 · December 23, 2026 · Navigation and release checkpoint</h2>

<p>This checkpoint documents the feature work shipped in <code>fb81e72</code> (v0.2.2) and updates release history and discovery. The public version comes from the release list. Package metadata remains at v0.2.2.</p>

<h3>Finding and opening tools</h3>

<ul>
  <li><code>src/config/navigation.ts</code> groups the eight registered tools under Verify, Diagnose, Generate, Extract and Test. <code>searchTools</code> intersects the active filter with word prefixes across titles, descriptions, labels and task terms. The exact-name branch keeps “Extract” from matching Temp Mail just because it extracts codes.</li>
  <li><code>src/components/tool-search.tsx</code> and <code>src/components/command-palette.tsx</code> share the matcher. <code>src/components/site-header.tsx</code> exposes the palette from every page. Its dialog ignores repeated or composing shortcut events and leaves an open mobile sheet alone. Escape restores focus without changing the underlying form.</li>
  <li><code>src/components/app-sidebar.tsx</code> shares one list renderer across tool groups and resources. The route check below keeps nested reports under Spam Checker without matching similarly named routes.</li>
</ul>

<pre><code>// src/config/navigation.ts
if (group) return !task || group.task === task ? group.items : [];

return pathname === item.href || pathname.startsWith(`${item.href}/`);</code></pre>

<h3>Local history and presentation</h3>

<ul>
  <li><code>src/components/app-shell.tsx</code> mounts the route tracker inside Suspense. <code>src/components/recent-tools.tsx</code> only accepts registered tool paths. <code>src/lib/recent-tools.ts</code> deduplicates them newest first, caps the list at three and discards malformed data. The storage key is <code>email-tools:recent</code>. A same-tab event and the browser storage event keep tabs synchronized.</li>
  <li><code>src/app/page.tsx</code> renders recent links above the task filters. <code>src/app/privacy/page.tsx</code> and <code>src/app/cookies/page.tsx</code> explain what is saved and how to clear it.</li>
  <li><code>src/components/icons/wizard-icon.ts</code> supplies one icon for the header, changelog and five tools. The earlier cleanup replaced long dash separators with commas.</li>
</ul>

<pre><code>// src/components/recent-tools.tsx
if (!allowed.includes(pathname)) return;
const previous = readHistory();
const next = JSON.stringify(recentToolIds(previous, allowed, pathname));
if (previous !== next) writeHistory(next);</code></pre>

<h3>Publishing and regression checks</h3>

<ul>
  <li><code>src/lib/changelog.ts</code> supplies <code>src/components/site-footer.tsx</code>, <code>src/app/changelog/page.tsx</code> and both RSS handlers. The description builder emits a complete HTML list for each section before XML escaping. Each feed has its own self link and shares version anchors with the page.</li>
  <li><code>src/app/sitemap.ts</code> adds modification information for the discovery guide. <code>src/app/robots.ts</code> explicitly lists the sitemap and public help pages while preserving the API exclusion. <code>src/lib/llms-txt.ts</code> describes search, keyboard access and local history.</li>
  <li>Regression coverage in <code>src/lib/__tests__/tool-search.test.ts</code> and <code>src/lib/__tests__/recent-tools.test.ts</code> includes task membership, route boundaries, invalid stored values and excluded private paths. The preceding release passed 55 tests, strict lint, type checking, both builds and production navigation checks.</li>
</ul>

## [0.2.2] - 2026-12-23

- Share the task registry and search rules in `src/config/navigation.ts` across the sidebar, homepage and keyboard palette. Keep report routes associated with their parent tool.
- Keep only the three most recent registered tool paths in local storage. Ignore query parameters, report paths and unknown values. Support cross-tab clearing and unavailable storage.
- Use one Lucide-compatible `WizardIcon` for the header, changelog badges and tool actions. Normalize punctuation in project documentation.
- Cover task membership, route boundaries, search combinations and history recovery with automated tests.

## [0.2.1] - 2026-12-13

### Lookup Reliability and Local Development

- `2d6f15d`, `src/lib/email-header-analyzer/geoip.ts` tries each provider in order and caches successful lookups for 24 hours. Provider adapters normalize country, city, organization, and ASN into the existing result shape. The batch still deduplicates and caps input at 15 addresses, and private addresses bypass upstream calls.

  ```ts
  const GEO_PROVIDERS = [queryIpWhoIs, queryFreeIpApi, queryGeoJs] as const;
  ```

- `2d6f15d`, `src/lib/email-generator/domain-check.ts` resolves known registry endpoints or consults the 24-hour IANA DNS bootstrap cache. `buildRdapRequestUrls()` tries the registry first and then the aggregator after an upstream failure. HTTP 404 is treated as `not_found`. The existing DNS checks and 15-minute result cache still apply.

  ```ts
  urls.push(`${normalized}domain/${encodeURIComponent(domain)}`);
  urls.push(`https://rdap.org/domain/${encodeURIComponent(domain)}`);
  ```

- Regression coverage in `src/lib/email-header-analyzer/__tests__/analyzer.test.ts` checks fallback when the primary provider returns 429. `src/lib/email-generator/__tests__/generator.test.ts` checks that a direct `.com` registry lookup comes first and that a 404 produces an `available` result.
- `c1a9f3d`, `next.config.ts` gates the extra evaluation permission and WebSocket sources on the local development environment with `const isDev = process.env.NODE_ENV !== "production"`.
- `a33ca9e`, `.impeccable/config.json` records the intentional Arial font exception for the Basic theme.

### Documentation and Discovery

- `src/lib/changelog.ts` adds `0.2.1` and exposes `LATEST_CHANGELOG_RELEASE` to the changelog hero (`src/app/changelog/page.tsx`), clickable footer version (`src/components/site-footer.tsx`), RSS builder, and sitemap. Both feed routes use the same complete HTML lists as the release page and have distinct self-links.
- `src/app/sitemap.ts` stamps the changelog and both feeds with the new release timestamp. `src/lib/llms-txt.ts` adds references to the improved lookup workflows. `src/app/robots.ts` already allows those discovery routes and advertises the canonical sitemap.
- `README.md`, `AGENTS.md`, and `DESIGN.md` record the checkpoint and document how the changelog, RSS, footer, and discovery metadata stay in sync.

---

## [0.2.0] - 2026-12-13

### Theme System, Light Mode Palettes & Base UI Fixes

- Added the 21-preset color theme engine across both light and dark modes (`catppuccin` through `basic`, plus stylesheet default `null`):
  - `src/config/themes.ts`: Defines `COLOR_THEMES`, `MANAGED_CSS_PROPERTIES`, `getColorThemeById()`, `getVarsForMode()`, and `buildThemeCssPropertyMap()`.
  - `src/lib/colorTheme.ts`: Writes 31 inline HSL CSS custom properties to `document.documentElement.style`, persists selection to `localStorage` under `"color-theme"`, toggles `data-basic-theme="true"` for unstyled mode (`basic`), and runs a `MutationObserver` watching `class` changes on `<html>`:

```ts
const vars = getVarsForMode(theme, isDarkModeActive());
const propMap = buildThemeCssPropertyMap(vars);
for (const prop of MANAGED_CSS_PROPERTIES) {
  root.style.setProperty(prop, propMap[prop]);
}
```

  - `src/hooks/useColorTheme.ts`, `src/components/theme-provider.tsx`, `src/components/ui/theme-toggle.tsx`, and `src/components/ui/color-theme-selector.tsx`: Reactive client subscription via `useSyncExternalStore`, Light/Dark toggle, and swatch dropdown in `src/components/site-header.tsx`.
  - Fixed Base UI `MenuGroupContext is missing` runtime crash in `src/components/ui/color-theme-selector.tsx` by wrapping `DropdownMenuLabel`, `DropdownMenuSeparator`, and items inside `<DropdownMenuGroup>`.
  - Updated `src/app/globals.css`, `src/app/page.tsx`, `src/components/app-shell.tsx`, `src/components/app-sidebar.tsx`, `src/components/site-footer.tsx`, `src/components/site-header.tsx`, `src/components/tool-hero.tsx`, and `src/app/layout.tsx` to derive surfaces from semantic theme tokens (`bg-primary`, `bg-card`, `text-foreground`, `bg-muted`, `border-border`) so presets render distinctly in light mode too.
- Cleaned up `src/components/app-sidebar.tsx` header branding by removing any circular background wrapper around the sidebar logo (`BRAND_LOGO_URL`).

### Custom 404 Bounce Page

- Added `src/app/not-found.tsx` styled around an oversized `SMTP 550 · HTTP 404` bounce metaphor with `MailX`, `Plane`, quick rescue tool cards (`RESCUE_TOOLS`), and a prominent `Back to home` link to `/`, setting `robots: { index: false, follow: false }`.

### Security Hardening: Cross-Endpoint IP Rate Limiting & CSP

- Extended IP rate limiting from `src/lib/email-validator/rate-limit.ts` (`extractClientIp`, `checkIpRateLimit`, `buildRateLimitHeaders`) to all interactive API routes so every endpoint returns HTTP `429` with `X-RateLimit-*` and `Retry-After` headers when exceeded:
  - `src/app/api/email-validator/route.ts` (`validator:...`)
  - `src/app/api/email-validator/batch/route.ts`
  - `src/app/api/email-generator/domain/route.ts`
  - `src/app/api/email-header-analyzer/geoip/route.ts`
  - `src/app/api/spam-checker/seed/route.ts` (`spam-seed:${clientIp}`)
  - `src/app/api/spam-checker/inbound/route.ts` (`spam-inbound:${clientIp}`, limit `30`)
  - `src/app/api/spam-checker/reports/[id]/route.ts`
  - `src/app/api/temp-mail/inbox/route.ts` (`temp-mail-create:${clientIp}`)
  - `src/app/api/temp-mail/inbox/[id]/route.ts`
  - `src/app/api/temp-mail/inbound/route.ts`
- Hardened response headers in `next.config.ts` (`SECURITY_HEADERS` applied to `"/(.*)"`):

```ts
const isDev = process.env.NODE_ENV !== "production";

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://challenges.cloudflare.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://www.emailsig.website https://storage.ko-fi.com https://cdn.buymeacoffee.com",
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? " ws: wss:" : ""} https://challenges.cloudflare.com`,
  "frame-src 'self' https://challenges.cloudflare.com",
].join("; ");
```

  - Paired with `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Strict-Transport-Security`, and `Link: </llms.txt>; rel="describedby"`.

### AI Discovery (`llms.txt`), Public Changelog & RSS Feeds

- Added [`llmstxt.org`](https://llmstxt.org/) v2.1 support:
  - `src/lib/llms-txt.ts`: Exports `buildLlmsTxt(baseUrl, parentSiteUrl)` with H1 title, blockquote summary, `Base URL: .../`, preamble H3 subheadings, and H2 link sections (`## Tools`, `## Documentation & Reference`, `## REST APIs`, `## External Resources`, `## Optional`).
  - `src/app/llms.txt/route.ts`: Serves `GET /llms.txt` as `text/plain; charset=utf-8` with 1h/24h cache headers.
  - `src/lib/__tests__/llms-txt.test.ts`: Tests v2.1 headings, links, URL normalization, and zero em-dashes (`package.json` `test` script updated).
- Added public Changelog & RSS 2.0 endpoints:
  - `src/lib/changelog.ts`: Stores append-only `CHANGELOG_RELEASES` and `buildChangelogRssXml(baseUrl, selfPath)` rendering full un-truncated bulleted HTML inside `<description>`.
  - `src/app/changelog/page.tsx`: Displays public release notes (omitting file paths and code symbols for security) plus the `#FFDD00` `"Subscribe to this feed"` badge linking to `/changelog/rss`.
  - `src/app/changelog/rss/route.ts` and `src/app/rss.xml/route.ts`: Both serve validated `application/rss+xml; charset=utf-8` feeds.
- Incremented `package.json` `"version"` to `"0.2.0"`, added clickable `v0.2.0` and `Changelog` links alongside `llms.txt` in `src/components/site-footer.tsx`, and added `/changelog`, `/changelog/rss`, `/rss.xml`, and `/llms.txt` to `src/app/sitemap.ts` and `src/app/robots.ts`.

### Upstream Provider Resilience (GeoIP & Authoritative RDAP)

- Updated `src/lib/email-header-analyzer/geoip.ts` (`GEO_PROVIDERS`) to fall back cleanly from `ipwho.is` (which returned `429` on shared Cloudflare Workers egress IPs) through `freeipapi.com` and `get.geojs.io`.
- Updated `src/lib/email-generator/domain-check.ts` (`KNOWN_TLD_RDAP_BASE`, `getIanaRdapBaseUrl`) to query authoritative TLD RDAP registries directly (plus 24h-cached `data.iana.org/rdap/dns.json` bootstrap) before falling back to `rdap.org`, avoiding `rdap.org` `403` blocks on Workers.

---

## [0.1.0] - 2026-12-13

### Initial 8-Tool Suite & Platform Architecture

- **Framework & Cloudflare Deployment (`fa72b88`, `db8e718`, `9dac494`)**:
  - Scaffolded Next.js `16.5.1` (`cacheComponents: true`, `partialPrefetching: true`, `reactCompiler: true`), React `19.3.1`, Tailwind CSS v4, `shadcn/ui` (`base-nova`), and Cloudflare Workers via `vinext` (`vite.config.ts`, `cloudflare.config.ts`, `src/lib/site-config.ts`).
- **8 Email Utilities Built & Tested**:
  1. **Email Validator** (`src/lib/email-validator/{syntax,dns,disposable-and-role,smtp,verify,cache,rate-limit,turnstile}.ts`, `src/app/email-validator/page.tsx`, `src/app/api/email-validator/{route,batch/route}.ts`): RFC checks, typo hints, MX lookup, disposable/role flagging, optional `SMTP_PROBE_URL` handshake, Turnstile gate, 24h cache, and 150-email batch mode.
  2. **Spam & Deliverability Checker** (`src/lib/spam-checker/*.ts`, `src/app/spam-checker/**`, `workers/email-routing-inbound.ts`, `docker/spamassassin/`): Seed addresses, SPF/DKIM/DMARC/PTR audits, DNSBL checks, content hygiene, SpamAssassin scoring, and 7-day KV-backed report URLs (`SPAM_REPORTS_KV`).
  3. **Business Email Name Generator** (`src/lib/email-generator/*.ts`, `src/app/api/email-generator/domain/route.ts`): Pattern categorization + 15-min cached DNS/RDAP domain checks + Markdown/CSV export.
  4. **Temporary Disposable Email** (`src/lib/temp-mail/*.ts`, `src/app/api/temp-mail/**`): 30-min burner inbox (`TEMP_MAIL_KV` or Upstash Redis), HTML/pixel sanitization, attachment blocking, and 4-8 digit OTP extraction.
  5. **Email Permutator** (`src/lib/email-permutator/permutator.ts`, `src/components/email-permutator-tool.tsx`): 34+ B2B patterns (47+ with middle initial) across up to 3 domains + `sessionStorage` handoff to `/email-validator?batch=permutator`.
  6. **Mailto Link Generator** (`src/lib/mailto/builder.ts`, `src/components/mailto-generator-tool.tsx`): RFC 6068 percent-encoding (`%20`, `%0D%0A`), escaped `<a>` snippets, and inline-CSS button builder.
  7. **Email Extractor** (`src/lib/email-extractor/extractor.ts`, `src/components/email-extractor-tool.tsx`): Browser-only `FileReader` parsing, asset filtering, dedup/sort, domain filters, and CSV/delimiter exports.
  8. **Email Header Analyzer** (`src/lib/email-header-analyzer/{parser,geoip}.ts`, `src/app/api/email-header-analyzer/geoip/route.ts`): Unfolded RFC 5322 parsing, hop latency chain, SPF/DKIM/DMARC/ARC table, mismatch alerts, and 24h cached batch GeoIP/ASN lookup.
- **Navigation, Documentation, Legal, Meta & Polish (`c2d5005`, `b44f426`, `c2339f6`, `f490544`, `91e3337`, `e3a10e2`, `bb4e06c`)**:
  - Registered unified tool metadata in `src/config/navigation.ts`, added Ko-fi / Buy Me a Coffee sidebar CTAs (`src/components/app-sidebar.tsx`), added `/docs` (`src/app/docs/page.tsx`), `/faq` (`src/app/faq/page.tsx`, `src/components/faq-accordion.tsx`), 6 static legal pages (`src/components/legal-page-shell.tsx`), `BackToTop` (`src/components/back-to-top.tsx`, `src/hooks/use-scroll-threshold.ts`), `GitHubIcon` (`src/components/icons/github-icon.tsx`), and parent branding/favicon/manifest (`src/app/manifest.ts`, `src/app/layout.tsx`).
