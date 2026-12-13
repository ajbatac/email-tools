import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

import type * as ScrollThresholdModule from "../use-scroll-threshold";

const require = createRequire(import.meta.url);
const { isBeyondScrollThreshold } = require(
  "../use-scroll-threshold.ts",
) as typeof ScrollThresholdModule;

test("isBeyondScrollThreshold stays hidden on short pages even near scroll bottom", () => {
  const result = isBeyondScrollThreshold(
    { scrollY: 80, scrollHeight: 820, clientHeight: 760 },
    280,
    120,
  );
  assert.equal(result, false);
});

test("isBeyondScrollThreshold stays hidden before threshold on long pages", () => {
  const result = isBeyondScrollThreshold(
    { scrollY: 150, scrollHeight: 2400, clientHeight: 800 },
    280,
    120,
  );
  assert.equal(result, false);
});

test("isBeyondScrollThreshold reveals once long page scrolls past threshold", () => {
  const result = isBeyondScrollThreshold(
    { scrollY: 320, scrollHeight: 2400, clientHeight: 800 },
    280,
    120,
  );
  assert.equal(result, true);
});
