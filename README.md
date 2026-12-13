<div align="center">

<img src="https://www.emailsig.website/images/email-sig-logo.png" alt="Email Tools Logo" width="84" height="84" />

# Email Tools

**An open-source, privacy-first suite of 8 email diagnostics and productivity utilities live at [`tools.emailsig.website`](https://tools.emailsig.website).**

[![Live Site](https://img.shields.io/badge/Live-tools.emailsig.website-10b981)](https://tools.emailsig.website)
[![Next.js](https://img.shields.io/badge/Next.js-16.5-black?logo=next.js)](https://nextjs.org/)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare_Workers-vinext-f38020?logo=cloudflare)](https://workers.cloudflare.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

[Live App](https://tools.emailsig.website) · [Documentation](https://tools.emailsig.website/docs) · [Changelog](https://tools.emailsig.website/changelog) · [FAQ](https://tools.emailsig.website/faq) · [`llms.txt`](https://tools.emailsig.website/llms.txt)

</div>

---

## Overview

**Email Tools** brings everyday email verification, deliverability auditing, and inbox forensics into a single fast, account-free web workspace built with Next.js 16, React 19, Tailwind CSS v4, `shadcn/ui`, and Cloudflare Workers (`vinext`).

- **Privacy-First Execution**: Client-side utilities run completely inside your browser with zero uploads, while server-assisted checks keep transient data only for minimal TTL windows (24h verification cache, 30m burner inbox, 7-day spam report).
- **21 Theme Presets**: Built-in Light and Dark theme switcher powered by semantic design tokens.
- **Hardened & Rate-Limited**: Strict Content Security Policy headers, optional Cloudflare Turnstile gates, and per-IP rate limiting across all interactive endpoints.

---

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

For full verification (`node --test`, strict TypeScript, ESLint, Next.js build, and Cloudflare `vinext` build):

```bash
npm test && npx next typegen && npx tsc --noEmit --strict && npm run lint && npm run build && npm run build:vinext
```

---

## Deep Documentation & Resources

- **In-App Manual**: [`https://tools.emailsig.website/docs`](https://tools.emailsig.website/docs) (REST API schemas, environment variables, Cloudflare Workers KV bindings, Docker SpamAssassin setup)
- **Public Changelog & RSS**: [`/changelog`](https://tools.emailsig.website/changelog) · [`/changelog/rss`](https://tools.emailsig.website/changelog/rss) · [`/rss.xml`](https://tools.emailsig.website/rss.xml)
- **AI Discovery Spec**: [`/llms.txt`](https://tools.emailsig.website/llms.txt)
- **Internal Notes**: [`CHANGELOG.md`](CHANGELOG.md) (technical release details), [`AGENTS.md`](AGENTS.md) (repo conventions), and [`DESIGN.md`](DESIGN.md) (UI/theme architecture)

---

## License

Licensed under the [MIT License](LICENSE). Built as a companion utility suite for [`emailsig.website`](https://www.emailsig.website).
