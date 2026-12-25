# Email Tools checklist

Based on the December 23, 2026 audit of [Email Tools](https://tools.emailsig.website), public version v0.2.1.

Start with [Phase 1](#phase-1). The six phases below are suggested milestones. The [backlog](#backlog) preserves all 228 audit IDs, including 51 proposed standalone tools (110–160). Items outside the milestone scope remain optional.

- Tick each backlog item once, after verifying the behavior. Use the phase checklist for acceptance tests.
- Record the PR, test evidence and deferred work under each phase. Verify each phase before starting the next.
- Keep the no-signup flow. Use synthetic messages and addresses for tests. Ask before sending local input to a server.
- Priorities follow the audit. **C** means critical, **H** high, **M** medium and **L** low. Unmarked proposals were unranked.

The audit found 18 static pages and six discovery endpoints responding successfully, with 46 unit tests passing. Interactive browser, live delivery, authenticated provider and donation flows were outside that check. Reproduce source findings before changing behavior.

## Phase 1

**Correctness and privacy · proposed v0.2.2**

Backlog IDs 15, 26, 31–32, 34, 51–52, 72, 174, 185, 200 and 212.

- [ ] **Report permissions.** Separate owner actions from read-only sharing in `src/app/api/spam-checker/reports/[id]/route.ts` and `src/lib/spam-checker/store.ts`. Verify viewers cannot replace a report, retrieve redacted fields or use a revoked link.
- [ ] **Inbox expiry.** In `src/components/temp-mail-tool.tsx`, clear message data, selection, previews and OTPs on timeout, deletion or an expired response. Test an open message and a late poll.
- [ ] **Inbox replacement.** Simulate cancellation, failed allocation and failed deletion. Keep the current inbox usable on allocation failure and explain any cleanup failure.
- [ ] **DNS verdicts.** In `src/lib/email-validator/{dns,verify,cache}.ts`, separate temporary failures from confirmed negatives. Test timeout, retry, missing domain and missing MX. Avoid caching a transient failure as invalid.
- [ ] **Mailbox evidence.** Distinguish acceptance from role, disposable, catch-all and typo flags. Test unknown SMTP with a role address and avoid claiming confirmed delivery.
- [ ] **Reputation scoring.** In `src/lib/spam-checker/{blacklist,scorecard}.ts`, test missing IP, all errors, partial results and confirmed listings. Exclude unavailable checks from possible points and report coverage.
- [ ] **Authentication evidence.** In `auth-audit.ts`, test published DKIM key only, receiver-reported pass and reported failure. Keep DNS configuration distinct from signature verification.
- [ ] **Private handoff.** Disable session storage in a browser test and transfer more than 35 candidates. Confirm no addresses enter URLs and none disappear silently.
- [x] **Batch limits.** Exercise 149, 150 and 151 unique addresses plus duplicates in `src/app/api/email-validator/batch/route.ts`. Reject excess explicitly or show how many remain.
- [ ] **Processing disclosures.** Correct the raw email submission wording. Align Privacy, Cookies, Docs and FAQ with actual RDAP and GeoIP fallbacks, theme storage, session transfer, DNS behavior and retention.
- [ ] **Initial HTML.** Render the Validator heading outside its loading boundary. Confirm one main heading and one brand suffix in the 404 title.
- [ ] **Release consistency.** Reconcile package v0.2.0 with public v0.2.1 or document independent versioning. Check package lock, README and AGENTS guidance.
- [ ] Add regression coverage for the fixes. Complete the [verification checklist](#verification) and record evidence here.

## Phase 2

**Connected workflows · proposed v0.3.0**

Backlog IDs 11–19, 25, 65, 70, 85, 95, 161–162, 171–175, 177, 180–183 and 225.

- [ ] Implement a typed, expiring tab-local transfer with source, count, preview, input limit, explicit approval and cleanup.
- [ ] Verify Extractor and Permutator → Validator → filtered export with duplicates, corrections, retries and cancellation. Reconcile submitted, processed, skipped and exported counts.
- [ ] Test keyboard operation, denied clipboard access, manual copy, screen-reader feedback and narrow screens. Complete verification and record evidence.

## Phase 3

**Domain diagnostics · proposed v0.4.0**

Backlog IDs 50, 105, 110–115, 117, 122, 163–164 and 194.

- [ ] Validate complete, missing, conflicting and temporarily unavailable DNS fixtures. Explain readiness scoring and selector requirements.
- [ ] Test transfers from Name Generator and Header Analyzer. Confirm generated suggestions never change DNS automatically. Complete verification and record evidence.

## Phase 4

**Email development · proposed v0.5.0**

Backlog IDs 33, 82, 98, 134–139, 145–146, 148, 166 and 168.

- [ ] Test multipart, encoded, malformed and oversized sample messages. Verify local previews block scripts and unsolicited remote loads.
- [ ] Verify local parsing and explicit consent before sharing or submitting content. Complete verification and record evidence.

## Phase 5

**List management · proposed v0.6.0**

Backlog IDs 86–87, 92, 94, 96–97, 123–127, 130–131, 170 and 220–221.

- [ ] Confirm deduplication, suppression, merging and splitting preserve expected rows and provenance. Test large files, cancellation and malformed data.
- [ ] Verify local-only import through export without network submissions. Complete verification and record evidence.

## Phase 6

**Productivity and discovery · proposed v0.7.0**

Backlog IDs 01–06, 73, 149–150, 158, 160, 167, 169, 192, 197 and 199.

- [ ] Verify search, shortcuts, favorites, bounce guidance and QR exports on mobile and desktop. Confirm stored preferences exclude personal input.
- [ ] Check roadmap, guides and provider status against available functionality. Complete verification and record evidence.

## Shared engineering work

Use these tasks alongside the affected phase. Preserve different business rules where tools need them.

- [ ] Share browser-safe role prefixes between Extractor and Validator. Test role names with plus tags.
- [ ] Consolidate public, private and reserved IP classification between header parsing and GeoIP.
- [ ] Share clipboard feedback, manual fallback, CSV formatting and downloads across tools.
- [ ] Share rate-limit headers, retry responses and error presentation across API routes.
- [ ] Extract compatible header unfolding and parsing primitives from spam, temporary mail and header analysis.
- [ ] Share expiration calculations and storage adapter contracts while retaining separate retention periods.
- [ ] Reuse one report loader for initial fetch, refresh and polling. Separate input, results and request state in large tool components.
- [ ] Derive counts, common hero metadata and discovery links from `src/config/navigation.ts`.
- [ ] Reuse preference storage safeguards and a single provider and retention reference across documentation.
- [ ] Consolidate imports, size checks and local processing across file-enabled tools.

## Verification

Reuse at each milestone. Record results on the phase or PR, including any checks that could not run.

- [ ] Run `npm test`, `npm run typecheck`, `npm run lint`, `npm run build` and `npm run build:vinext`.
- [ ] Exercise success, empty, error, retry and cancellation paths. For lookups cover primary failure, successful fallback and cache reuse.
- [ ] Check desktop, mobile, keyboard, focus, light and dark modes, loading states and floating controls.
- [ ] Inspect requests, URLs and storage for accidental disclosure. Verify expiration and deletion after refresh.
- [ ] For new routes check navigation, breadcrumbs, metadata, sitemap, robots, documentation, FAQ and `/llms.txt`.
- [ ] For a release preserve all history. Add technical notes to `CHANGELOG.md` and newest-first plain-language entries to `src/lib/changelog.ts` without internal paths, filenames or code symbols.
- [ ] After an authorized release verify the live footer version, changelog, subscription link, both RSS self-links and changed user journeys. Identify fixture-only checks.

## Backlog

### Homepage

- [x] 01 **H** Search tools by name, description and task.
  - Verified locally with 49 passing tests, type checking, lint, Next.js and Vinext builds. Chrome checks covered 320, 390 and 1440 px widths, keyboard navigation, clearing, no matches and dark mode.
- [x] 02 **H** Add a keyboard command palette using Ctrl+K and ⌘K.
  - Verified locally with 49 passing tests, type checking, lint and both production builds. Chrome checks at 320, 390, 768, 820, 1024 and 1440 px covered shortcuts, selection, empty results, dismissal, focus restoration, sidebar interaction and navigation. Touch emulation also passed.
- [x] 03 **H** Group navigation by task, including Verify, Diagnose, Generate, Extract and Test.
  - Verified locally with 52 passing tests, type checking, lint and both production builds. Checked task groups, homepage filtering, palette matches, active links and mobile navigation in Chrome from 320 to 1440 px.
- [x] 04 **M** Keep recently opened tool IDs locally without retaining inputs.
  - Verified locally with 55 passing tests, type checking, lint and both builds. Chrome checks covered three unique tools, reloads, cross-tab updates and clearing, excluded report paths and query strings, blocked history storage and touch navigation at 320–1440 px.
- [x] 05 **M** Let users pin favorite tools.
  - Chrome verified keyboard pinning, persistence after reload, cross-tab removal and independence from recent tools.
- [x] 06 **H** Add guided shortcuts for list cleanup and spam diagnosis.
  - Chrome checked both guides on desktop and at 320 px with synthetic API responses. Verified duplicate removal, the 151-address warning, explicit submission, filtered export and header transfer without a location request.
- [x] 07 **H** Label local processing, server lookups and temporary storage before opening a tool.
  - Verified all eight privacy disclosures at 320 and 1440 px. With session storage blocked, 47 generated addresses transferred without appearing in the URL. All 58 tests, strict lint, type checks and both builds passed.
- [x] 08 **M** Display outages and degraded capabilities where users start a task.
  - Verified with 62 passing tests and Chrome simulations of outages, offline recovery, unavailable status, failed setup and retry, server failures and request limits. Confirmed that direct visits to Extractor make no status request.
- [x] 09 **M** Offer populated demos that require no personal data.
  - Verified 16 examples across all eight homepage cards at 320 px and all eight tool pages in desktop dark mode. Checked keyboard dismissal and focus restoration, reset, draft preservation and no tool API calls from homepage demos. Live tool startup responses were simulated. All 64 tests, strict lint, type checking and both production builds passed.
- [x] 10 **L** Add searchable feature requests and voting.
  - Verified with 67 tests, strict lint, type checking and both production builds. Chrome and local database checks covered search, vote persistence, repeated and simultaneous votes, undo, pending submission privacy, blocked storage, recovery and 320 px layouts.

### Email Validator

- [x] 11 **C** Add Single and Bulk tabs with direct list entry in Validator.
  - Chrome checks covered keyboard switching, 320 px layout, draft retention, tool transfers, explicit verification, retry, inspection, filtered export and clearing. Local API checks used synthetic malformed addresses to exercise the full batch boundaries without external mail lookups.
- [x] 12 **H** Import CSV and spreadsheet columns with a preview.
  - Bulk accepts CSV, TSV and XLSX, with local worksheet, column and header selection. Tested draft preservation, duplicate and skipped counts, and explicit submission in Chrome.
- [x] 13 **H** Export addresses, verdicts, reasons, suggestions and timestamps.
  - Export report saves the current Bulk results as CSV in display order with original UTC check times. Export addresses remains available separately.
- [ ] 14 **H** Export a clean list filtered by user-selected verdicts.
- [ ] 15 **H** Explain the evidence and confidence behind each verdict.
- [ ] 16 **H** Retry only unknown and temporary failures.
- [ ] 17 **H** Show completed and remaining counts and allow cancellation.
- [x] 18 **H** Detect and count duplicates before requesting verification.
  - Verified case-insensitive counts before submission and first-seen order in the request payload. The API rejects more than 150 unique entries without truncating the batch.
- [ ] 19 **H** Require individual approval for suggested bulk typo corrections.
- [ ] 20 **M** Group verification results by provider, domain and failure reason.
- [ ] 21 **M** Let users configure acceptance rules for disposable, role and catch-all addresses.
- [ ] 22 **M** Offer opt-in local verification history with expiration and deletion.
- [ ] 23 **M** Preview original and normalized addresses together.
- [ ] 24 **M** Compare an earlier export with a new verification.
- [ ] 25 **M** Show verification time, cache age and when to retry.

### Spam and deliverability reports

- [ ] 26 **C** Show diagnostic coverage alongside the score and identify unavailable checks.
- [ ] 27 **H** Order remediation steps by impact and effort.
- [ ] 28 **H** Compare two reports and highlight improvements and regressions.
- [ ] 29 **H** Export a client-ready PDF with a redaction preview.
- [ ] 30 **M** Export structured diagnostic JSON.
- [ ] 31 **C** Default to redacted sharing. Preview any disclosed addresses, IPs, subjects and headers.
- [ ] 32 **H** Let owners revoke links and delete reports before expiration.
- [ ] 33 **H** Accept dropped .eml files and disclose server processing before submission.
- [ ] 34 **H** Label authentication evidence from DNS, received headers or independent checks.
- [ ] 35 **H** Inspect unsubscribe headers and visible unsubscribe options.
- [ ] 36 **M** Identify tracking pixels and tracking URLs.
- [ ] 37 **M** Report missing alternative text and reliance on images.
- [ ] 38 **M** Break down message size by HTML, text, embedded resources and attachments.
- [ ] 39 **M** Compare HTML and plain-text parts for missing content.
- [ ] 40 **H** Provide timeout recovery and troubleshooting when a seed message never arrives.

### Business Email Name Generator

- [ ] 41 **H** Import employee rosters from CSV.
- [ ] 42 **H** Flag generated address collisions and suggest alternatives.
- [ ] 43 **H** Support custom naming templates such as {first}.{last}.
- [ ] 44 **M** Compare registration information for multiple candidate domains.
- [ ] 45 **M** Supply departmental alias templates for common teams.
- [ ] 46 **H** Preview accents, hyphens, compound names and non-Latin scripts.
- [ ] 47 **M** Configure length limits, separators, reserved names and collision rules.
- [ ] 48 **M** Plan primary addresses and forwarding aliases together.
- [ ] 49 **M** Export provisioning spreadsheets for IT administrators.
- [ ] 50 **H** Continue from registration lookup into mail DNS readiness checks.

### Temporary Mail

- [ ] 51 **C** Allow immediate inbox deletion without allocating a replacement.
- [ ] 52 **H** Confirm destructive address replacement and handle allocation failures safely.
- [ ] 53 **H** Offer tab-local restoration after refresh only while the inbox is active.
- [ ] 54 **H** Support deletion of individual messages.
- [ ] 55 **M** Offer opt-in arrival notifications without exposing message content by default.
- [ ] 56 **M** Show recent verification codes with senders and quick-copy actions.
- [ ] 57 **M** Search senders, subjects and text locally.
- [ ] 58 **M** Track unread messages for the active session.
- [ ] 59 **M** Warn at five minutes and one minute remaining.
- [ ] 60 **H** Show last successful refresh, connection failures and retry controls.
- [ ] 61 **M** Generate a QR code containing only the receiving address.
- [ ] 62 **M** Add a privacy screen to hide messages and codes.
- [ ] 63 **M** Provide transactional message samples for developers.
- [ ] 64 **H** Reduce inbox polling in hidden tabs and refresh on return.

### Email Permutator

- [ ] 65 **H** Select individual permutations for verification or export.
- [ ] 66 **H** Support organization-specific address patterns.
- [ ] 67 **M** Group patterns by common formats, initials and separators.
- [ ] 68 **M** Preview how punctuation, accents and spaces affect candidates.
- [ ] 69 **M** Flag duplicate and malformed domains before generation.
- [ ] 70 **H** Return verification results to the original candidate list.
- [ ] 71 **M** Export pattern name, domain and address as separate columns.
- [ ] 72 **H** Replace the URL fallback with a private transfer or manual copy that preserves the full list.

### Mailto Link Generator

- [ ] 73 **H** Export the generated mailto link as SVG and PNG QR codes.
- [ ] 74 **H** Decode existing mailto links into editable fields.
- [ ] 75 **H** Add editable recipient chips with validation.
- [ ] 76 **M** Save reusable templates locally with consent.
- [ ] 77 **H** Generate Gmail and Outlook compose links alongside standard mailto links.
- [ ] 78 **H** Check button contrast, readability and label quality.
- [ ] 79 **M** Preview buttons at desktop and mobile sizes.
- [ ] 80 **M** Save reusable brand colors and button styles.
- [ ] 81 **M** Document and support template placeholders.
- [ ] 82 **H** Transfer generated buttons to the parent signature builder with user approval.
- [ ] 83 **H** Warn that BCC addresses embedded in published links remain visible in source.
- [ ] 84 **M** Reset recipients, message and styling together.

### Email Extractor

- [ ] 85 **C** Send selected extracted addresses to Validator only after explicit approval.
- [ ] 86 **H** Process multiple text, CSV, HTML and log files locally.
- [ ] 87 **H** Read selected spreadsheet columns locally.
- [ ] 88 **M** Extract addresses from text-based PDFs on device.
- [ ] 89 **M** Show occurrence counts for repeated addresses.
- [ ] 90 **H** Track source file and line number for each match.
- [ ] 91 **H** Classify personal, business, role and disposable addresses with uncertainty labels.
- [ ] 92 **H** Exclude addresses using a local suppression list.
- [ ] 93 **M** Highlight matches in the original input.
- [ ] 94 **H** Process large files in a worker with progress, cancellation and size guidance.
- [ ] 95 **H** Report unreadable, unsupported and oversized files with recovery steps.
- [ ] 96 **H** Compare lists and display shared, added and removed addresses.
- [ ] 97 **M** Customize export columns for domain, classification, occurrence count and source.

### Email Header Analyzer

- [ ] 98 **H** Extract headers locally from .eml files.
- [ ] 99 **H** Map approximate relay locations after optional enrichment.
- [ ] 100 **H** Visualize hop delays as a waterfall.
- [ ] 101 **H** Export a redacted header summary.
- [ ] 102 **M** Compare successful and failed delivery headers.
- [ ] 103 **H** Explain technical findings in plain language.
- [ ] 104 **M** Search headers by name, domain, IP or value.
- [ ] 105 **H** Explain sender, envelope and signing-domain alignment.
- [ ] 106 **M** Toggle original timestamps, UTC and local time.
- [ ] 107 **H** Explain unexpected sender and reply destinations without asserting intent.
- [ ] 108 **M** Show eligible, queried, unavailable and skipped IPs, including the 15-IP cap.
- [ ] 109 **H** Link detected delays and authentication issues to relevant diagnostics.

### New authentication and deliverability tools

- [ ] 110 **C** **Email DNS Health Checker**, Combine MX, SPF, DKIM selector and DMARC results with transparent scoring and next steps.
- [ ] 111 **C** **SPF Record Checker**, Explain mechanisms, conflicts and lookup usage.
- [ ] 112 **H** **SPF Record Generator**, Build suggestions from approved senders and preview changes.
- [ ] 113 **H** **DKIM Record Checker**, Inspect the supplied domain and selector and explain the published configuration.
- [ ] 114 **C** **DMARC Record Checker**, Explain policy, reporting destinations, alignment and configuration issues.
- [ ] 115 **H** **DMARC Record Generator**, Guide policy creation and staged rollout.
- [ ] 116 **H** **DMARC XML Report Analyzer**, Visualize aggregate sources and outcomes locally.
- [ ] 117 **H** **MX Record Lookup**, Explain provider, priority and configuration status.
- [ ] 118 **M** **Reverse DNS Checker**, Display PTR records and forward confirmation.
- [ ] 119 **M** **BIMI Readiness Checker**, Review brand indicators and dependencies.
- [ ] 120 **M** **MTA-STS Checker**, Review published mail transport policy.
- [ ] 121 **M** **TLS Reporting Checker**, Inspect reporting records and explain configuration.
- [ ] 122 **H** **Email Provider Detector**, Infer likely hosting providers from DNS and label uncertainty.

### New list management tools

- [ ] 123 **C** **Email List Cleaner**, Combine local normalization, deduplication, exclusions and optional verification.
- [ ] 124 **H** **Email List Comparison**, Reuse the Extractor comparison engine for intersections and differences.
- [ ] 125 **H** **Suppression List Manager**, Apply unsubscribed or excluded addresses to local files.
- [ ] 126 **M** **Email List Splitter**, Split files by size or domain.
- [ ] 127 **H** **Email List Merger**, Merge lists while retaining source information.
- [ ] 128 **M** **Email Domain Extractor**, Show unique domains and frequency distributions.
- [ ] 129 **H** **Email Address Formatter**, Convert CSV, newline, semicolon, JSON and contact formats.
- [ ] 130 **H** **Email Anonymizer**, Redact addresses from logs and support documents locally.
- [ ] 131 **M** **Contact File Converter**, Convert CSV and vCard data locally.
- [ ] 132 **M** **Role-Based Email Checker**, Explain shared departmental classifications.
- [ ] 133 **M** **Disposable Email Checker**, Classify single addresses and batches using shared rules.

### New email development tools

- [ ] 134 **C** **HTML Email Preview**, Isolate supplied HTML and preview desktop and mobile layouts.
- [ ] 135 **H** **HTML Email Validator**, Identify problematic markup and styles.
- [ ] 136 **H** **CSS Inliner**, Convert supported embedded styles to inline declarations.
- [ ] 137 **H** **HTML to Plain Text**, Produce readable text with meaningful links.
- [ ] 138 **M** **Plain Text to HTML**, Generate accessible, escaped email markup.
- [ ] 139 **H** **Email Accessibility Checker**, Inspect contrast, labels, headings and alternative text.
- [ ] 140 **H** **Email Dark Mode Preview**, Simulate common transformations and explain limitations.
- [ ] 141 **H** **Email Size Calculator**, Estimate markup, image, attachment and encoded sizes.
- [ ] 142 **M** **Email Button Generator**, Generate reusable calls to action beyond mailto links.
- [ ] 143 **H** **Preheader Generator**, Build and preview inbox preview text.
- [ ] 144 **H** **Email Link Inspector**, List destinations and highlight missing or inconsistent links.
- [ ] 145 **C** **EML File Viewer**, Inspect messages, headers and attachment metadata locally.
- [ ] 146 **H** **MIME Decoder**, Visualize message parts and decode supported transfer encodings.
- [ ] 147 **M** **Email Template Playground**, Edit and preview transactional examples.
- [ ] 148 **H** **Email Signature Tester**, Inspect markup, remote images, spacing and accessibility.

### New productivity tools

- [ ] 149 **H** **Subject Line Tester**, Review length, clarity, punctuation and truncation.
- [ ] 150 **H** **Inbox Preview Generator**, Preview sender, subject and preheader together.
- [ ] 151 **H** **Spam Phrase Highlighter**, Explain flagged phrases in context.
- [ ] 152 **M** **Email Readability Checker**, Assess sentences, paragraphs and reading level.
- [ ] 153 **M** **Email Word Counter**, Count characters, words and paragraphs and estimate reading time.
- [ ] 154 **M** **Email Reply Cleaner**, Remove quoted history and repeated signatures locally.
- [ ] 155 **M** **Professional Email Template Library**, Provide editable business templates.
- [ ] 156 **M** **Out-of-Office Generator**, Build replies from dates and alternate contacts.
- [ ] 157 **L** **Email Closing Generator**, Suggest context-appropriate sign-offs.
- [ ] 158 **H** **Email QR Code Generator**, Reuse QR exports for contacts and prefilled messages.
- [ ] 159 **L** **Email Address Obfuscator**, Offer display formats and explain their limits.
- [ ] 160 **C** **Email Bounce Analyzer**, Interpret failure notices and recommend next steps.

### Cross-tool workflows

- [ ] 161 Extract → Clean → Validate. Preview local cleanup and confirm remote verification.
- [ ] 162 Validate → Correct → Recheck. Recheck only approved corrections.
- [ ] 163 Generate → Check domain → Configure. Preserve the selected domain.
- [ ] 164 Analyze headers → Diagnose authentication. Pass only the chosen domain.
- [ ] 165 Spam check → Fix → Retest. Keep a baseline and compare a new report.
- [ ] 166 Upload EML → Inspect → Diagnose. Reuse one local parse across compatible tools.
- [ ] 167 Build mailto → Generate QR → Export. Retain one shared configuration.
- [ ] 168 Create signature → Preview → Test. Connect to the parent product with consent.
- [ ] 169 Analyze bounce → Check domain → Verify. Route each failure to the appropriate diagnostic.
- [ ] 170 Import contacts → Deduplicate → Export. Keep the entire flow local.

### Global UX and accessibility

- [ ] 171 **H** Standardize tool introductions, inputs, actions, results and related links.
- [ ] 172 **H** Share Copy, Export, Clear and Next Tool actions across results.
- [ ] 173 **H** Add safe sample data to every tool.
- [ ] 174 **H** Attach explicit labels to inputs, starting with Extractor text and domain filters.
- [ ] 175 **H** Announce loading, success, errors and copy outcomes to assistive technology.
- [ ] 176 **M** Add discoverable keyboard shortcuts for running checks, copying and clearing.
- [ ] 177 **H** Provide a keyboard-accessible skip-to-content link.
- [ ] 178 **M** Respect reduced-motion preferences.
- [ ] 179 **M** Offer a high-contrast presentation.
- [ ] 180 **H** Test every color preset in light and dark modes.
- [ ] 181 **H** Keep primary actions accessible on mobile without obscuring content.
- [ ] 182 **H** Preserve input on errors and provide actionable recovery.
- [ ] 183 **H** Confirm or support undo for destructive actions.
- [ ] 184 **H** Let users inspect and clear local preferences and data.
- [ ] 185 **M** Restore sidebar preferences after reload.
- [ ] 186 **M** Standardize skeletons and progress feedback.
- [ ] 187 **M** Share only nonsensitive settings with a preview.
- [ ] 188 **M** Evaluate offline installation for local utilities without caching sensitive input.
- [ ] 189 **M** Introduce localization support and prioritize languages by demand.
- [ ] 190 **H** Collect contextual feedback without including submitted content by default.

### Documentation and resources

- [ ] 191 Write tool-specific help and separate user guides from operator documentation.
- [ ] 192 Search across guides, FAQs and troubleshooting articles.
- [ ] 193 Define MX, DNSBL, PTR, SPF, DKIM, DMARC, MIME and related terms.
- [ ] 194 Publish step-by-step delivery troubleshooting guides.
- [ ] 195 Provide interactive API examples using safe samples.
- [ ] 196 Document supported contracts, errors, limits and authentication in OpenAPI.
- [ ] 197 Publish provider availability and known limitations.
- [ ] 198 Add shareable FAQ anchors and copy-link controls.
- [ ] 199 Publish a roadmap separating planned, active and completed work.
- [ ] 200 Publish a per-tool matrix of processing location, retention and third parties.
- [ ] 201 Filter releases by tool and change type and link to affected tools.
- [ ] 202 Publish a self-hosting configuration and readiness checklist.

### SEO and discovery

- [ ] 203 Explain each tool with original examples, limitations and use cases.
- [ ] 204 Link results and guides to complementary utilities.
- [ ] 205 Audit application, breadcrumb and organization structured data.
- [ ] 206 Create individual branded social previews for tools.
- [ ] 207 Publish substantive landing pages for distinct troubleshooting tasks.
- [ ] 208 Surface relevant FAQ answers on each tool page.
- [ ] 209 Publish sanitized static sample reports.
- [ ] 210 Build a learning center for original email tutorials.
- [ ] 211 Derive discovery entries from the shared tool registry.
- [ ] 212 Test titles, canonical URLs, indexing directives and descriptions.

### Performance and operations

- [ ] 213 **H** Pause unnecessary inbox and pending-report polling in hidden tabs.
- [ ] 214 **H** Respect retry intervals, back off on errors and stop on terminal responses.
- [ ] 215 **H** Cancel obsolete requests on navigation or input changes.
- [ ] 216 **H** Measure lookup failures and provider degradation.
- [ ] 217 **H** Budget expensive DNS, RDAP, GeoIP and SMTP requests across tools.
- [ ] 218 **H** Evaluate consistent rate limiting across Worker instances.
- [ ] 219 **M** Measure cache hits, failures and expiration behavior.
- [ ] 220 **H** Enforce input byte limits and display size guidance before processing.
- [ ] 221 **H** Share Web Worker infrastructure for large local parsing jobs.
- [ ] 222 **M** Set route loading and interaction budgets and measure regressions.
- [ ] 223 **H** Verify retention and deletion across storage providers without logging content.
- [ ] 224 **H** Record error categories without submitted addresses or message bodies.
- [ ] 225 **H** Automate desktop, mobile, keyboard, failure and recovery journeys.
- [ ] 226 **H** Run safe production smoke checks after authorized releases.
- [ ] 227 **H** Monitor Worker requests, storage operations, upstream usage and polling costs.
- [ ] 228 **M** Disable unavailable integrations gracefully and preserve independent local features.
