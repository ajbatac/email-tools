<div align="center">

<img src="https://www.emailsig.website/images/email-sig-logo.png" alt="Email Tools Logo" width="84" height="84" />

# Email Tools

**An open-source, privacy-first suite of 8 email diagnostics and productivity utilities live at [`tools.emailsig.website`](https://tools.emailsig.website).**

[![Live Site](https://img.shields.io/badge/Live-tools.emailsig.website-10b981)](https://tools.emailsig.website)
[![Next.js](https://img.shields.io/badge/Next.js-16.5-black?logo=next.js)](https://nextjs.org/)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare_Workers-vinext-f38020?logo=cloudflare)](https://workers.cloudflare.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

[Live App](https://tools.emailsig.website) · [Documentation](https://tools.emailsig.website/docs) · [Changelog](https://tools.emailsig.website/changelog) · [FAQ](https://tools.emailsig.website/faq) · [`llms.txt`](https://tools.emailsig.website/llms.txt)

<a href="https://ko-fi.com/N4N11N420X"><img src="https://storage.ko-fi.com/cdn/kofi6.png?v=6" alt="Buy Me a Coffee at ko-fi.com" height="36" /></a>&nbsp;<a href="https://www.buymeacoffee.com/emailsig"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" height="36" /></a>

</div>

---

## Overview

**Email Tools** brings everyday email verification, deliverability auditing, and inbox forensics into a single fast, account-free web workspace built with Next.js 16, React 19, Tailwind CSS v4, `shadcn/ui`, and Cloudflare Workers (`vinext`).

- **Privacy-First Execution**: Client-side utilities run completely inside your browser with zero uploads, while server-assisted checks keep transient data only for minimal TTL windows (24h verification cache, 30m burner inbox, 7-day spam report).
- **21 Theme Presets**: Built-in Light and Dark theme switcher powered by semantic design tokens.
- **Hardened & Rate-Limited**: Strict Content Security Policy headers, optional Cloudflare Turnstile gates, and per-IP rate limiting across all interactive endpoints.
- **Support Without Third-Party Scripts**: Floating Ko-fi and Buy Me a Coffee launchers open the provider's page only when clicked, so no donation script runs on the site.

---

<h2>December 24, 2026 · Check a spreadsheet and download a report</h2>

<p>Open <a href="https://tools.emailsig.website/email-validator">Email Validator</a> to check one address or choose <strong>Bulk</strong> to work through a list.</p>

<ol>
  <li><strong>Preview your list.</strong> Paste addresses or import a CSV, TSV or Excel (.xlsx) file up to 5 MB. Choose the worksheet and email column, then review duplicates and skipped rows.</li>
  <li><strong>Check up to 150 unique addresses at a time.</strong> Your file stays in your browser. Choose <strong>Verify All</strong> to send the addresses in your draft for checking.</li>
  <li><strong>Download your results.</strong> Filter by verdict or keep all results. Export just the addresses or get a CSV report with each address, verdict, reason, suggested correction and original check time in UTC.</li>
</ol>

<p>You can also pin favorite tools, try all eight tools with sample data, and follow guides for cleaning lists or investigating spam. Privacy labels explain where your data goes, and service notices flag interruptions before you start.</p>

<p><a href="https://tools.emailsig.website/requests">Suggest a feature or vote on ideas</a> · <a href="https://tools.emailsig.website/changelog#v0.2.10">Read the v0.2.10 release notes</a></p>

<h2>December 23, 2026 · Find your next tool</h2>

<p>Search all eight tools by name or describe a task such as “remove duplicates.” Press <kbd>Ctrl</kbd> + <kbd>K</kbd> or <kbd>⌘</kbd> + <kbd>K</kbd> to switch tools from any page. The homepage remembers your last three tools on this device, and you can clear the list whenever you like.</p>

<p><a href="https://tools.emailsig.website/changelog#v0.2.3">Read the v0.2.3 update</a> · <a href="https://tools.emailsig.website/changelog/rss">Subscribe to this feed</a></p>

## December 13, 2026 Update · v0.2.1

Mail server location lookups can now use backup services, and domain availability checks reach registries directly when possible. [Read the release notes](https://tools.emailsig.website/changelog#v0.2.1) or [subscribe via RSS](https://tools.emailsig.website/changelog/rss).

## Included Tools

| Tool | Summary | Execution |
| --- | --- | --- |
| **Email Validator** | Single & batch (up to 150) syntax, typo, MX, disposable, role, and SMTP checks | Server + Optional Relay |
| **Spam & Deliverability Checker** | Seed inbox, SPF/DKIM/DMARC/PTR audits, DNSBLs, SpamAssassin, and 7-day scorecards | Server + Email Routing |
| **Business Email Name Generator** | Corporate naming patterns plus live DNS/RDAP domain checks and Markdown/CSV exports | Client + Server DNS/RDAP |
| **Temporary Disposable Email** | 30-minute zero-signup burner inbox with HTML tracker stripping and OTP extraction | Server TTL + Sandbox |
| **Email Permutator** | 34+ B2B patterns across up to 3 domains with one-click Email Validator handoff | 100% Browser |
| **Mailto Link Generator** | RFC 6068 percent-encoded `mailto:` URIs, HTML `<a>` tags, and inline-CSS buttons | 100% Browser |
| **Email Extractor** | Harvest, deduplicate, sort, and domain-filter emails from pasted text or dropped files | 100% Browser (`FileReader`) |
| **Email Header Analyzer** | Hop-by-hop routing timeline, latency bottlenecks, auth verdicts, and batch GeoIP/ASN | Browser + Optional GeoIP |

---

## Quick Start

```bash
npm install
cp .env.example .env.local
npm run dev
```

| Script | Purpose |
| --- | --- |
| `npm run dev` | Next.js 16 Turbopack dev server (`http://localhost:3000`) |
| `npm run dev:vinext` | Vite + vinext Workers runtime dev server (`http://localhost:3001`) |
| `npm test` | Unit tests for every tool engine (`node --test`) |
| `npm run typecheck` | `next typegen && tsc --noEmit` |
| `npm run lint` | ESLint (`eslint-config-next/core-web-vitals` + TypeScript) |
| `npm run build` | Production Next.js build |
| `npm run build:vinext` | Production Cloudflare Workers bundle (`vite build`) |
| `npm run deploy:vinext` | Deploy the Worker, KV bindings, and custom domain |

For full verification (unit tests, strict TypeScript, ESLint, Next.js build, and Cloudflare `vinext` build):

```bash
npm test && npm run typecheck && npm run lint && npm run build && npm run build:vinext
```

---

## Project Structure

```text
src/
  app/                 # Routes, layout.tsx, and /api/* endpoints
  components/          # App shell, per-tool UIs, and ui/ (shadcn/ui on Base UI)
  config/              # Navigation registry and the 21-preset theme system
  hooks/               # Shared hooks (scroll tracking, theme, mobile detection)
  lib/
    site-config.ts     # Canonical URLs, brand assets, and donation profiles
    changelog.ts       # Public release history for /changelog and the RSS feeds
    llms-txt.ts        # /llms.txt generator
    <tool>/            # One engine per tool, each with its own tests
workers/               # Cloudflare Email Routing catch-all handler
docker/spamassassin/   # Containerized SpamAssassin HTTP bridge
next.config.ts         # Security headers and Content Security Policy
cloudflare.config.ts   # Worker name, custom domain, and KV bindings
vite.config.ts         # vinext + Cloudflare Vite plugin
```

---

## Deploy to Cloudflare Workers

```bash
npx cf auth login
npm run build:vinext
npm run deploy:vinext
```

`cloudflare.config.ts` declares the `email-tools` Worker, the `tools.emailsig.website` custom domain, and the `VINEXT_KV_CACHE`, `SPAM_REPORTS_KV`, and `TEMP_MAIL_KV` bindings. [`.env.example`](.env.example) documents every optional variable, such as Turnstile, the SMTP relay, SpamAssassin, and Upstash Redis. Inbound test mail needs the Email Routing handler from `workers/`; see the [Cloudflare Workers guide](https://tools.emailsig.website/docs#cloudflare-workers).

---

## Deep Documentation & Resources

- **In-App Manual**: [`https://tools.emailsig.website/docs`](https://tools.emailsig.website/docs) (REST API schemas, environment variables, Cloudflare Workers KV bindings, Docker SpamAssassin setup)
- **Public Changelog & RSS**: [`/changelog`](https://tools.emailsig.website/changelog) · [`/changelog/rss`](https://tools.emailsig.website/changelog/rss) · [`/rss.xml`](https://tools.emailsig.website/rss.xml)
- **AI Discovery Spec**: [`/llms.txt`](https://tools.emailsig.website/llms.txt)
- **Internal Notes**: [`CHANGELOG.md`](CHANGELOG.md) (technical release details), [`AGENTS.md`](AGENTS.md) (repo conventions), and [`DESIGN.md`](DESIGN.md) (UI/theme architecture)

---

## Contributing

Issues and pull requests are welcome on [GitHub](https://github.com/ajbatac/email-tools). Every PR should pass `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, and `npm run build:vinext`. Found a bug or want a new tool? [Open an issue](https://github.com/ajbatac/email-tools/issues).

---

## Support the Project

Email Tools is free, open source, and has no ads or accounts. If it saves you time, a coffee keeps the development going:

- **Ko-fi**: [`ko-fi.com/N4N11N420X`](https://ko-fi.com/N4N11N420X)
- **Buy Me a Coffee**: [`buymeacoffee.com/emailsig`](https://www.buymeacoffee.com/emailsig)

On the site, the floating Ko-fi and Buy Me a Coffee launchers in the lower-right corner open the provider's page in a panel. That page loads only after you click and unloads again when the panel closes.

---

## License

Licensed under the [MIT License](LICENSE). Built as a companion utility suite for [`emailsig.website`](https://www.emailsig.website).
