import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

import type * as ExtractorModule from "../extractor";

const require = createRequire(import.meta.url);
const { extractAndFilterEmails, formatExtractedEmails } = require(
  "../extractor.ts",
) as typeof ExtractorModule;

const MESSY_TEXT = `
  <a href="mailto:Alice@Acme.com?subject=Hi">Alice</a>
  &lt;bob.jones@gmail.com&gt;, alice@acme.com;
  noreply@acme.com, support+vip@company.io,
  <img src="banner@2x.png" />
  "Carol Lee" <carol@startup.io>
  bob.jones@gmail.com
`;

test("extractAndFilterEmails harvests from messy HTML/text, ignores assets, deduplicates, and sorts", () => {
  const result = extractAndFilterEmails(MESSY_TEXT, {
    deduplicate: true,
    sortAlphabetically: true,
    lowercaseAll: true,
    excludeRoleAccounts: true,
    domainFilterMode: "none",
    domainFilterList: "",
  });

  assert.equal(result.totalRawMatches, 7);
  assert.equal(result.duplicatesRemoved, 2);
  assert.equal(result.roleExcludedCount, 2);
  assert.deepEqual(result.emails, [
    "alice@acme.com",
    "bob.jones@gmail.com",
    "carol@startup.io",
  ]);
  assert.equal(result.topDomains.length, 3);
});

test("domain filter supports both exclude and include modes", () => {
  const baseOptions = {
    deduplicate: true,
    sortAlphabetically: true,
    lowercaseAll: true,
    excludeRoleAccounts: true,
  };

  const b2bOnly = extractAndFilterEmails(MESSY_TEXT, {
    ...baseOptions,
    domainFilterMode: "exclude",
    domainFilterList: "@gmail.com, yahoo.com",
  });
  assert.deepEqual(b2bOnly.emails, ["alice@acme.com", "carol@startup.io"]);
  assert.equal(b2bOnly.domainFilteredCount, 1);

  const gmailOnly = extractAndFilterEmails(MESSY_TEXT, {
    ...baseOptions,
    domainFilterMode: "include",
    domainFilterList: "gmail.com",
  });
  assert.deepEqual(gmailOnly.emails, ["bob.jones@gmail.com"]);
  assert.equal(gmailOnly.domainFilteredCount, 2);
});

test("formatExtractedEmails supports comma, semicolon (Outlook), newline, and CSV", () => {
  const list = ["a@one.com", "b@two.com"];
  assert.equal(formatExtractedEmails(list, "comma"), "a@one.com, b@two.com");
  assert.equal(formatExtractedEmails(list, "semicolon"), "a@one.com; b@two.com");
  assert.equal(formatExtractedEmails(list, "newline"), "a@one.com\nb@two.com");
  assert.equal(formatExtractedEmails(list, "csv"), "email\na@one.com\nb@two.com");
});
