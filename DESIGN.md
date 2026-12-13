# Design System & UI Architecture

## Overview

**Email Tools** uses a clean, utility-first workspace aesthetic built on `shadcn/ui` (`base-nova` style, neutral palette) and Tailwind CSS v4. The interface prioritizes scannability, clear status hierarchy, and consistent navigation across tools.

## Typography

- **Primary Sans (`--font-sans` / `--font-heading`)**: `Geist` (`next/font/google`, Latin subset), applied at root via `font-sans`.
- **Monospace**: Standard Tailwind `font-mono` for email addresses, MX hostnames, SMTP response codes, environment variable keys, and keyboard shortcuts (`⌘B`).
- **Scale**:
  - Page title (`h1`): `text-2xl font-semibold tracking-tight`
  - Section / card title: `text-base font-medium leading-snug`
  - Body / descriptions: `text-sm` (`text-muted-foreground` for secondary copy)
  - Meta / footer / badges: `text-xs`

## Color Tokens

Tokens are defined in `src/app/globals.css` using OKLCH CSS variables for light (`:root`) and dark (`.dark`) themes:

- **Surfaces**: `--background`, `--card`, `--popover`, `--sidebar`
- **Ink**: `--foreground`, `--card-foreground`, `--muted-foreground`, `--sidebar-foreground`
- **Accents & Borders**: `--primary`, `--secondary`, `--muted`, `--accent`, `--border`, `--input`, `--ring`
- **Radius Scale**: Base `--radius: 0.625rem` with derived `--radius-sm` through `--radius-4xl`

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

## Brand & Layout Structure

- **Brand Logo**: `BRAND_LOGO_URL` in `src/lib/site-config.ts` (`https://www.emailsig.website/images/email-sig-logo.png`, `714×706` square PNG), rendered in both `AppSidebar` (`32×32`) and `SiteHeader` (`22×22`) using `next/image`.

The global shell (`src/components/app-shell.tsx`) is shared across every route:

1. **Left Sidebar (`AppSidebar`)**:
   - Collapsible icon rail (`collapsible="icon"`, shortcut `⌘B`, drag/click `SidebarRail`, mobile `Sheet` drawer).
   - Brand lockup (brand logo + `Email Tools` / `Workspace`) in `SidebarHeader`.
   - Navigation links driven by `NAV_ITEMS` (`Main` first, followed by individual tools).
2. **Global Header (`SiteHeader`)**:
   - Sticky top bar (`h-14`) inside `SidebarInset` with translucent backdrop blur.
   - Left: `SidebarTrigger`, vertical `Separator`, and dynamic `Breadcrumb` (brand logo + `Email Tools` → active route title).
   - Right: External `GitHub` repository link.
3. **Right Content Area**:
   - Flexible main region (`flex-1 p-6`) centering tool containers (`max-w-4xl` / `max-w-5xl`).
   - Uses `Card` sections for primary inputs, summaries, and itemized diagnostic rows.
4. **Global Footer (`SiteFooter`)**:
   - Anchored at the bottom of `SidebarInset` with a subtle top border and responsive row displaying `Email Tools`, `MIT License`, and `Source on GitHub`.

## Interaction & Component Guidelines

- Prefer `shadcn/ui` primitives in `src/components/ui/` (`Button`, `Card`, `Badge`, `Alert`, `Input`, `Breadcrumb`, `Sidebar`, `Tooltip`).
- Never communicate state by color alone — pair status tints with explicit text labels and `lucide-react` icons.
- Provide actionable recovery in forms (e.g., one-click `"Use suggested"` domain typo correction and explicit loading/disabled states while verifying or awaiting Turnstile tokens).
