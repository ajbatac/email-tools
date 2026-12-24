import { strict as assert } from "node:assert";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createRequire } from "node:module";
const load = createRequire(import.meta.url);
const { validateAction, filterBoard, validKey } = load("../requests/board.ts");
const { applyAction, listRequests } = load("../requests/store.ts");

function database(t) {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  const schema = readFileSync(
    new URL("../../../migrations/0001_feature_requests.sql", import.meta.url),
    "utf8",
  );
  db.exec(schema);
  db.exec(schema);
  return async (sql, ...args) => db.prepare(sql).all(...args);
}
const proposal = {
  action: "suggest",
  title: "Improve the search",
  details: "Make it easier to find matching tools.",
};

test("validation normalizes whitespace and rejects private or invalid data", () => {
  assert.equal(validKey(crypto.randomUUID()), true);
  assert.equal(validKey("broken"), false);
  assert.deepEqual(
    validateAction({ ...proposal, title: " Improve   the search " }),
    proposal,
  );
  for (const input of [
    null,
    {},
    { ...proposal, title: "short" },
    { ...proposal, details: "me@example.org" },
    { ...proposal, title: "See https://example.org" },
    { ...proposal, details: "a".repeat(601) },
    { action: "vote", id: 1, voted: "false" },
    { action: "vote", id: -2, voted: true },
  ]) {
    assert.equal(typeof validateAction(input), "string");
  }
});

test("pending proposals stay private and cannot receive votes until published", async (t) => {
  const query = database(t);
  await applyAction(query, "owner", proposal);
  const own = await listRequests(query, "owner");
  const pending = own.find((item) => !item.published);
  assert.equal(pending.title, proposal.title);
  assert.ok(!("author" in pending));
  assert.equal((await listRequests(query, "other")).length, 6);
  assert.match(
    await applyAction(query, "other", {
      ...proposal,
      title: proposal.title.toUpperCase(),
    }),
    /already/,
  );
  await applyAction(query, "owner", {
    action: "vote",
    id: pending.id,
    voted: true,
  });
  await query("UPDATE feature_requests SET published=1 WHERE id=?", pending.id);
  const newest = filterBoard(
    await listRequests(query, "other"),
    "matching SEARCH",
    false,
    true,
  );
  assert.equal(newest.length, 1);
  assert.equal(newest[0].votes, 0);
});

test("repeat votes are idempotent and removal affects only one browser", async (t) => {
  const query = database(t);
  const vote = { action: "vote", id: 3, voted: true };
  await Promise.all(
    ["a", "a", "b"].map((user) => applyAction(query, user, vote)),
  );
  const top = filterBoard(await listRequests(query, "a"), "", true, false);
  assert.equal(top.length, 1);
  assert.equal(top[0].votes, 2);
  assert.equal(top[0].id, 3);
  await applyAction(query, "a", { ...vote, voted: false });
  assert.equal(
    filterBoard(await listRequests(query, "a"), "", true, false).length,
    0,
  );
  assert.equal(
    filterBoard(await listRequests(query, "b"), "", true, false)[0].votes,
    1,
  );
  assert.equal(
    filterBoard(await listRequests(query, ""), "mail", false, true)[0].id,
    5,
  );
});
