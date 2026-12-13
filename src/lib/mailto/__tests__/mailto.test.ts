import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

import type * as BuilderModule from "../builder";
import type * as TypesModule from "../types";

const require = createRequire(import.meta.url);
const {
  buildMailtoAnchorHtml,
  buildMailtoStyledButtonHtml,
  buildMailtoUri,
  encodeMailtoParam,
  formatMailtoRecipients,
} = require("../builder.ts") as typeof BuilderModule;
const { DEFAULT_BUTTON_STYLE } = require("../types.ts") as typeof TypesModule;

test("encodeMailtoParam uses %20 for spaces, %0D%0A for newlines, and encodes &, ?, +", () => {
  const encoded = encodeMailtoParam("Q&A + Help?\nLine 2");
  assert.equal(encoded.includes("+"), false);
  assert.ok(encoded.includes("%20"));
  assert.ok(encoded.includes("%26"));
  assert.ok(encoded.includes("%3F"));
  assert.ok(encoded.includes("%2B"));
  assert.ok(encoded.includes("%0D%0A"));
  assert.equal(encoded, "Q%26A%20%2B%20Help%3F%0D%0ALine%202");
});

test("formatMailtoRecipients cleans multi-recipient input", () => {
  assert.equal(
    formatMailtoRecipients("hello@company.com, sales@company.com\nsupport@company.com"),
    "hello@company.com,sales@company.com,support@company.com",
  );
});

test("buildMailtoUri constructs RFC-6068 mailto URI cleanly", () => {
  const uri = buildMailtoUri({
    to: "hello@company.com",
    cc: "team@company.com",
    bcc: "",
    subject: "Pricing & Plans",
    body: "Hi team,\nInterested in Pro+.",
  });

  assert.equal(
    uri,
    "mailto:hello@company.com?cc=team@company.com&subject=Pricing%20%26%20Plans&body=Hi%20team%2C%0D%0AInterested%20in%20Pro%2B.",
  );
});

test("buildMailtoAnchorHtml and buildMailtoStyledButtonHtml escape HTML safely", () => {
  const uri = buildMailtoUri({
    to: "hello@company.com",
    cc: "",
    bcc: "",
    subject: "A & B",
    body: "",
  });

  const anchor = buildMailtoAnchorHtml(uri, "Contact <Us>");
  assert.equal(
    anchor,
    '<a href="mailto:hello@company.com?subject=A%20%26%20B">Contact &lt;Us&gt;</a>',
  );

  const button = buildMailtoStyledButtonHtml(
    uri,
    "Email Support",
    DEFAULT_BUTTON_STYLE,
  );
  assert.match(button, /^<a href="mailto:hello@company\.com\?subject=A%20%26%20B" style="display:inline-block;background-color:#111827;color:#ffffff;/);
  assert.match(button, />Email Support<\/a>$/);
});
