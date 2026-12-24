import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

const require = createRequire(import.meta.url);
const { recentToolIds, savedToolIds } =
  require("../recent-tools.ts") as typeof import("../recent-tools");
const allowed = [
  "/email-validator",
  "/temp-mail",
  "/email-generator",
  "/spam-checker",
];

test("recent tools are unique, newest first and limited to three", () => {
  const saved = JSON.stringify(allowed);
  assert.deepEqual(recentToolIds(saved, allowed, "/temp-mail"), [
    "/temp-mail",
    "/email-validator",
    "/email-generator",
  ]);
  assert.deepEqual(recentToolIds(saved, allowed, "/spam-checker"), [
    "/spam-checker",
    "/email-validator",
    "/temp-mail",
  ]);
});

test("exclude non-tools, input, report identifiers and malformed entries", () => {
  const invalid = [
    "/",
    "/docs",
    "/email-validator?email=test@example.com",
    "/spam-checker/report/private",
    null,
    {},
  ];
  for (const path of invalid) {
    if (typeof path === "string")
      assert.deepEqual(recentToolIds(null, allowed, path), []);
  }
  assert.deepEqual(
    recentToolIds(
      JSON.stringify([...invalid, "/temp-mail", "/temp-mail"]),
      allowed,
    ),
    ["/temp-mail"],
  );
});

test("missing and damaged history recover on a valid visit", () => {
  for (const raw of [null, "bad json", "{}", "null"]) {
    assert.deepEqual(recentToolIds(raw, allowed), []);
    assert.deepEqual(recentToolIds(raw, allowed, "/email-generator"), [
      "/email-generator",
    ]);
  }
});

test("favorites preserve pin order beyond the recent limit and reject unknown paths", () => {
  assert.deepEqual(savedToolIds(JSON.stringify([...allowed, allowed[1], "/docs", "/email-validator?email=private"]),allowed),allowed);
  assert.deepEqual(savedToolIds("broken",allowed),[]);
});
