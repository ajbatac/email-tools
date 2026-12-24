import type { BoardAction, FeatureRequest } from "./board";

export type Query = (
  sql: string,
  ...args: (string | number)[]
) => Promise<Record<string, unknown>[]>;

export async function listRequests(query: Query, viewer: string) {
  const rows = await query(
    `SELECT r.id,r.title,r.details,r.published,
     (SELECT count(*) FROM feature_votes WHERE request_id=r.id) votes,
     EXISTS(SELECT 1 FROM feature_votes WHERE request_id=r.id AND voter=?) voted
     FROM feature_requests r WHERE r.published=1 OR r.author=? ORDER BY r.id`,
    viewer,
    viewer,
  );
  return rows.map((row): FeatureRequest => ({
    id: Number(row.id),
    title: String(row.title),
    details: String(row.details),
    published: Boolean(row.published),
    votes: Number(row.votes),
    voted: Boolean(row.voted),
  }));
}

export async function applyAction(
  query: Query,
  viewer: string,
  action: BoardAction,
) {
  if (action.action === "suggest") {
    const rows = await query(
      "INSERT INTO feature_requests (title,details,author) VALUES (?,?,?) ON CONFLICT(title) DO NOTHING RETURNING id",
      action.title,
      action.details,
      viewer,
    );
    if (!rows.length)
      return "That title has already been suggested. Search for a matching request or choose a more specific title.";
    return;
  }
  // The unique key makes retries idempotent even when two tabs vote together.
  if (action.voted) {
    await query(
      `INSERT OR IGNORE INTO feature_votes(request_id,voter)
      SELECT id,? FROM feature_requests WHERE id=? AND published=1`,
      viewer,
      action.id,
    );
  } else {
    await query(
      "DELETE FROM feature_votes WHERE request_id=? AND voter=?",
      action.id,
      viewer,
    );
  }
}
