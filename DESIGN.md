# Design System & UI Architecture

## Overview

**Email Tools** (`tools.emailsig.website`) extends the parent **EMAILSIG.WEBSITE** brand aesthetic, pairing vibrant, engaging, utility-first interfaces built on `shadcn/ui` (`base-nova` style) and Tailwind CSS v4. The system pairs bold Inter typography, colorful gradient icon medallions, smooth spring micro-interactions, and an asymmetrical 12-column bento grid with clear status hierarchy.

## Icon and punctuation rules

- Use the shared `WizardIcon` for sample actions, feature highlights and other places that would use sparkle icons or emoji. Keep the five-point Favorites star for pinning tools.
- Use commas in place of em dashes across interface text, accessibility labels, page titles, documentation and release notes.

## Typography

- **Primary Sans (`--font-sans` / `--font-heading`)**: `Inter` (`next/font/google`, Latin subset), applied at root via `font-sans`.
- **Monospace**: Standard Tailwind `font-mono` for email addresses, MX hostnames, SMTP response codes, environment variable keys, and keyboard shortcuts (`⌘B`).
- **Scale**:
  - Landing hero headline (`h1`): `text-4xl sm:text-5xl lg:text-[4.5rem] font-extrabold tracking-tight leading-[1.06]`
  - Tool page hero (`ToolHero` `h1`): `text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight`
  - Section / card title: `text-base sm:text-lg font-bold leading-snug`
  - Body / descriptions: `text-sm` to `text-base` (`text-muted-foreground` for secondary copy)
  - Meta / footer / badges: `text-xs font-semibold`

## Color Tokens & Brand Palette

Tokens in `src/app/globals.css` implement the **EMAILSIG.WEBSITE** palette for light (`:root`) and dark (`.dark`) themes:

- **Primary Brand Accent (`--primary`)**: `#10B981` (Emerald Green) with accessible dark foreground `#052E16`
- **Secondary Accent (`--secondary`)**: `#7C3AED` (Vibrant Violet) with `#FFFFFF` foreground
- **Highlight / Tertiary Accent**: `#FFDD00` (Bright Yellow) with `#111827` charcoal ink for badges, selection highlight, and high-visibility CTAs
- **Neutral Ink (`--foreground`)**: `#111827` on crisp `#FFFFFF` / `#F9FAFB` light surfaces and `#0B0F17` / `#111827` dark surfaces
- **Radius & Motion**: Base `--radius: 0.75rem`, `rounded-3xl` tool cards/heroes, `.spring-transition` (`cubic-bezier(0.32, 0.72, 0, 1)`), and subtle GPU-composited `animate-float-slow` accents.
- **21 Theme Presets + Light/Dark Switching (`THEMES.md`)**: Implemented via `src/config/themes.ts` (21 presets in order from `catppuccin` through `basic`, plus stylesheet default `null`), `src/lib/colorTheme.ts` (writes 31 inline HSL CSS custom properties on `<html>`, mode-deriving `MutationObserver` watching `class`), `src/hooks/useColorTheme.ts`, `ThemeProvider` (`src/components/theme-provider.tsx` wrapping `next-themes`), `ColorThemeSelector` (`src/components/ui/color-theme-selector.tsx`), `ThemeToggle` (`src/components/ui/theme-toggle.tsx`), and `data-basic-theme` CSS effect-removal rules in `src/app/globals.css`.

### Semantic Status Badges (Email Validator)

Status badges communicate verification outcomes unambiguously with both color and icon/label pairing:

| Status | Visual Treatment | Meaning |
| --- | --- | --- |
| **Valid** | Emerald tint (`bg-emerald-500/15`, `text-emerald-700 dark:text-emerald-300`, `border-emerald-500/30`) + `CheckCircle2` | Syntax, MX, non-disposable, non-role, and SMTP checks passed |
| **Invalid** | Destructive tint (`bg-destructive/15`, `text-destructive`) + `XCircle` | Syntax failure, nonexistent/missing MX domain, disposable provider, or SMTP `5xx` mailbox rejection |
| **Risky** | Amber tint (`bg-amber-500/15`, `text-amber-700 dark:text-amber-300`, `border-amber-500/30`) + `AlertTriangle` | Deliverable risk: Catch-All server, role-based prefix, or probable domain typo |
| **Unknown** | Neutral muted (`bg-muted`, `text-muted-foreground`) + `HelpCircle` | DNS/MX active, but SMTP could not confirm (port 25 timeout/Workers restriction without `SMTP_PROBE_URL`, greylisting, or policy block) |

### Spam & Deliverability Scorecard Badges

| Verdict / Audit | Visual Treatment | Meaning |
| --- | --- | --- |
| **Excellent / Pass / Clean** | Emerald tint (`bg-emerald-500/15`, `text-emerald-700 dark:text-emerald-300`, `border-emerald-500/30`) | Score `8.5–10.0`, valid SPF/DKIM/DMARC/PTR, or clean DNSBL |
| **Needs Attention / Warning** | Amber tint (`bg-amber-500/15`, `text-amber-700 dark:text-amber-300`, `border-amber-500/30`) | Score `6.0–8.4`, `p=none` DMARC, partial SPF/PTR alignment, or content warnings |
| **Poor / Fail / Missing / Listed** | Destructive tint (`bg-destructive/15`, `text-destructive`) | Score `< 6.0`, missing/failed auth records, broken links, or DNSBL listing |
| **Listening** | Outline badge with pulsing emerald `Radio` dot | Seed inbox actively polling `/api/spam-checker/reports/[id]` every 3s |

### Name Generator & Domain Status Badges

| State | Visual Treatment | Meaning |
| --- | --- | --- |
| **Available to Buy / Recommended** | Emerald tint (`bg-emerald-500/15`, `text-emerald-700 dark:text-emerald-300`, `border-emerald-500/30`) | No DNS/RDAP registration detected, or recommended naming pattern |
| **Registered** | Amber tint (`bg-amber-500/15`, `text-amber-700 dark:text-amber-300`, `border-amber-500/30`) | Active DNS records or RDAP registry entry found (shows registrar & expiry) |
| **Pattern Tag** | Secondary badge in `font-mono` | Displays format template such as `{first}.{last}@` or `{f}{l}@` |

### Temporary Email Privacy & OTP Badges

| Element | Visual Treatment | Meaning |
| --- | --- | --- |
| **OTP Code Highlight** | Emerald alert banner + copyable `font-mono` pill buttons | Extracted 4–8 digit verification code ready for 1-click copy |
| **Auto-Destruct Timer** | Outline badge (`Clock`), switching to amber `<= 5m` and destructive on expiration | Live `MM:SS` countdown before 30-minute purge |
| **Sandboxed Preview** | `<iframe sandbox="" srcDoc={...} />` + sanitization counter badges | Zero-script, zero-tracker HTML rendering with Plain Text toggle |

### Email Permutator & Batch Verification

| Element | Visual Treatment | Meaning |
| --- | --- | --- |
| **Verify These CTA** | Primary button (`ShieldCheck`) | Passes generated permutations straight into Email Validator's Batch Queue |
| **Group & Domain Chips** | Toggleable `Button` filter pills (`All`, `Standard`, `Initials`, `Reversed`, `Middle Initial`, per-domain) | Filters 30+ generated patterns or batch verification results by status |

### Mailto Link & Button Builder

| Element | Visual Treatment | Meaning |
| --- | --- | --- |
| **Test Link CTA** | Primary button (`ExternalLink`) + character count badge (amber warning `> 2000` chars) | Opens generated `mailto:` URI directly in the user's default mail client |
| **Inline CSS Preview** | Centered dashed preview well rendering live `<a style="...">` | Shows exact email-safe inline-CSS button output alongside copyable HTML |

### Email Extractor & Breakdown

| Element | Visual Treatment | Meaning |
| --- | --- | --- |
| **Client-Side Privacy Badge** | Outline badge with emerald `Lock` icon | Confirms text/file extraction runs locally in the browser via `FileReader` |
| **Side-by-Side Breakdown** | 8/4 responsive grid pairing textarea + toggles with live metric rows and top-domain progress bars | Surfaces raw matches, duplicates removed, role exclusions, and domain share |

### Email Header Analyzer

| Element | Visual Treatment | Meaning |
| --- | --- | --- |
| **Auth Summary Grid** | 4-column status cards pairing Pass/Fail/Missing badges with `CheckCircle2`/`XCircle`/`AlertTriangle` | Displays SPF, DKIM, DMARC, and ARC verdicts extracted from headers |
| **Hop Latency Timeline** | Indexed gradient badges + proportional emerald/amber latency bars | Chronological server hops from origin (`#1`) to final delivery with bottleneck highlights |
| **Reply-To Mismatch Alert** | Destructive `Alert` banner + badge row inside Key Metadata table | Flags when `Reply-To` differs from `From` (common phishing / BEC indicator) |

## Brand & Layout Structure

- **Brand Logo, Favicons & Social Preview Assets**: Reuses verified assets from `https://www.emailsig.website` configured in `src/lib/site-config.ts` (`BRAND_LOGO_URL` / `OG_IMAGE_URL` at `/images/email-sig-logo.png` `714×706` PNG, plus parent `/favicon.ico`, `/favicon-16x16.png`, `/favicon-32x32.png`, `/apple-icon.png`, and Android Chrome icons in `src/app/manifest.ts`). Rendered cleanly without background framing in both `AppSidebar` (`52×52` expanded, collapsing to `28×28` in icon rail) and `SiteHeader` (`28×28`) using `next/image`.

The global shell (`src/components/app-shell.tsx`) is shared across every route, layered with a subtle top emerald/violet ambient radial glow:

1. **Left Sidebar (`AppSidebar`)**:
   - Collapsible icon rail (`collapsible="icon"`, shortcut `⌘B`, drag/click `SidebarRail`, mobile `Sheet` drawer).
   - Brand lockup (unframed `52×52` brand logo + `Email Tools` / `by emailsig.website`) in `SidebarHeader`.
   - Navigation groups driven by `NAV_ITEMS` (`Toolkit`: `Main` + 8 tools) and `RESOURCE_ITEMS` (`Resources`: `Documentation` + `FAQ`), each paired with its signature colorful gradient icon medallion (`size-7` rounded-lg badge) and active gradient highlight.
   - Bottom `SidebarFooter` featuring the Ko-fi (`Buy Me a Coffee at ko-fi.com`), Buy Me A Coffee (`default-yellow`), and `emailsig.website` CTA links when expanded.
2. **Global Header (`SiteHeader`)**:
   - Sticky top bar (`h-16`) inside `SidebarInset` with translucent backdrop blur.
   - Left: `SidebarTrigger`, vertical `Separator`, and dynamic `Breadcrumb` (brand logo + `Email Tools` → active route title).
   - Right: `#FFDD00` `emailsig.website` pill CTA and `GitHub` pill button.
3. **Landing Page & Tool Heroes (`Main` + `ToolHero`)**:
   - `src/app/page.tsx`: Double-bezel emerald-to-violet hero featuring the `4.5rem` display headline, button-in-button trailing-arrow CTAs, interactive clickable 6-icon tool switcher playground, and asymmetrical 12-column bento grid with `size-16` colorful gradient icons.
   - `src/components/tool-hero.tsx`: Shared tool header featuring a `size-16 sm:size-20` gradient icon medallion, bold display `h1`, `#FFDD00` feature pill, and ambient glow.
4. **Right Content Area**:
   - Flexible main region (`flex-1 p-4 sm:p-6 lg:p-8`) centering tool containers (`max-w-5xl` / `max-w-6xl`).
   - Uses `rounded-3xl` `Card` sections for primary inputs, summaries, and itemized diagnostic rows.
5. **Global Footer (`SiteFooter`), `BackToTop`, Error Recovery & Resource / Changelog / Legal Pages**:
   - Anchored at the bottom of `SidebarInset` with a 4-column responsive layout: brand identity (`Email Tools`, `MIT License`, `tools.emailsig.website`, clickable `v0.2.0` -> `/changelog`), `Resources` (`Documentation`, `FAQ`, `Changelog`, `llms.txt`, `emailsig.website`, `Source on GitHub`), and `LEGAL` links (`Terms of Service`, `Privacy Policy`, `DMCA Policy`, `Cookie Policy`, `Disclaimer`, `UGC Disclaimer`) with static routes. Extra bottom padding (`pb-32 sm:pb-36`) keeps the links clear of the floating lower-right stack once the page is fully scrolled.
   - Public `/changelog` (`src/app/changelog/page.tsx`) renders release cards with `ToolHero` (`History` icon), non-Markdown React lists paired with `WizardIcon`, `CheckCircle2`, and `ShieldCheck` section badges, plus an `#FFDD00` `"Subscribe to this feed"` RSS pill linking to `/changelog/rss`.
   - Custom `404` page (`src/app/not-found.tsx`) presents an oversized `SMTP 550 · HTTP 404` bounce card (`MailX`, `Plane`) with rescue links back to `/` (`Back to home`) and core tools.
   - `BackToTop` (`src/components/back-to-top.tsx`, powered by `useScrollThreshold` + `ScrollAdapter` DI in `src/hooks/use-scroll-threshold.ts`) renders cleanly across every long scrolled page as an xsmall (`size-8`) lower-right emerald-sky-violet circle framed by a dual contrast border (`border-2 border-[#111827] ring-2 ring-white`) and vertical stacked black-and-white `ChevronUp` icons (`StackedDualChevronUp`) so it never blends against light or dark surfaces. It sits in normal flow at the top of the fixed lower-right stack (`fixed right-4 bottom-4 ... flex-col` in `src/components/app-shell.tsx`), directly above the support launchers.
   - `SupportWidgets` (`src/components/support-widgets.tsx`) is the rest of that stack: a Ko-fi launcher (`#00b9fe`, Ko-fi cup icon plus a `Support me` label on wider screens) and a Buy Me a Coffee launcher (`#FFDD00` 64px circle with the official cup icon), both with hover tooltips. Each opens a `Sheet` panel anchored above the stack (full-width bottom sheet on mobile) titled by provider, with an `Open in a new tab` fallback and a close button. The provider's official page loads in an `iframe` only after the click and unloads on close, so no third-party script runs and only `frame-src` lists `ko-fi.com` and `buymeacoffee.com`.
   - Brand & external repo links pair crisp labels with `GitHubIcon` (`src/components/icons/github-icon.tsx`).
   - Legal pages share `LegalPageShell` (`src/components/legal-page-shell.tsx`) with `ToolHero` and cross-navigation pills; `/docs` and `/faq` use `ToolHero` with anchor jump-pills and searchable accordion cards (`FaqAccordion`).

## Interaction & Component Guidelines

- Prefer `shadcn/ui` primitives in `src/components/ui/` (`Button`, `Card`, `Badge`, `Alert`, `Input`, `Breadcrumb`, `Sidebar`, `Tooltip`).
- Never communicate state by color alone, always pair status tints with explicit text labels and `lucide-react` icons.
- Provide actionable recovery in forms (e.g., one-click `"Use suggested"` domain typo correction and explicit loading/disabled states while verifying or awaiting Turnstile tokens).

## December 13, 2026 Changelog Checkpoint (v0.2.1)

- The footer release number and the changelog hero version come from the latest published release. The footer number and the Changelog resource link both open `/changelog`.
- Keep the newest release at the top with its version, date, and Current Release badge. Use the existing themed section badges and semantic bullet lists for the details, with stable version anchors for direct links from the feeds.
- The yellow **Subscribe to this feed** pill opens `/changelog/rss`. The feed mirrors the page’s release sections and bullets in full.

<h2>December 23, 2026 · Tool discovery and release history</h2>

<ul>
  <li><strong>Homepage.</strong> Place Recently used above the filters only when history exists. Show up to three links, newest first, in one row on wide layouts and stacked on phones. Keep Clear beside the heading.</li>
  <li><strong>Task filters.</strong> Pair All tools with Verify, Diagnose, Generate, Extract and Test. Use the same order in the sidebar. Lay out six controls in one row or two rows of three. Preserve the query when switching tasks and announce the result count.</li>
  <li><strong>Tool finder.</strong> Keep a search icon in the compact header and show the platform shortcut when space allows. Highlight one result with a tinted row and arrow. Return focus on dismissal. Use the shared wizard hat for sample actions and New Features badges.</li>
  <li><strong>Release history.</strong> Keep one Current Release marker on the newest card. Use readable section labels and real HTML lists. The footer version and Changelog link lead to the history, with one yellow Subscribe to this feed pill above the cards.</li>
</ul>
