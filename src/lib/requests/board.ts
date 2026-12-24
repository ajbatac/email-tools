export interface FeatureRequest {
  id: number;
  title: string;
  details: string;
  published: boolean;
  votes: number;
  voted: boolean;
}

export function validKey(value: string | null): value is string {
  return (
    !!value &&
    /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(
      value,
    )
  );
}

export const limits = { title: [6, 100], details: [12, 600] } as const;

export type BoardAction =
  | { action: "suggest"; title: string; details: string }
  | { action: "vote"; id: number; voted: boolean };

export function validateAction(input: unknown): BoardAction | string {
  if (!input || typeof input !== "object" || !("action" in input))
    return "Invalid request.";
  if (
    input.action === "vote" &&
    "id" in input &&
    typeof input.id === "number" &&
    Number.isSafeInteger(input.id) &&
    input.id > 0 &&
    "voted" in input &&
    typeof input.voted === "boolean"
  ) {
    return { action: "vote", id: input.id, voted: input.voted };
  }
  if (
    input.action !== "suggest" ||
    !("title" in input) ||
    !("details" in input) ||
    typeof input.title !== "string" ||
    typeof input.details !== "string"
  )
    return "Invalid request.";
  const title = input.title.trim().replace(/\s+/g, " ");
  const details = input.details.trim().replace(/\s+/g, " ");
  for (const [field, text] of [
    ["title", title],
    ["details", details],
  ] as const) {
    const [min, max] = limits[field];
    if (text.length < min || text.length > max)
      return `Use ${min} to ${max} characters for the ${field}.`;
    if (/@|https?:\/\/|www\.|[\u0000-\u0008\u000e-\u001f]/i.test(text))
      return "Remove email addresses, links and control characters before submitting.";
  }
  return { action: "suggest", title, details };
}

export function filterBoard(
  items: FeatureRequest[],
  search: string,
  mine: boolean,
  newest: boolean,
) {
  const terms = search.trim().toLowerCase().split(/\s+/);
  return items
    .filter((item) => {
      if (mine && !item.voted) return false;
      const text = (item.title + " " + item.details).toLowerCase();
      return terms.every((term) => text.includes(term));
    })
    .sort((a, b) => (newest ? b.id - a.id : b.votes - a.votes || a.id - b.id));
}
