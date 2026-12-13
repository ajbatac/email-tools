import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

import type * as ThemesConfigModule from "../../config/themes";

const require = createRequire(import.meta.url);
const {
  buildThemeCssPropertyMap,
  COLOR_THEMES,
  deriveModeVars,
  getColorThemeById,
  getVarsForMode,
} = require("../../config/themes.ts") as typeof ThemesConfigModule;

test("COLOR_THEMES contains all 21 presets in specification order", () => {
  assert.equal(COLOR_THEMES.length, 21);
  assert.equal(COLOR_THEMES[0].id, "catppuccin");
  assert.equal(COLOR_THEMES[9].id, "notion");
  assert.equal(COLOR_THEMES[20].id, "basic");

  const ids = new Set(COLOR_THEMES.map((t) => t.id));
  assert.equal(ids.size, 21);

  for (const theme of COLOR_THEMES) {
    assert.equal(theme.vars.charts.length, 5);
  }
});

test("getColorThemeById resolves presets and returns null for unknown IDs", () => {
  assert.equal(getColorThemeById("basic")?.name, "Basic");
  assert.equal(getColorThemeById("unknown-id"), null);
  assert.equal(getColorThemeById(null), null);
});

test("getVarsForMode provides rich Light-mode palettes alongside Dark derivation", () => {
  const catppuccin = getColorThemeById("catppuccin");
  assert.ok(catppuccin);
  const catLight = getVarsForMode(catppuccin, false);
  assert.equal(catLight.background, "220 23% 95%");
  assert.equal(catLight.primary, "266 85% 58%");
  assert.equal(catLight.primaryForeground, "0 0% 100%");

  const solarized = getColorThemeById("solarized");
  assert.ok(solarized);
  const solLight = getVarsForMode(solarized, false);
  assert.equal(solLight.background, "44 87% 94%");

  const vercel = getColorThemeById("vercel");
  assert.ok(vercel);
  const vercelLight = getVarsForMode(vercel, false);
  assert.equal(vercelLight.primary, "0 0% 9%");
  assert.equal(vercelLight.primaryForeground, "0 0% 100%");

  const notion = getColorThemeById("notion");
  assert.ok(notion);
  const notionDark = deriveModeVars(notion.vars, true);
  assert.equal(notionDark.background, "0 0% 10%");
  assert.equal(notionDark.primaryForeground, "210 40% 98%");
  assert.equal(notionDark.accentForeground, "222.2 47.4% 11.2%");

  const basic = getColorThemeById("basic");
  assert.ok(basic);
  const basicDark = deriveModeVars(basic.vars, true);
  assert.equal(basicDark.background, "0 0% 10%");
  assert.equal(basicDark.accent, "213 61% 64%");
  assert.equal(basicDark.accentForeground, "222.2 47.4% 11.2%");
});

test("buildThemeCssPropertyMap outputs all 31 managed CSS custom properties", () => {
  const linear = getColorThemeById("linear");
  assert.ok(linear);
  const props = buildThemeCssPropertyMap(getVarsForMode(linear, true));
  assert.equal(Object.keys(props).length, 31);
  assert.equal(props["--background"], "hsl(225 15% 5%)");
  assert.equal(props["--sidebar"], "hsl(225 13% 8%)");
  assert.equal(props["--chart-5"], "hsl(0 75% 60%)");
});
