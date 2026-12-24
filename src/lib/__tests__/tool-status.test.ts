import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

const require = createRequire(import.meta.url);
const { configuredStatus, serviceMessage, isService } =
  require("../tool-status.ts") as typeof import("../tool-status");
const { serviceFetch, signalFor, reportLimited } =
  require("../service-monitor.ts") as typeof import("../service-monitor");
const ready = {
  validatorReady: true,
  mailboxLimited: false,
  scoringEnabled: true,
};

test("no warnings by default and no monitoring for local tools", () => {
  assert.deepEqual(configuredStatus(ready), {});
  for (const tool of [
    "/email-permutator",
    "/email-extractor",
    "/mailto-generator",
  ]) {
    assert.equal(isService(tool), false);
  }
});

test("outage takes precedence and unrecognized incident values stay private", () => {
  assert.deepEqual(
    configuredStatus({
      ...ready,
      mailboxLimited: true,
      validatorReady: false,
      scoringEnabled: false,
      limited: "temp-mail, /email-generator, email-validator",
      outages: "temp-mail, /email-extractor, unknown",
    }),
    {
      "/email-validator": "outage",
      "/spam-checker": "scoring",
      "/temp-mail": "outage",
      "/email-generator": "limited",
    },
  );
  assert.deepEqual(configuredStatus({ ...ready, mailboxLimited: true }), {
    "/email-validator": "mailbox",
  });
});

test("offline and unknown status preserve usable local capabilities", () => {
  assert.match(
    serviceMessage("/email-header-analyzer", "offline"),
    /analysis still works locally/,
  );
  assert.match(
    serviceMessage("/email-generator", "outage"),
    /generation still works locally/,
  );
  assert.match(serviceMessage("/temp-mail", "unknown"), /still try/);
});

test("failed requests, retry limits and partial results recover independently", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  let code = 400;
  t.mock.method(
    globalThis,
    "fetch",
    async () =>
      new Response(null, { status: code, headers: { "Retry-After": "3" } }),
  );
  const path = "/email-generator";
  const check = () => serviceFetch(path, "/example");
  await check();
  assert.equal(signalFor(path), undefined);
  code = 503;
  await check();
  assert.equal(signalFor(path), "failed");
  assert.equal(signalFor("/temp-mail"), undefined);
  code = 200;
  await check();
  assert.equal(signalFor(path), undefined);
  code = 429;
  await check();
  assert.equal(signalFor(path), "throttled");
  t.mock.timers.tick(3000);
  assert.equal(signalFor(path), undefined);
  reportLimited(path);
  assert.equal(signalFor(path), "limited");
  t.mock.timers.tick(60000);
  assert.equal(signalFor(path), undefined);
});
