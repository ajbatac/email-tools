import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import * as nodeModule from "node:module";
import test from "node:test";
import { fileURLToPath } from "node:url";

import type * as AliasModule from "../alias";
import type * as IngestModule from "../ingest";
import type * as OtpModule from "../otp";
import type * as SanitizerModule from "../sanitizer";
import type * as StoreModule from "../store";

type ResolveContext = { parentURL?: string };
type NextResolve = (specifier: string, context: ResolveContext) => unknown;
type RegisterHooksFn = (hooks: {
  resolve: (
    specifier: string,
    context: ResolveContext,
    nextResolve: NextResolve,
  ) => unknown;
}) => void;

const registerHooks = (
  nodeModule as unknown as { registerHooks?: RegisterHooksFn }
).registerHooks;

registerHooks?.({
  resolve(specifier, context, nextResolve) {
    if (
      (specifier.startsWith("./") || specifier.startsWith("../")) &&
      !/\.[a-z]+$/i.test(specifier) &&
      context.parentURL
    ) {
      const candidate = new URL(`${specifier}.ts`, context.parentURL);
      if (existsSync(fileURLToPath(candidate))) {
        return nextResolve(candidate.href, context);
      }
    }
    return nextResolve(specifier, context);
  },
});

const require = nodeModule.createRequire(import.meta.url);
const { generateTempAlias } = require("../alias.ts") as typeof AliasModule;
const { extractOtpCodes } = require("../otp.ts") as typeof OtpModule;
const { classifyAttachment, sanitizeEmailHtml } = require(
  "../sanitizer.ts",
) as typeof SanitizerModule;
const { buildSanitizedMessageFromRaw, extractLocalPartFromAddress } = require(
  "../ingest.ts",
) as typeof IngestModule;
const {
  appendMessageToTempInbox,
  createTempInboxRecord,
  deleteTempInbox,
  findTempInboxByLocalPart,
  getTempInbox,
  saveTempInbox,
  TEMP_MAIL_TTL_SECONDS,
} = require("../store.ts") as typeof StoreModule;

test("generateTempAlias formats adjective.nounNN@domain", () => {
  const alias = generateTempAlias();
  assert.match(alias.localPart, /^[a-z]+\.[a-z]+\d{2}$/);
  assert.ok(alias.address.startsWith(`${alias.localPart}@`));
});

test("extractOtpCodes captures 4-8 digit codes and ignores copyright years", () => {
  const codes = extractOtpCodes(
    "Your verification code is 482910",
    "Enter OTP 482910 to sign in. Copyright © 2026 Acme.",
    "<strong>482910</strong>",
  );
  assert.deepEqual(
    codes.map((c) => c.code),
    ["482910"],
  );
});

test("sanitizeEmailHtml strips scripts, event handlers, tracking pixels, and remote images", () => {
  const dirty = `
    <div>
      <p onclick="evil()">Hello</p>
      <script>alert(1)</script>
      <a href="javascript:alert(2)">Bad link</a>
      <img src="https://track.example.com/pixel.gif" width="1" height="1" />
      <img src="https://cdn.example.com/banner.png" alt="Banner" />
    </div>
  `;
  const { safeHtml, stats } = sanitizeEmailHtml(dirty);
  assert.equal(safeHtml.includes("<script"), false);
  assert.equal(safeHtml.includes("onclick"), false);
  assert.equal(safeHtml.includes("javascript:"), false);
  assert.equal(safeHtml.includes("track.example.com"), false);
  assert.equal(safeHtml.includes("cdn.example.com"), false);
  assert.ok(safeHtml.includes("[Blocked remote image: Banner]"));
  assert.equal(stats.strippedScripts, 1);
  assert.ok(stats.strippedTrackers >= 1);
  assert.equal(stats.blockedExternalImages, 1);
  assert.ok(stats.strippedDangerousAttrs >= 2);
});

test("classifyAttachment blocks executable and scriptable extensions", () => {
  assert.equal(
    classifyAttachment("invoice.exe", "application/octet-stream", 1024).blocked,
    true,
  );
  assert.equal(
    classifyAttachment("logo.svg", "image/svg+xml", 512).blocked,
    true,
  );
  assert.equal(
    classifyAttachment("receipt.pdf", "application/pdf", 2048).blocked,
    false,
  );
});

test("buildSanitizedMessageFromRaw extracts OTP, strips trackers, and blocks unsafe attachments", () => {
  const raw = [
    "From: Auth <no-reply@example.com>",
    "To: swift.fox82@tools.emailsig.website",
    "Subject: Login PIN: 739104",
    'Content-Type: multipart/mixed; boundary="mix1"',
    "",
    "--mix1",
    "Content-Type: text/html; charset=utf-8",
    "",
    '<p>Your login code is <strong>739104</strong></p><img src="https://open.example.com/open" width="1" height="1"/><script>bad()</script>',
    "--mix1",
    "Content-Type: application/x-msdownload",
    'Content-Disposition: attachment; filename="payload.exe"',
    "",
    "MZ...",
    "--mix1--",
  ].join("\r\n");

  const msg = buildSanitizedMessageFromRaw(raw);
  assert.equal(extractLocalPartFromAddress(msg.to), "swift.fox82");
  assert.equal(msg.otpCodes[0]?.code, "739104");
  assert.equal(msg.sanitization.strippedScripts, 1);
  assert.equal(msg.sanitization.blockedAttachments, 1);
});

test("temp-mail store allocates 30m inbox, appends messages, and purges expired/deleted inboxes", async () => {
  assert.equal(TEMP_MAIL_TTL_SECONDS, 1800);
  const inbox = createTempInboxRecord();
  await saveTempInbox(inbox);

  const byAlias = await findTempInboxByLocalPart(inbox.localPart);
  assert.ok(byAlias);
  assert.equal(byAlias.id, inbox.id);

  const msg = buildSanitizedMessageFromRaw(
    `From: Test <a@b.com>\r\nTo: ${inbox.address}\r\nSubject: Code 123456\r\n\r\nUse verification code 123456.`,
  );
  await appendMessageToTempInbox(byAlias, msg);

  const reloaded = await getTempInbox(inbox.id);
  assert.equal(reloaded?.messages.length, 1);

  await deleteTempInbox(inbox.id);
  assert.equal(await getTempInbox(inbox.id), null);

  // Verify automatic expiration purge
  const expiredInbox = {
    ...createTempInboxRecord(),
    expiresAt: new Date(Date.now() - 1000).toISOString(),
  };
  await saveTempInbox(expiredInbox);
  assert.equal(await getTempInbox(expiredInbox.id), null);
});
