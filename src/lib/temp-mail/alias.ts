import { randomBytes, randomInt } from "node:crypto";

const ADJECTIVES = [
  "amber",
  "bright",
  "calm",
  "cedar",
  "cobalt",
  "coral",
  "crisp",
  "drift",
  "frost",
  "lunar",
  "maple",
  "nimble",
  "orbit",
  "pine",
  "quiet",
  "silver",
  "solar",
  "swift",
  "velvet",
  "vivid",
] as const;

const NOUNS = [
  "breeze",
  "brook",
  "cloud",
  "comet",
  "falcon",
  "finch",
  "fox",
  "hawk",
  "lark",
  "lynx",
  "otter",
  "owl",
  "pebble",
  "reef",
  "ridge",
  "river",
  "seal",
  "spark",
  "wave",
  "wren",
] as const;

export function getTempMailDomain(): string {
  const configured = process.env.TEMP_MAIL_DOMAIN?.trim();
  if (configured) return configured;

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://tools.emailsig.website";
  try {
    return new URL(siteUrl).hostname;
  } catch {
    return "tools.emailsig.website";
  }
}

export function generateTempAlias(): {
  id: string;
  localPart: string;
  domain: string;
  address: string;
} {
  const adj = ADJECTIVES[randomInt(0, ADJECTIVES.length)];
  const noun = NOUNS[randomInt(0, NOUNS.length)];
  const num = randomInt(10, 100);
  const localPart = `${adj}.${noun}${num}`;
  const id = `${localPart}-${randomBytes(3).toString("hex")}`;
  const domain = getTempMailDomain();

  return {
    id,
    localPart,
    domain,
    address: `${localPart}@${domain}`,
  };
}
