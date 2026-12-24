import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

const require = createRequire(import.meta.url);
const { TOOL_ITEMS, TOOL_GROUPS, searchTools, isNavItemActive } =
  require("../../config/navigation.ts") as typeof import("../../config/navigation");

function matches(query: string): string[] {
  return searchTools(query).map((tool) => tool.href);
}

test("blank searches preserve tool order and exclude the homepage", () => {
  assert.deepEqual(searchTools("  "), TOOL_ITEMS);
  assert.ok(!matches("").includes("/"));
  for (const tool of TOOL_ITEMS) {
    assert.ok(matches(tool.title).includes(tool.href), tool.title);
  }
});

test("search matches task phrases for every tool", () => {
  const tasks = {
    "verify addresses": "/email-validator",
    "spam score": "/spam-checker",
    "business names": "/email-generator",
    "receive verification code": "/temp-mail",
    "guess addresses": "/email-permutator",
    "create email link": "/mailto-generator",
    "remove duplicates": "/email-extractor",
    "trace delivery delays": "/email-header-analyzer",
  };
  for (const [task, href] of Object.entries(tasks)) {
    assert.deepEqual(matches(task), [href], task);
  }
});

test("description words match across case, punctuation, order and prefixes", () => {
  assert.deepEqual(matches("  LOOKup,   mx "), ["/email-validator"]);
  assert.deepEqual(matches("DMARC"), [
    "/spam-checker",
    "/email-header-analyzer",
  ]);
  assert.deepEqual(matches("HEA analy"), ["/email-header-analyzer"]);
  assert.deepEqual(matches("OTP unrelated"), []);
  assert.deepEqual(matches("!!!"), []);
});

test("every tool appears in exactly one nonempty task group", () => {
  const grouped = TOOL_GROUPS.flatMap(({ items }) =>
    items.map(({ href }) => href),
  );
  assert.deepEqual(grouped.sort(), matches("").sort());
  assert.equal(new Set(grouped).size, grouped.length);
  for (const { task, items } of TOOL_GROUPS) {
    assert.ok(items.length > 0);
    assert.deepEqual(searchTools("", task), items);
    assert.deepEqual(searchTools(task), items);
  }
});

test("task filters intersect keyword matches and preserve the full list", () => {
  assert.deepEqual(
    searchTools("DMARC", "Test").map((tool) => tool.href),
    ["/spam-checker"],
  );
  assert.deepEqual(
    searchTools("DMARC", "Diagnose").map((tool) => tool.href),
    ["/email-header-analyzer"],
  );
  assert.deepEqual(searchTools("OTP", "Generate"), []);
  assert.equal(matches("OTP").length, 1);
});

test("sidebar active state respects nested paths and route boundaries", () => {
  const spam = searchTools("spam")[0];
  assert.ok(isNavItemActive(spam, "/spam-checker/report/example"));
  assert.ok(!isNavItemActive(spam, "/spam-checker-other"));
});

test("every listed tool has processing and retention information", () => {
  const { TOOL_PRIVACY } =
    require("../../config/tool-privacy.ts") as typeof import("../../config/tool-privacy");
  assert.deepEqual(
    Object.keys(TOOL_PRIVACY).sort(),
    TOOL_ITEMS.map((tool) => tool.href).sort(),
  );
  for (const { label, short, detail } of Object.values(TOOL_PRIVACY)) {
    assert.ok(label && short && detail);
  }
  assert.match(TOOL_PRIVACY["/spam-checker"].detail, /7 days/);
  assert.match(TOOL_PRIVACY["/temp-mail"].detail, /30 minutes/);
});

test("guided transfers are single use, replaceable and expire after one minute", (t) => {
  const { createHandoff } =
    require("../tool-handoff.ts") as typeof import("../tool-handoff");
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const queue = createHandoff<string>();
  queue.put("first");
  queue.put("second");
  assert.equal(queue.take(), "second");
  assert.equal(queue.take(), undefined);
  queue.put("expired");
  t.mock.timers.tick(60_000);
  assert.equal(queue.take(), undefined);
});

const { demos } =
  require("../../config/tool-demos.ts") as typeof import("../../config/tool-demos");

test("every tool has two distinct demo options using only reserved domains", () => {
  assert.deepEqual(
    Object.keys(demos).sort(),
    TOOL_ITEMS.map((tool) => tool.href).sort(),
  );
  for (const { examples } of Object.values(demos)) {
    assert.equal(new Set(examples.map((item) => item.label)).size, 2);
    for (const { input } of examples) {
      assert.ok(input.trim());
      for (const match of input.matchAll(/@([\w.-]+)/g)) {
        assert.match(match[1], /^example\.(com|org)$/);
      }
    }
  }
});

test("only server verification and spam scoring use simulated demo verdicts", () => {
  for (const [path, { examples }] of Object.entries(demos)) {
    const simulated = path === "/email-validator" || path === "/spam-checker";
    for (const { result } of examples) {
      assert.equal(
        Boolean(result?.headline && result.lines.length),
        simulated,
        path,
      );
    }
  }
});
