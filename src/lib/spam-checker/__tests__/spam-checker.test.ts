import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

import type * as ContentHygieneModule from "../content-hygiene";
import type * as ParserModule from "../parser";
import type * as SpamAssassinModule from "../spamassassin";
import type * as StoreModule from "../store";

const require = createRequire(import.meta.url);
const { extractSeedTokenFromAddress, parseRawEmail } = require(
  "../parser.ts",
) as typeof ParserModule;
const { runContentHygieneCheck } = require(
  "../content-hygiene.ts",
) as typeof ContentHygieneModule;
const { runSpamAssassinCheck } = require(
  "../spamassassin.ts",
) as typeof SpamAssassinModule;
const { createPendingReport, getReport, saveReport } = require(
  "../store.ts",
) as typeof StoreModule;

const SAMPLE_MULTIPART_EML = [
  "From: Marketing <news@example.com>",
  "To: check-8f92a1b2c3@tools.emailsig.website",
  "Subject: ACT NOW FOR 100% FREE OFFER!!!",
  "Date: Sun, 13 Dec 2026 13:00:00 -0500",
  "Received: from mail.example.com ([198.51.100.25]) by mx.tools.emailsig.website with ESMTPS",
  "Authentication-Results: mx.tools.emailsig.website; spf=pass; dkim=pass; dmarc=pass",
  "DKIM-Signature: v=1; a=rsa-sha256; d=example.com; s=selector1; bh=abc; b=xyz",
  'Content-Type: multipart/alternative; boundary="b1"',
  "",
  "--b1",
  "Content-Type: text/html; charset=utf-8",
  "",
  '<html><body><p>Click here! <a href="https://example.com/offer">Claim</a></p></body></html>',
  "--b1--",
].join("\r\n");

test("parseRawEmail extracts headers, sending IP, MIME parts, and links", () => {
  const parsed = parseRawEmail(SAMPLE_MULTIPART_EML);
  assert.equal(parsed.subject, "ACT NOW FOR 100% FREE OFFER!!!");
  assert.equal(parsed.fromDomain, "example.com");
  assert.equal(parsed.sendingIp, "198.51.100.25");
  assert.equal(parsed.hasHtml, true);
  assert.equal(parsed.hasPlainText, false);
  assert.deepEqual(parsed.links, ["https://example.com/offer"]);
  assert.equal(
    extractSeedTokenFromAddress(parsed.to),
    "check-8f92a1b2c3",
  );
});

test("runContentHygieneCheck flags ALL-CAPS, spam triggers, and missing plain-text fallback", async () => {
  const prevFetch = globalThis.fetch;
  globalThis.fetch = (async () =>
    new Response(null, { status: 200 })) as typeof fetch;

  try {
    const parsed = parseRawEmail(SAMPLE_MULTIPART_EML);
    const hygiene = await runContentHygieneCheck(parsed);
    assert.equal(hygiene.allCapsSubject, true);
    assert.equal(hygiene.excessivePunctuation, true);
    assert.equal(hygiene.missingPlainTextFallback, true);
    assert.ok(hygiene.spamTriggerMatches.includes("act now"));
    assert.ok(hygiene.spamTriggerMatches.includes("100% free"));
    assert.equal(hygiene.brokenLinks.length, 0);
  } finally {
    globalThis.fetch = prevFetch;
  }
});

test("seed report store creates and persists 7-day reports", async () => {
  const pending = createPendingReport();
  assert.match(pending.id, /^check-[a-f0-9]{10}$/);
  assert.equal(pending.status, "pending");

  const ttlMs =
    new Date(pending.expiresAt).getTime() -
    new Date(pending.createdAt).getTime();
  assert.equal(ttlMs, 7 * 24 * 60 * 60 * 1000);

  await saveReport(pending);
  const loaded = await getReport(pending.id);
  assert.ok(loaded);
  assert.equal(loaded.seedEmail, pending.seedEmail);
});

test("runSpamAssassinCheck parses response when SPAMASSASSIN_URL is set", async () => {
  const prevUrl = process.env.SPAMASSASSIN_URL;
  const prevFetch = globalThis.fetch;

  try {
    delete process.env.SPAMASSASSIN_URL;
    const unconfigured = await runSpamAssassinCheck("Subject: test\r\n\r\nhi");
    assert.equal(unconfigured.status, "unconfigured");

    process.env.SPAMASSASSIN_URL = "http://127.0.0.1:8080";
    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({
          score: 1.8,
          threshold: 5.0,
          isSpam: false,
          rules: [
            { name: "HTML_MESSAGE", score: 0.1, description: "HTML included" },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      )) as typeof fetch;

    const scored = await runSpamAssassinCheck("Subject: test\r\n\r\nhi");
    assert.equal(scored.status, "scored");
    assert.equal(scored.score, 1.8);
    assert.equal(scored.isSpam, false);
    assert.equal(scored.rules.length, 1);
  } finally {
    globalThis.fetch = prevFetch;
    if (prevUrl === undefined) delete process.env.SPAMASSASSIN_URL;
    else process.env.SPAMASSASSIN_URL = prevUrl;
  }
});
