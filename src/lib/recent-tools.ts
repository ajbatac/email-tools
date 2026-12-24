const LIMIT = 3;

// Only exact registry IDs may enter history, including when reading old data.
export function savedToolIds(
  raw: string | null,
  allowed: readonly string[],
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
  if (Array.isArray(saved)) {
    for (const id of saved) {
      if (typeof id === "string" && allowed.includes(id)) ids.add(id);
    }
  }
  return [...ids];
}

export function recentToolIds(raw: string | null, allowed: readonly string[], opened?: string) {
  const ids = savedToolIds(raw, allowed);
  if (opened && allowed.includes(opened)) {
    return [opened, ...ids.filter((id) => id !== opened)].slice(0, LIMIT);
  }
  return ids.slice(0, LIMIT);
}
