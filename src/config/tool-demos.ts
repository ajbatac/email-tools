import type { ToolPath } from "./tool-privacy";

export interface DemoExample {
  label: string;
  input: string;
  result?: { headline: string; lines: string[] };
}

interface Demo {
  field: string;
  hint: string;
  examples: [DemoExample, DemoExample];
}

function headers(delayed: boolean) {
  return [
    "From: Dispatch <news@example.com>",
    "Subject: Your weekly update",
    `Received: from relay.example.com by inbox.example.org; Thu, 24 Dec 2026 10:${delayed ? "04:30" : "00:02"} +0000`,
    "Received: from mail.example.com by relay.example.com; Thu, 24 Dec 2026 10:00:00 +0000",
    `Authentication-Results: inbox.example.org; spf=${delayed ? "fail" : "pass"} smtp.mailfrom=example.com; dkim=pass header.d=example.com`,
  ].join("\n");
}

export const demos: Record<ToolPath, Demo> = {
  "/email-validator": {
    field: "Sample address",
    hint: "Compare two simulated checks. A mail server can accept an address without confirming an individual inbox.",
    examples: [
      {
        label: "Accepted",
        input: "marin@example.com",
        result: {
          headline: "Valid",
          lines: [
            "Address format passed and the domain has a mail server.",
            "The sample server accepted this recipient and rejected an unrelated address.",
          ],
        },
      },
      {
        label: "Catch-all",
        input: "team@example.org",
        result: {
          headline: "Risky",
          lines: [
            "The domain accepts every recipient, even a made-up address.",
            "Confirm the address with the recipient before relying on it.",
          ],
        },
      },
    ],
  },
  "/spam-checker": {
    field: "Sample message",
    hint: "Compare simulated reports for two versions of a newsletter. No email is sent or received.",
    examples: [
      {
        label: "Flagged",
        input: "Subject: ACT NOW!!!\nClaim your prize. Limited time offer!",
        result: {
          headline: "5.2 / 10 · Poor",
          lines: [
            "The sender failed SPF and DMARC in this example.",
            "Use an authorized sender and replace the all-caps subject with a specific offer.",
          ],
        },
      },
      {
        label: "Revised",
        input:
          "Subject: Your member discount\nSave 10% on your next workshop through Friday.",
        result: {
          headline: "9.5 / 10 · Excellent",
          lines: [
            "SPF, DKIM and DMARC passed in this example.",
            "The subject describes the offer clearly. A high score cannot guarantee inbox placement.",
          ],
        },
      },
    ],
  },
  "/temp-mail": {
    field: "Message to demo@example.com",
    hint: "Try changing the code in this sample message. No live inbox is created by this demo.",
    examples: [
      {
        label: "Sign-in",
        input:
          "Your one-time verification code is 482613. It expires in ten minutes.",
      },
      {
        label: "Welcome",
        input: "Welcome to the workshop. Your seat is confirmed.",
      },
    ],
  },
  "/email-generator": {
    field: "First and last name",
    hint: "Edit the name for personal addresses or switch to shared support aliases. No domain lookup runs.",
    examples: [
      { label: "Personal", input: "Marin Chen" },
      { label: "Support team", input: "Ari Rivera" },
    ],
  },
  "/email-permutator": {
    field: "First and last name",
    hint: "Compare address patterns with and without the middle initial J. The patterns are unverified guesses.",
    examples: [
      { label: "Two names", input: "Sam Taylor" },
      { label: "With initial", input: "Sam Taylor" },
    ],
  },
  "/mailto-generator": {
    field: "Subject line",
    hint: "Change the subject to see how punctuation and spaces appear in a link. Your email app stays closed.",
    examples: [
      { label: "Support", input: "Help with order #42" },
      { label: "Sales", input: "Plans & pricing?" },
    ],
  },
  "/email-extractor": {
    field: "Text to clean",
    hint: "Edit the list to see duplicate and role address filtering. Results stay in this demo.",
    examples: [
      {
        label: "Duplicates",
        input: "Ari <ari@example.com>, sam@example.org\nARI@example.com",
      },
      {
        label: "Role accounts",
        input: "Help <support@example.com>\nsam@example.org, info@example.org",
      },
    ],
  },
  "/email-header-analyzer": {
    field: "Message headers",
    hint: "Compare the time between mail servers and the reported authentication checks. Location lookups stay off.",
    examples: [
      { label: "Delayed", input: headers(true) },
      { label: "Quick", input: headers(false) },
    ],
  },
};
