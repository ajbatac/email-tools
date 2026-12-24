const LIMIT = 3;

// Only exact registry IDs may enter history, including when reading old data.
export function recentToolIds(
  raw: string | null,
  allowed: readonly string[],
  opened?: string,
) {
  let saved: unknown = [];
  if (raw) {
    try {
      saved = JSON.parse(raw);
    } catch {
      // A damaged list starts fresh on the next visit.
    }
  }
  const ids = new Set<string>();
  if (opened && allowed.includes(opened)) ids.add(opened);
  if (Array.isArray(saved)) {
    for (const id of saved) {
      if (typeof id === "string" && allowed.includes(id)) ids.add(id);
      if (ids.size === LIMIT) break;
    }
  }
  return [...ids];
}
