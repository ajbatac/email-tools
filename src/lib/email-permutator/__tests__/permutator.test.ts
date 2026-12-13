import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

import type * as PermutatorModule from "../permutator";

const require = createRequire(import.meta.url);
const {
  exportPermutationsCsv,
  exportPermutationsNewline,
  generateEmailPermutations,
  MAX_PERMUTATOR_DOMAINS,
  normalizeCorporateDomain,
} = require("../permutator.ts") as typeof PermutatorModule;

test("normalizeCorporateDomain strips protocol, www, paths, and validates domain", () => {
  assert.equal(normalizeCorporateDomain("https://www.Company.com/team"), "company.com");
  assert.equal(normalizeCorporateDomain("alex@acme.io"), "acme.io");
  assert.equal(normalizeCorporateDomain("invalid"), null);
});

test("generateEmailPermutations outputs 30+ unique patterns for first + last", () => {
  const res = generateEmailPermutations({
    firstName: "Alex",
    lastName: "Rivera",
    domains: ["company.com"],
  });

  assert.equal(res.domains.length, 1);
  assert.ok(
    res.permutations.length >= 30,
    `Expected >= 30 patterns, got ${res.permutations.length}`,
  );

  const emails = new Set(res.permutations.map((p) => p.email));
  assert.equal(emails.size, res.permutations.length);
  assert.ok(emails.has("alex@company.com"));
  assert.ok(emails.has("alex.rivera@company.com"));
  assert.ok(emails.has("arivera@company.com"));
  assert.ok(emails.has("alexr@company.com"));
  assert.ok(emails.has("rivera.alex@company.com"));
  assert.ok(emails.has("alex_rivera@company.com"));
});

test("generateEmailPermutations adds middle initial patterns and caps at 3 domains", () => {
  const res = generateEmailPermutations({
    firstName: "José",
    middleInitial: "M",
    lastName: "García",
    domains: ["one.com", "two.io", "three.co", "four.net"],
  });

  assert.equal(MAX_PERMUTATOR_DOMAINS, 3);
  assert.deepEqual(res.domains, ["one.com", "two.io", "three.co"]);
  assert.ok(res.byDomain["one.com"].length >= 40);
  assert.ok(
    res.byDomain["one.com"].some((p) => p.email === "jose.m.garcia@one.com"),
  );
  assert.ok(res.byDomain["two.io"].some((p) => p.email === "jmgarcia@two.io"));
});

test("export helpers format newline list and single-column CSV", () => {
  const list = ["alex@company.com", "alex.rivera@company.com"];
  assert.equal(
    exportPermutationsNewline(list),
    "alex@company.com\nalex.rivera@company.com",
  );
  assert.equal(
    exportPermutationsCsv(list),
    "email\nalex@company.com\nalex.rivera@company.com",
  );
});
