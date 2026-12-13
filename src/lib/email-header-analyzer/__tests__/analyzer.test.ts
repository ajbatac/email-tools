import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

import type * as GeoIpModule from "../geoip";
import type * as ParserModule from "../parser";

const require = createRequire(import.meta.url);
const { lookupBatchGeoIp } = require("../geoip.ts") as typeof GeoIpModule;
const { analyzeEmailHeaders, isPrivateOrReservedIp } = require(
  "../parser.ts",
) as typeof ParserModule;

const SAMPLE_MULTI_HOP_HEADERS = `Delivered-To: alex@emailsig.website
Authentication-Results: mx.google.com;
       dkim=pass header.i=@acmelabs.io header.s=selector1 header.b="AbCdEfGh";
       spf=pass (google.com: domain of bounce@acmelabs.io designates 203.0.113.45 as permitted sender) smtp.mailfrom=bounce@acmelabs.io;
       dmarc=fail (p=REJECT sp=REJECT dis=NONE) header.from=acmelabs.io;
       arc=pass (i=1 spf=pass dkim=pass dmarc=pass)
Received: by 2002:a05:6000:1a0b:: with SMTP id z11csp123456;
        Sun, 13 Dec 2026 11:02:45 -0800 (PST)
Received: from relay2.mailprovider.net (relay2.mailprovider.net [198.51.100.20])
        by mx.google.com with ESMTPS id q18-20020a056000
        (version=TLS1_3 cipher=TLS_AES_256_GCM_SHA384);
        Sun, 13 Dec 2026 11:02:42 -0800 (PST)
Received: from smtp1.acmelabs.io (smtp1.acmelabs.io [203.0.113.45])
        by relay2.mailprovider.net with ESMTP id 998877;
        Sun, 13 Dec 2026 11:00:10 -0800 (PST)
Received: from internal-app.local ([10.0.1.24])
        by smtp1.acmelabs.io with ESMTPA;
        Sun, 13 Dec 2026 11:00:00 -0800 (PST)
Return-Path: <bounce@mailer-domain.com>
From: Acme Billing <billing@acmelabs.io>
Reply-To: Urgent Payout <payout@external-sketchy.example>
To: alex@emailsig.website
Subject: Invoice #4812
Message-ID: <msg-4812@acmelabs.io>
Date: Sun, 13 Dec 2026 11:00:00 -0800
X-Mailer: Postmark Mailer 4.2

Plain body text should be ignored cleanly.
`;

test("analyzeEmailHeaders orders Received hops chronologically and calculates transit latency", () => {
  const result = analyzeEmailHeaders(SAMPLE_MULTI_HOP_HEADERS);

  assert.equal(result.hops.length, 4);
  assert.equal(result.hops[0].index, 1);
  assert.equal(result.hops[0].fromHost, "internal-app.local");
  assert.equal(result.hops[0].fromIp, "10.0.1.24");
  assert.equal(result.hops[0].delaySeconds, 0);

  assert.equal(result.hops[1].fromHost, "smtp1.acmelabs.io");
  assert.equal(result.hops[1].fromIp, "203.0.113.45");
  assert.equal(result.hops[1].delaySeconds, 10);

  // Hop 2 -> Hop 3 took 152 seconds (11:00:10 -> 11:02:42)
  assert.equal(result.hops[2].fromHost, "relay2.mailprovider.net");
  assert.equal(result.hops[2].delaySeconds, 152);
  assert.equal(result.hops[2].isDelayBottleneck, true);
  assert.equal(result.hops[2].tls, "TLS1_3");

  assert.equal(result.hops[3].delaySeconds, 3);
  assert.equal(result.totalTransitSeconds, 165);
});

test("analyzeEmailHeaders parses SPF, DKIM, DMARC, and ARC statuses", () => {
  const result = analyzeEmailHeaders(SAMPLE_MULTI_HOP_HEADERS);
  const byMech = Object.fromEntries(
    result.authResults.map((item) => [item.mechanism, item]),
  );

  assert.equal(byMech.spf.status, "pass");
  assert.equal(byMech.dkim.status, "pass");
  assert.equal(byMech.dkim.selector, "selector1");
  assert.equal(byMech.dmarc.status, "fail");
  assert.equal(byMech.arc.status, "pass");
});

test("analyzeEmailHeaders surfaces metadata and detects Reply-To domain mismatch", () => {
  const result = analyzeEmailHeaders(SAMPLE_MULTI_HOP_HEADERS);

  assert.equal(result.metadata.messageId, "<msg-4812@acmelabs.io>");
  assert.equal(result.metadata.returnPathAddress, "bounce@mailer-domain.com");
  assert.equal(result.metadata.returnPathMismatch, true);
  assert.equal(result.metadata.replyToMismatch, true);
  assert.ok(result.metadata.replyToMismatchReason?.includes("@external-sketchy.example"));
  assert.equal(result.metadata.mailer, "Postmark Mailer 4.2");
  // Originating IP picks first public IP (skipping 10.0.1.24)
  assert.equal(result.metadata.originatingIp, "203.0.113.45");
});

test("isPrivateOrReservedIp and lookupBatchGeoIp handle private IPs and mock provider response", async () => {
  assert.equal(isPrivateOrReservedIp("10.0.1.24"), true);
  assert.equal(isPrivateOrReservedIp("192.168.1.5"), true);
  assert.equal(isPrivateOrReservedIp("203.0.113.45"), false);

  const mockFetch = (async () =>
    new Response(
      JSON.stringify({
        success: true,
        country: "United States",
        country_code: "US",
        city: "San Jose",
        connection: { asn: 15169, org: "Google LLC" },
      }),
      { status: 200 },
    )) as typeof fetch;

  const geo = await lookupBatchGeoIp(["10.0.1.24", "8.8.8.8"], mockFetch);
  assert.equal(geo["10.0.1.24"].isPrivate, true);
  assert.equal(geo["8.8.8.8"].countryCode, "US");
  assert.equal(geo["8.8.8.8"].asn, "AS15169");
  assert.equal(geo["8.8.8.8"].org, "Google LLC");
});

test("lookupBatchGeoIp falls back cleanly when primary provider returns HTTP 429", async () => {
  const fallbackFetch = (async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.includes("ipwho.is")) {
      return new Response(null, { status: 429 });
    }
    if (url.includes("freeipapi.com")) {
      return new Response(
        JSON.stringify({
          countryName: "United States",
          countryCode: "US",
          cityName: "Mountain View",
          asn: "15169",
          asnOrganization: "Google LLC",
        }),
        { status: 200 },
      );
    }
    return new Response(null, { status: 500 });
  }) as typeof fetch;

  const geo = await lookupBatchGeoIp(["9.9.9.9"], fallbackFetch);
  assert.equal(geo["9.9.9.9"].countryCode, "US");
  assert.equal(geo["9.9.9.9"].city, "Mountain View");
  assert.equal(geo["9.9.9.9"].asn, "AS15169");
  assert.equal(geo["9.9.9.9"].org, "Google LLC");
});
