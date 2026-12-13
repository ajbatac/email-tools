import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

import type * as DomainCheckModule from "../domain-check";
import type * as GeneratorModule from "../generator";

const require = createRequire(import.meta.url);
const {
  buildNamingPolicyCsv,
  buildNamingPolicyMarkdown,
  deriveBrandDomain,
  generateBusinessEmails,
} = require("../generator.ts") as typeof GeneratorModule;
const { checkDomainAvailability, isValidDomainName } = require(
  "../domain-check.ts",
) as typeof DomainCheckModule;

test("deriveBrandDomain normalizes brand names, URLs, and domains", () => {
  assert.equal(deriveBrandDomain("Acme Labs"), "acmelabs.com");
  assert.equal(deriveBrandDomain("https://www.emailsig.website/tools"), "emailsig.website");
  assert.equal(deriveBrandDomain("alex@acme.io"), "acme.io");
  assert.equal(deriveBrandDomain(""), "yourdomain.com");
});

test("generateBusinessEmails groups Personal Executive, Departmental, and Short/Creative", () => {
  const groups = generateBusinessEmails({
    firstName: "José",
    lastName: "Rivera",
    company: "Acme Labs",
    role: "support",
  });

  assert.equal(groups.domain, "acmelabs.com");
  assert.ok(groups.personalExecutive.some((i) => i.email === "jose@acmelabs.com"));
  assert.ok(groups.personalExecutive.some((i) => i.email === "jose.rivera@acmelabs.com"));
  assert.ok(groups.departmentalAlias.some((i) => i.email === "support@acmelabs.com"));
  assert.ok(groups.shortCreative.some((i) => i.email === "j.rivera@acmelabs.com"));
  assert.ok(groups.shortCreative.some((i) => i.email === "jr@acmelabs.com"));
});

test("policy export builds clean Markdown and RFC-4180 CSV", () => {
  const input = {
    firstName: "Alex",
    lastName: "Rivera",
    company: 'Acme "Pro", Inc.',
    role: "billing" as const,
  };
  const groups = generateBusinessEmails(input);

  const md = buildNamingPolicyMarkdown(input, groups);
  assert.match(md, /# Acme "Pro", Inc\., Team Email Naming Convention Policy/);
  assert.match(md, /\| Personal Executive \| `alex\.rivera@acmeproinc\.com`/);
  assert.match(md, /billing@acmeproinc\.com/);

  const csv = buildNamingPolicyCsv(input, groups);
  const lines = csv.split("\n");
  assert.equal(
    lines[0],
    "Category,Email,LocalPart,Pattern,RoleFocus,UsageGuidance",
  );
  assert.ok(lines.length > 5);
  assert.ok(lines.some((line) => line.includes("billing@acmeproinc.com")));
});

test("isValidDomainName and checkDomainAvailability handle RDAP 404/200", async () => {
  assert.equal(isValidDomainName("emailsig.website"), true);
  assert.equal(isValidDomainName("not a domain"), false);

  const prevFetch = globalThis.fetch;
  try {
    globalThis.fetch = (async () =>
      new Response(null, { status: 404 })) as typeof fetch;

    const available = await checkDomainAvailability(
      "definitely-unregistered-brand-991827.invalid",
    );
    assert.equal(available.status, "available");

    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({
          entities: [
            {
              roles: ["registrar"],
              vcardArray: ["vcard", [["fn", {}, "text", "Cloudflare, Inc."]]],
            },
          ],
          events: [{ eventAction: "expiration", eventDate: "2028-01-01T00:00:00Z" }],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      )) as typeof fetch;

    const registered = await checkDomainAvailability(
      "mock-registered-brand-12345.invalid",
    );
    assert.equal(registered.status, "registered");
    assert.equal(registered.registrar, "Cloudflare, Inc.");
    assert.equal(registered.expiresAt, "2028-01-01T00:00:00Z");

    const requestedUrls: string[] = [];
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const url = String(input);
      requestedUrls.push(url);
      if (url.includes("rdap.verisign.com")) {
        return new Response(null, { status: 404 });
      }
      return new Response("<html>Blocked</html>", { status: 403 });
    }) as typeof fetch;

    const directCom = await checkDomainAvailability(
      "definitely-unregistered-brand-991827.com",
    );
    assert.equal(directCom.status, "available");
    assert.ok(
      requestedUrls[0]?.startsWith("https://rdap.verisign.com/com/v1/domain/"),
    );
  } finally {
    globalThis.fetch = prevFetch;
  }
});
