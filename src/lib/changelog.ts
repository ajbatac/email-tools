export interface ChangelogSection {
  heading: "New Features" | "Improvements" | "Security & Fixes";
  items: string[];
}

export interface ChangelogRelease {
  version: string;
  date: string;
  isoDate: string;
  title: string;
  sections: ChangelogSection[];
}

const DEFAULT_SITE_URL = "https://tools.emailsig.website";

/**
 * Append-only public release history shown on /changelog and /changelog/rss.
 * Keep entries non-technical: omit internal file paths, filenames, and symbol names.
 */
export const CHANGELOG_RELEASES: ChangelogRelease[] = [
  {
    version: "0.2.10",
    date: "December 24, 2026",
    isoDate: "2026-12-24T18:09:00-06:00",
    title: "Download a Detailed Email Verification Report",
    sections: [
      {
        heading: "New Features",
        items: [
          "Save a spreadsheet with each address, its verdict, the reason, any suggested correction and the original check time in UTC.",
          "Download all results or filter by verdict first. You can still export just the addresses.",
        ],
      },
    ],
  },
  {
    version: "0.2.9",
    date: "December 24, 2026",
    isoDate: "2026-12-24T15:43:00-06:00",
    title: "Preview Spreadsheet Addresses Before Checking Them",
    sections: [
      {
        heading: "New Features",
        items: [
          "Import a column from a CSV, tab-separated file or Excel workbook in Email Validator’s Bulk tab.",
          "Choose a worksheet and column, adjust the header setting and see how many addresses are new, repeated or skipped.",
          "Add new addresses to your existing list without uploading your file. Choose Verify All when you’re ready to send the addresses for checking.",
        ],
      },
    ],
  },
  {
    version: "0.2.8",
    date: "December 24, 2026",
    isoDate: "2026-12-24T11:16:00-06:00",
    title: "Paste a List Into Email Validator",
    sections: [
      {
        heading: "New Features",
        items: [
          "Switch between Single and Bulk without losing your drafts. Paste a list directly or bring addresses from Email Extractor or Email Permutator.",
          "See how many unique entries and duplicates you have before you choose Verify All.",
          "Inspect individual results without replacing the address in the Single tab.",
        ],
      },
      {
        heading: "Security & Fixes",
        items: [
          "Lists over 150 unique addresses now show how many to remove. No entries are silently dropped.",
        ],
      },
    ],
  },
  {
    version: "0.2.7",
    date: "December 24, 2026",
    isoDate: "2026-12-24T11:09:00-06:00",
    title: "Vote on Feature Requests",
    sections: [
      {
        heading: "New Features",
        items: [
          "Search feature ideas by title or description and sort them by popularity or newest first.",
          "Vote without signing up. Choose My votes to find the ideas you support and select a vote again to remove it.",
          "Suggest an idea for review and see it in the same browser while it awaits approval.",
        ],
      },
    ],
  },
  {
    version: "0.2.6",
    date: "December 24, 2026",
    isoDate: "2026-12-24T10:04:00-06:00",
    title: "Try Every Tool With Sample Data",
    sections: [
      {
        heading: "New Features",
        items: [
          "Choose Try demo on the homepage or any tool page to explore two examples without entering personal information.",
          "Edit sample inputs in six tools and see the results on your device. Compare simulated reports in Email Validator and Spam Checker without sending an email.",
          "Close the demo to clear your edits and return to your work.",
        ],
      },
    ],
  },
  {
    version: "0.2.5",
    date: "December 24, 2026",
    isoDate: "2026-12-24T09:52:00-06:00",
    title: "Service Notices Before You Start",
    sections: [
      {
        heading: "New Features",
        items: [
          "The homepage and tool pages flag known outages, limited checks and connection problems before you start.",
          "Notices explain what still works. For example, you can keep analyzing email headers when location lookups are unavailable.",
        ],
      },
      {
        heading: "Security & Fixes",
        items: [
          "If Email Validator cannot load its verification settings, you can retry without losing your address or queued list.",
        ],
      },
    ],
  },
  {
    version: "0.2.4",
    date: "December 23, 2026",
    isoDate: "2026-12-23T22:30:00-06:00",
    title: "Favorites, Guided Workflows and Privacy Labels",
    sections: [
      {
        heading: "New Features",
        items: [
          "Star your favorite tools to keep them on the homepage in this browser, even when you clear recent tools.",
          "Clean an email list, review unique addresses before verification and export the results you select.",
          "Follow a spam report into Header Analyzer to trace delivery. Location checks are optional.",
          "See what stays on your device, what goes to a server and how long temporary data is kept before opening a tool.",
        ],
      },
      {
        heading: "Security & Fixes",
        items: [
          "When browser storage is blocked, Email Permutator now passes the full list to Validator without putting addresses in the page link.",
        ],
      },
    ],
  },
  {
    version: "0.2.3",
    date: "December 23, 2026",
    isoDate: "2026-12-23T18:48:00-06:00",
    title: "Search Tips and Recent Tool Privacy",
    sections: [
      {
        heading: "Improvements",
        items: [
          "The overview now explains how to find a tool by describing a task. Try “remove duplicates” to find Email Extractor.",
          "You can narrow a search with a task filter. Choose All tools to widen the results without losing what you typed.",
          "When you use the keyboard shortcut to find a tool, press Escape to return to your unfinished work.",
        ],
      },
      {
        heading: "Security & Fixes",
        items: [
          "The updated guide explains what stays in your recent list. It leaves out email addresses, message contents and private report links.",
          "Choose Clear beside Recently used to remove the list from all open tabs in the same browser.",
        ],
      },
    ],
  },
  {
    version: "0.2.2",
    date: "December 23, 2026",
    isoDate: "2026-12-23T18:40:00-06:00",
    title: "Find and Reopen Email Tools",
    sections: [
      {
        heading: "New Features",
        items: [
          "Search for a tool by name or task, or browse the five task groups on the homepage and in the sidebar.",
          "Press Ctrl+K or ⌘K from any page to find and open a tool with the keyboard.",
          "Reopen your three most recent tools from the homepage. Your browser remembers only the tool names, and you can clear the list at any time.",
        ],
      },
      {
        heading: "Improvements",
        items: [
          "A wizard hat now marks sample actions and new features throughout the site.",
        ],
      },
    ],
  },
  {
    version: "0.2.1",
    date: "December 13, 2026",
    isoDate: "2026-12-13T21:10:56Z",
    title: "More Reliable Email Diagnostics",
    sections: [
      {
        heading: "Improvements",
        items: [
          "Email Header Analyzer can now try backup services when a mail server location lookup is unavailable.",
          "Business Email Name Generator checks domain registries directly when possible, improving the reliability of availability results.",
          "Refreshed the project overview and release guides so it’s easier to find product updates and subscribe to them.",
        ],
      },
      {
        heading: "Security & Fixes",
        items: [
          "Fixed an issue that prevented parts of the site from loading during local development while keeping live site protections in place.",
        ],
      },
    ],
  },
  {
    version: "0.2.0",
    date: "December 13, 2026",
    isoDate: "2026-12-13T15:13:00Z",
    title: "21 Color Themes, Stricter Security Headers, Rate Limits & Public Discovery",
    sections: [
      {
        heading: "New Features",
        items: [
          "Added 21 selectable color theme presets in the top bar, giving users full visual customization across both light and dark modes.",
          "Added a custom bounce-themed 404 error page with direct navigation links back to home and popular email tools.",
          "Added this public Changelog page along with full-text RSS feeds so users and subscribers can track every update.",
          "Published a structured AI assistant discovery guide linked directly from the site footer.",
          "Added an accessible Back to Top button that stands out clearly against light, dark, and colorful themes.",
        ],
      },
      {
        heading: "Improvements",
        items: [
          "Redesigned light-mode theme palettes so surfaces, borders, sidebars, and accent highlights adapt vividly when switching presets.",
          "Removed the decorative circular backdrop behind the sidebar brand logo for a cleaner, crisper header lockup.",
          "Added automatic backup providers for server location lookups and direct domain registry checks so results remain fast and reliable under shared hosting limits.",
          "Expanded Documentation, Frequently Asked Questions, social preview metadata, and static legal pages.",
        ],
      },
      {
        heading: "Security & Fixes",
        items: [
          "Added consistent per-visitor request rate limiting across all interactive lookup, inbox, and diagnostic services.",
          "Enabled Content Security Policy and hardened HTTP security headers sitewide to block unauthorized scripts, object embeds, and framing.",
          "Fixed a runtime dropdown menu grouping issue in the theme selector so opening the palette switcher always works reliably.",
        ],
      },
    ],
  },
  {
    version: "0.1.0",
    date: "December 13, 2026",
    isoDate: "2026-12-13T12:00:00Z",
    title: "Initial Launch of the 8-Tool Email Toolkit",
    sections: [
      {
        heading: "New Features",
        items: [
          "Launched Email Validator for real-time syntax, domain typo, mail server, disposable provider, role account, and batch verification checks.",
          "Launched Spam & Deliverability Checker with temporary seed addresses, authentication audits, blacklist checks, content hygiene scoring, and 7-day shareable reports.",
          "Launched Business Email Name Generator with executive, team alias, and creative suggestions plus live domain availability checks.",
          "Launched Temporary Disposable Email providing instant 30-minute privacy inboxes with script/tracker stripping and automatic OTP code extraction.",
          "Launched Email Permutator generating 30+ corporate patterns across up to three domains with one-click batch validation handoff.",
          "Launched Mailto Link Generator with safe percent-encoding, HTML tags, live mail client testing, and styled email button previews.",
          "Launched Email Extractor to harvest, deduplicate, sort, and domain-filter addresses directly inside your browser from pasted text or dropped files.",
          "Launched Email Header Analyzer with step-by-step delivery timelines, latency bottleneck highlights, authentication summaries, and GeoIP server lookups.",
        ],
      },
      {
        heading: "Improvements",
        items: [
          "Built a cohesive workspace with a collapsible navigation sidebar, vibrant tool heroes, interactive homepage playground, and footer resources.",
          "Included quick-support links alongside clear privacy-first processing boundaries across every tool.",
        ],
      },
    ],
  },
];

export const LATEST_CHANGELOG_RELEASE = CHANGELOG_RELEASES[0];

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Formats the exact bulleted HTML body matching /changelog for RSS <description>
 * so subscribers receive the complete release notes without truncation.
 */
export function buildReleaseDescriptionHtml(release: ChangelogRelease): string {
  const blocks: string[] = [
    `<p><strong>Version ${escapeXml(release.version)} - ${escapeXml(release.date)}: ${escapeXml(release.title)}</strong></p>`,
  ];

  for (const section of release.sections) {
    blocks.push(`<p><strong>${escapeXml(section.heading)}</strong></p>`);
    blocks.push("<ul>");
    for (const item of section.items) {
      blocks.push(`<li>${escapeXml(item)}</li>`);
    }
    blocks.push("</ul>");
  }

  return blocks.join("");
}

/**
 * Generates a validated RSS 2.0 XML document for /changelog/rss and /rss.xml.
 */
export function buildChangelogRssXml(
  baseUrl: string = DEFAULT_SITE_URL,
  selfPath: "/changelog/rss" | "/rss.xml" = "/changelog/rss",
): string {
  const normalizedBase = baseUrl.trim().replace(/\/+$/, "");
  const channelLink = `${normalizedBase}/changelog`;
  const selfUrl = `${normalizedBase}${selfPath}`;
  const latestPubDate = new Date(LATEST_CHANGELOG_RELEASE.isoDate).toUTCString();

  const itemsXml = CHANGELOG_RELEASES.map((release) => {
    const itemUrl = `${channelLink}#v${release.version}`;
    const pubDate = new Date(release.isoDate).toUTCString();
    const descriptionHtml = buildReleaseDescriptionHtml(release);

    return [
      "    <item>",
      `      <title>${escapeXml(`v${release.version} - ${release.title}`)}</title>`,
      `      <link>${escapeXml(itemUrl)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(itemUrl)}</guid>`,
      `      <pubDate>${escapeXml(pubDate)}</pubDate>`,
      `      <description>${escapeXml(descriptionHtml)}</description>`,
      "    </item>",
    ].join("\n");
  }).join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    "    <title>Email Tools Changelog</title>",
    `    <link>${escapeXml(channelLink)}</link>`,
    `    <description>${escapeXml("Release notes, new features, improvements, and security updates for Email Tools by emailsig.website.")}</description>`,
    "    <language>en-us</language>",
    `    <lastBuildDate>${escapeXml(latestPubDate)}</lastBuildDate>`,
    `    <atom:link href="${escapeXml(selfUrl)}" rel="self" type="application/rss+xml" />`,
    itemsXml,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}
