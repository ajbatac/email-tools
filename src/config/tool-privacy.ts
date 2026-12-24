export const TOOL_PRIVACY = {
  "/email-validator": {
    label: "Server check",
    short: "Server",
    detail:
      "Imported files stay in your browser. Verification sends addresses to the server for domain and mailbox checks. Results are cached for up to 24 hours.",
  },
  "/spam-checker": {
    label: "Stored for 7 days",
    short: "Stored 7d",
    detail:
      "Opening the tool creates a test address. The server analyzes incoming or pasted messages. Anyone with the report link can see the results and headers for up to 7 days.",
  },
  "/email-generator": {
    label: "Optional server lookup",
    short: "Hybrid",
    detail:
      "Names are generated on this device. Check Domain sends the domain field to the server for a registry lookup. Results are cached for 15 minutes.",
  },
  "/temp-mail": {
    label: "Stored for 30 minutes",
    short: "Stored 30m",
    detail:
      "Opening the tool creates a server inbox. Its address, messages and verification codes expire 30 minutes after creation.",
  },
  "/email-permutator": {
    label: "Browser only",
    short: "Local",
    detail:
      "Addresses are generated locally. Verify These queues them in this tab. Only Verify All sends the queue to the Validator server.",
  },
  "/mailto-generator": {
    label: "Browser only",
    short: "Local",
    detail:
      "Links are built on your device. Testing a link opens your email app. Anyone with the link can read its recipients, including BCC, subject and body.",
  },
  "/email-extractor": {
    label: "Browser only",
    short: "Local",
    detail:
      "Files and text stay in your browser. Review in Validator moves only the extracted addresses within this tab. Verify All sends them to the server.",
  },
  "/email-header-analyzer": {
    label: "Optional server lookup",
    short: "Hybrid",
    detail:
      "Headers are parsed locally. The optional location lookup sends hop IP addresses to the server. Public IP results are cached for up to 24 hours.",
  },
} as const;

export type ToolPath = keyof typeof TOOL_PRIVACY;
