import type { ToolPath } from "../config/tool-privacy";

const services = {
  "/email-validator": [
    "Email verification",
    "You can still prepare a list in Extractor.",
  ],
  "/spam-checker": [
    "Spam testing",
    "You can still inspect headers in Header Analyzer.",
  ],
  "/email-generator": ["Domain lookup", "Name generation still works locally."],
  "/email-header-analyzer": [
    "Location lookup",
    "Header analysis still works locally.",
  ],
  "/temp-mail": [
    "Temporary mail",
    "Wait for a working inbox before requesting a code.",
  ],
} satisfies Partial<Record<ToolPath, [string, string]>>;

export type Service = keyof typeof services;
export type Condition = "outage" | "limited" | "mailbox" | "scoring";
export type Status = Partial<Record<Service, Condition>>;
export type Signal = Condition | "offline" | "unknown" | "failed" | "throttled";

export function isService(path: string): path is Service {
  return Object.hasOwn(services, path);
}

export function configuredStatus(options: {
  validatorReady: boolean;
  mailboxLimited: boolean;
  scoringEnabled: boolean;
  outages?: string;
  limited?: string;
}): Status {
  const status: Status = {};
  if (options.mailboxLimited) status["/email-validator"] = "mailbox";
  if (!options.scoringEnabled) status["/spam-checker"] = "scoring";
  for (const [condition, list] of [
    ["limited", options.limited],
    ["outage", options.outages],
  ] as const) {
    for (const name of list?.split(",") ?? []) {
      const path = "/" + name.trim().replace(/^\//, "");
      if (isService(path)) status[path] = condition;
    }
  }
  if (!options.validatorReady) status["/email-validator"] = "outage";
  return status;
}

export function serviceMessage(path: Service, signal: Signal) {
  const [name, fallback] = services[path];
  switch (signal) {
    case "offline":
      return `You’re offline. ${name} needs a connection. ${fallback}`;
    case "outage":
      return `${name} is temporarily unavailable. ${fallback}`;
    case "limited":
      return `${name} may be slow or incomplete. ${fallback}`;
    case "failed":
      return `${name} failed on the last request. Try again shortly. ${fallback}`;
    case "throttled":
      return `${name} has reached its request limit. Wait before retrying.`;
    case "unknown":
      return `Unable to check the status of ${name.toLowerCase()}. You can still try it.`;
    case "mailbox":
      return "Mailbox checks are limited. Address format and domain checks still run, but delivery may remain unconfirmed.";
    case "scoring":
      return "SpamAssassin scoring is unavailable. Authentication and message content checks still run.";
  }
}
