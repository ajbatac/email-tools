import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

import type * as LlmsTxtModule from "../llms-txt";

const require = createRequire(import.meta.url);
const { buildLlmsTxt } = require("../llms-txt.ts") as typeof LlmsTxtModule;

test("buildLlmsTxt conforms to the llmstxt.org v2.1 specification", () => {
  const output = buildLlmsTxt("https://tools.emailsig.website");
  const lines = output.split("\n");

  assert.equal(lines[0], "# Email Tools by emailsig.website");
  assert.ok(lines[2].startsWith("> "), "must include blockquote summary");
  assert.ok(
    lines.includes("Base URL: https://tools.emailsig.website/"),
    "must normalize Base URL with a trailing slash",
  );
  assert.doesNotMatch(output, /\u2014/, "must not contain em dashes");

  const requiredHeadings = [
    "## Tools",
    "## Documentation & Reference",
    "## REST APIs",
    "## External Resources",
    "## Optional",
  ];
  for (const heading of requiredHeadings) {
    assert.ok(lines.includes(heading), `missing H2 heading ${heading}`);
  }

  const requiredTargets = [
    "email-validator",
    "spam-checker",
    "email-generator",
    "temp-mail",
    "email-permutator",
    "mailto-generator",
    "email-extractor",
    "email-header-analyzer",
    "docs",
    "faq",
    "terms",
    "privacy",
    "dmca",
    "cookies",
    "disclaimer",
    "ugc-disclaimer",
  ];
  for (const target of requiredTargets) {
    assert.ok(
      output.includes(`(${target})`),
      `expected markdown link target (${target})`,
    );
  }
});

test("buildLlmsTxt strips duplicate trailing slashes on custom Base URL", () => {
  const output = buildLlmsTxt("https://custom.example.com///");
  assert.ok(output.includes("Base URL: https://custom.example.com/"));
});
