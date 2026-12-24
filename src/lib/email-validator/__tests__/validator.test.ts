import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

import type * as CacheModule from "../cache";
import type * as DisposableAndRoleModule from "../disposable-and-role";
import type * as RateLimitModule from "../rate-limit";
import type * as SyntaxModule from "../syntax";
import type * as TurnstileModule from "../turnstile";
import type { EmailValidationResult } from "../types";

const require = createRequire(import.meta.url);
const { getCachedValidationResult, setCachedValidationResult } =
  require("../cache.ts") as typeof CacheModule;
const { checkDisposableDomain, checkRoleBasedLocalPart } =
  require("../disposable-and-role.ts") as typeof DisposableAndRoleModule;
const { checkIpRateLimit, extractClientIp } =
  require("../rate-limit.ts") as typeof RateLimitModule;
const { pingSmtpMailbox } = require("../smtp.ts") as typeof import("../smtp");
const { checkEmailSyntax } = require("../syntax.ts") as typeof SyntaxModule;
const { getTurnstileConfigStatus, verifyTurnstileToken } =
  require("../turnstile.ts") as typeof TurnstileModule;

test("checkEmailSyntax validates RFC syntax and catches domain typos", () => {
  const valid = checkEmailSyntax("  Alice.Smith+work@Gmail.COM ");
  assert.equal(valid.valid, true);
  assert.equal(valid.normalizedEmail, "Alice.Smith+work@gmail.com");
  assert.equal(valid.suggestion, null);

  const typo = checkEmailSyntax("alex@gamil.com");
  assert.equal(typo.valid, true);
  assert.equal(typo.suggestion, "alex@gmail.com");

  const tldTypo = checkEmailSyntax("alex@company.con");
  assert.equal(tldTypo.valid, true);
  assert.equal(tldTypo.suggestion, "alex@company.com");

  const invalid = checkEmailSyntax("bad..dot@example.com");
  assert.equal(invalid.valid, false);
  assert.equal(invalid.normalizedEmail, null);

  const noAt = checkEmailSyntax("missing-at.com");
  assert.equal(noAt.valid, false);
});

test("checkDisposableDomain detects known disposable email providers and subdomains", () => {
  assert.equal(checkDisposableDomain("mailinator.com").isDisposable, true);
  assert.equal(checkDisposableDomain("10minutemail.com").isDisposable, true);
  assert.equal(checkDisposableDomain("sub.mailinator.com").isDisposable, true);
  assert.equal(checkDisposableDomain("gmail.com").isDisposable, false);
});

test("checkRoleBasedLocalPart flags role addresses including +tags", () => {
  assert.equal(checkRoleBasedLocalPart("info").isRoleBased, true);
  assert.equal(checkRoleBasedLocalPart("Support+billing").isRoleBased, true);
  assert.equal(checkRoleBasedLocalPart("sales").isRoleBased, true);
  assert.equal(checkRoleBasedLocalPart("admin").isRoleBased, true);
  assert.equal(checkRoleBasedLocalPart("jane.doe").isRoleBased, false);
});

test("24h cache stores and marks cached hits", () => {
  const sample: EmailValidationResult = {
    email: "cache-test@example.com",
    status: "valid",
    summary: "Valid",
    suggestion: null,
    cached: false,
    checkedAt: "2026-12-13T18:00:00.000Z",
    checks: {
      syntax: {
        valid: true,
        normalizedEmail: "cache-test@example.com",
        localPart: "cache-test",
        domain: "example.com",
        reason: "ok",
        suggestion: null,
      },
      dns: {
        checked: true,
        domainExists: true,
        hasMx: true,
        mxRecords: [{ exchange: "mx.example.com", priority: 10 }],
        reason: "ok",
      },
      disposable: {
        checked: true,
        isDisposable: false,
        matchedDomain: null,
        reason: "ok",
      },
      roleBased: {
        checked: true,
        isRoleBased: false,
        matchedRole: null,
        reason: "ok",
      },
      smtp: {
        state: "accepted",
        mxHost: "mx.example.com",
        code: 250,
        response: "OK",
        catchAll: false,
        reason: "ok",
      },
    },
  };

  setCachedValidationResult("CACHE-TEST@example.com", sample);
  const hit = getCachedValidationResult("cache-test@example.com");
  assert.ok(hit);
  assert.equal(hit.cached, true);
  assert.equal(hit.email, "cache-test@example.com");
});

test("IP rate limiter blocks after window limit and extracts forwarded IPs", () => {
  const headers = new Headers({
    "x-forwarded-for": "203.0.113.10, 10.0.0.1",
  });
  assert.equal(extractClientIp(headers), "203.0.113.10");

  const testIp = "198.51.100.42";
  for (let i = 0; i < 10; i++) {
    const res = checkIpRateLimit(testIp);
    assert.equal(res.allowed, true);
  }
  const blocked = checkIpRateLimit(testIp);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds >= 1);
});

test("verifyTurnstileToken fails closed when secret is set and token/hostnames missing", async () => {
  const prevSecret = process.env.TURNSTILE_SECRET;
  const prevHosts = process.env.TURNSTILE_HOSTNAMES;
  const prevSite = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const prevEnforce = process.env.TURNSTILE_ENFORCE;

  try {
    delete process.env.TURNSTILE_SECRET;
    delete process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
    delete process.env.TURNSTILE_ENFORCE;
    assert.equal(getTurnstileConfigStatus().ready, true);
    const unconfigured = await verifyTurnstileToken(undefined);
    assert.equal(unconfigured.ok, true);
    assert.equal(unconfigured.enforced, false);

    process.env.TURNSTILE_SECRET = "dummy-secret";
    process.env.TURNSTILE_HOSTNAMES = "localhost";
    assert.equal(getTurnstileConfigStatus().ready, false);
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = "public";
    assert.deepEqual(getTurnstileConfigStatus(), {
      ready: true,
      configured: true,
      siteKey: "public",
    });
    delete process.env.TURNSTILE_HOSTNAMES;
    assert.equal(getTurnstileConfigStatus().ready, false);
    const missingToken = await verifyTurnstileToken("");
    assert.equal(missingToken.ok, false);
    assert.equal(missingToken.enforced, true);
  } finally {
    if (prevSecret === undefined) delete process.env.TURNSTILE_SECRET;
    else process.env.TURNSTILE_SECRET = prevSecret;
    if (prevSite === undefined)
      delete process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
    else process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = prevSite;
    if (prevEnforce === undefined) delete process.env.TURNSTILE_ENFORCE;
    else process.env.TURNSTILE_ENFORCE = prevEnforce;
    if (prevHosts === undefined) delete process.env.TURNSTILE_HOSTNAMES;
    else process.env.TURNSTILE_HOSTNAMES = prevHosts;
  }
});

test("pingSmtpMailbox delegates to SMTP_PROBE_URL when configured", async () => {
  const prevUrl = process.env.SMTP_PROBE_URL;
  const prevSecret = process.env.SMTP_PROBE_SECRET;
  const prevFetch = globalThis.fetch;

  try {
    process.env.SMTP_PROBE_URL = "https://probe.example.com/smtp";
    process.env.SMTP_PROBE_SECRET = "probe-secret";

    let capturedAuth: string | null = null;
    globalThis.fetch = (async (
      _input: RequestInfo | URL,
      init?: RequestInit,
    ) => {
      const headers = new Headers(init?.headers);
      capturedAuth = headers.get("authorization");
      return new Response(
        JSON.stringify({
          state: "accepted",
          mxHost: "mx.example.com",
          code: 250,
          response: "250 2.1.5 OK",
          catchAll: false,
          reason: "Confirmed by external SMTP probe.",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    const result = await pingSmtpMailbox("user@example.com", "example.com", [
      { exchange: "mx.example.com", priority: 10 },
    ]);

    assert.equal(capturedAuth, "Bearer probe-secret");
    assert.equal(result.state, "accepted");
    assert.equal(result.mxHost, "mx.example.com");
    assert.equal(result.code, 250);
  } finally {
    globalThis.fetch = prevFetch;
    if (prevUrl === undefined) delete process.env.SMTP_PROBE_URL;
    else process.env.SMTP_PROBE_URL = prevUrl;
    if (prevSecret === undefined) delete process.env.SMTP_PROBE_SECRET;
    else process.env.SMTP_PROBE_SECRET = prevSecret;
  }
});

const { parseBatch, prepareBatch } =
  require("../batch.ts") as typeof import("../batch");

test("direct list entry handles mixed separators, repeats and invalid entries", () => {
  assert.deepEqual(parseBatch(" ;\n , \t"), {
    emails: [],
    duplicates: 0,
    limitError: null,
  });
  const pasted = parseBatch(
    "A@example.com,a@example.com; b@example.org\r\nb@example.org\tbroken",
  );
  assert.deepEqual(pasted, {
    emails: ["A@example.com", "b@example.org", "broken"],
    duplicates: 2,
    limitError: null,
  });
  assert.deepEqual(
    prepareBatch([
      null,
      " A@example.com ",
      "a@example.com",
      "",
      "b@example.org",
      "b@example.org",
      0,
      "broken",
    ]),
    pasted,
  );
});

test("batch limits apply after deduplication without dropping excess entries", () => {
  for (const count of [149, 150, 151]) {
    const list = Array.from(
      { length: count },
      (_, i) => `user${i}@example.com`,
    );
    const batch = parseBatch([...list, list[0].toUpperCase()].join("\n"));
    assert.deepEqual(batch.emails, list);
    assert.equal(batch.duplicates, 1);
    assert.equal(Boolean(batch.limitError), count > 150);
    assert.deepEqual(prepareBatch(list).emails, list);
  }
});
