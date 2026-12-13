export const CANONICAL_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://tools.emailsig.website"
).replace(/\/+$/, "");

export const CANONICAL_HOSTNAME = new URL(CANONICAL_URL).hostname;
