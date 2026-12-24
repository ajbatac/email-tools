export const MAX_BATCH_SIZE = 150;

// Use the same identity rule for pasted lists, tool transfers and API requests.
export function prepareBatch(entries: readonly unknown[]) {
  const seen = new Set<string>();
  const emails: string[] = [];
  let duplicates = 0;
  for (const entry of entries) {
    if (typeof entry !== "string") continue;
    const email = entry.trim();
    if (!email) continue;
    const key = email.toLowerCase();
    if (seen.has(key)) {
      duplicates++;
    } else {
      seen.add(key);
      emails.push(email);
    }
  }
  const excess = emails.length - MAX_BATCH_SIZE;
  const limitError =
    excess > 0
      ? `Remove ${excess} unique ${excess === 1 ? "address" : "addresses"} to stay within the ${MAX_BATCH_SIZE}-address limit. Nothing has been verified.`
      : null;
  return { emails, duplicates, limitError };
}

export function parseBatch(text: string) {
  return prepareBatch(text.split(/[\s,;]+/));
}
