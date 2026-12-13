export type ColorThemeCharts = readonly [
  string,
  string,
  string,
  string,
  string,
];

export interface ColorThemeVars {
  background: string;
  foreground: string;
  card: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  border: string;
  charts: ColorThemeCharts;
}

export interface ColorTheme {
  id: string;
  name: string;
  swatch: string;
  vars: ColorThemeVars;
  darkVars?: ColorThemeVars;
  lightVars?: ColorThemeVars;
}

interface ParsedHsl {
  h: number;
  s: number;
  l: number;
}

function parseHsl(value: string): ParsedHsl | null {
  const parts = value.trim().split(/\s+/);
  if (parts.length < 3) return null;
  const h = Number.parseFloat(parts[0]);
  const s = Number.parseFloat(parts[1]);
  const l = Number.parseFloat(parts[2]);
  if (Number.isNaN(h) || Number.isNaN(s) || Number.isNaN(l)) return null;
  return { h, s, l };
}

function formatHsl(h: number, s: number, l: number): string {
  const hue = Number.isInteger(h) ? String(h) : h.toFixed(1);
  return `${hue} ${Math.round(s)}% ${Math.round(l)}%`;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function deriveNeutral(
  source: string,
  targetLightness: number,
  maxSat = 12,
): string {
  const parsed = parseHsl(source);
  if (!parsed) return source;
  const sat = clamp(Math.round(parsed.s), 0, maxSat);
  return formatHsl(parsed.h, sat, targetLightness);
}

function deriveBrand(
  source: string,
  dark: boolean,
): { color: string; foreground: string } {
  const parsed = parseHsl(source);
  if (!parsed) {
    return { color: source, foreground: "210 40% 98%" };
  }

  let l = parsed.l;
  if (dark && l > 75) {
    l = clamp(l - 25, 40, 75);
  } else if (!dark && l < 35) {
    l = clamp(l + 15, 35, 55);
  } else if (!dark && l > 72) {
    // Darken bright pastel/white dark-mode brand accents so buttons/badges stay vivid on light canvases
    l = clamp(l - 30, 38, 62);
  }

  const color = formatHsl(parsed.h, parsed.s, l);
  const foreground = l > 60 ? "222.2 47.4% 11.2%" : "210 40% 98%";
  return { color, foreground };
}

export function deriveModeVars(
  vars: ColorThemeVars,
  dark: boolean,
): ColorThemeVars {
  const bg = parseHsl(vars.background);
  const isAuthoredLight = bg ? bg.l >= 50 : true;

  if ((dark && !isAuthoredLight) || (!dark && isAuthoredLight)) {
    return vars;
  }

  const primary = deriveBrand(vars.primary, dark);
  const accent = deriveBrand(vars.accent, dark);

  return {
    background: deriveNeutral(vars.background, dark ? 10 : 94, dark ? 12 : 28),
    foreground: deriveNeutral(vars.foreground, dark ? 93 : 14, dark ? 12 : 20),
    card: deriveNeutral(vars.background, dark ? 14 : 99, dark ? 12 : 18),
    primary: primary.color,
    primaryForeground: primary.foreground,
    secondary: deriveNeutral(vars.background, dark ? 18 : 89, dark ? 12 : 26),
    muted: deriveNeutral(vars.background, dark ? 17 : 91, dark ? 12 : 22),
    mutedForeground: deriveNeutral(
      vars.foreground,
      dark ? 65 : 38,
      dark ? 12 : 18,
    ),
    accent: accent.color,
    accentForeground: accent.foreground,
    border: deriveNeutral(vars.background, dark ? 26 : 80, dark ? 12 : 24),
    charts: vars.charts,
  };
}

export function getVarsForMode(
  theme: ColorTheme,
  dark: boolean,
): ColorThemeVars {
  if (dark && theme.darkVars) return theme.darkVars;
  if (!dark && theme.lightVars) return theme.lightVars;
  return deriveModeVars(theme.vars, dark);
}

export const COLOR_THEMES: ColorTheme[] = [
  {
    id: "catppuccin",
    name: "Catppuccin",
    swatch: "#cba6f7",
    lightVars: {
      background: "220 23% 95%",
      foreground: "234 16% 35%",
      card: "220 22% 99%",
      primary: "266 85% 58%",
      primaryForeground: "0 0% 100%",
      secondary: "220 21% 89%",
      muted: "223 16% 90%",
      mutedForeground: "233 10% 44%",
      accent: "220 91% 54%",
      accentForeground: "0 0% 100%",
      border: "225 14% 80%",
      charts: [
        "266 85% 58%",
        "220 91% 54%",
        "109 58% 40%",
        "22 99% 52%",
        "347 87% 44%",
      ],
    },
    vars: {
      background: "240 21% 15%",
      foreground: "226 64% 88%",
      card: "240 21% 12%",
      primary: "267 84% 81%",
      primaryForeground: "240 23% 9%",
      secondary: "231 16% 23%",
      muted: "233 15% 20%",
      mutedForeground: "227 20% 72%",
      accent: "217 92% 76%",
      accentForeground: "240 23% 9%",
      border: "233 13% 31%",
      charts: [
        "267 84% 81%",
        "217 92% 76%",
        "151 48% 65%",
        "25 85% 66%",
        "343 81% 75%",
      ],
    },
  },
  {
    id: "gruvbox",
    name: "Gruvbox",
    swatch: "#b8bb26",
    vars: {
      background: "0 0% 16%",
      foreground: "48 52% 81%",
      card: "0 4% 13%",
      primary: "45 96% 58%",
      primaryForeground: "0 0% 16%",
      secondary: "20 6% 22%",
      muted: "20 6% 22%",
      mutedForeground: "34 11% 59%",
      accent: "5 96% 59%",
      accentForeground: "0 0% 16%",
      border: "24 8% 29%",
      charts: [
        "45 96% 58%",
        "154 31% 59%",
        "60 69% 44%",
        "291 31% 68%",
        "17 98% 60%",
      ],
    },
  },
  {
    id: "linear",
    name: "Linear",
    swatch: "#5e6ad2",
    vars: {
      background: "225 15% 5%",
      foreground: "240 8% 97%",
      card: "225 13% 8%",
      primary: "232 59% 60%",
      primaryForeground: "0 0% 100%",
      secondary: "225 10% 14%",
      muted: "225 10% 14%",
      mutedForeground: "220 6% 57%",
      accent: "232 59% 60%",
      accentForeground: "0 0% 100%",
      border: "225 9% 16%",
      charts: [
        "232 59% 60%",
        "174 60% 51%",
        "142 70% 50%",
        "38 95% 55%",
        "0 75% 60%",
      ],
    },
  },
  {
    id: "lobster",
    name: "Lobster",
    swatch: "#e5484d",
    vars: {
      background: "240 12% 7%",
      foreground: "0 0% 93%",
      card: "240 12% 5%",
      primary: "358 75% 59%",
      primaryForeground: "0 0% 100%",
      secondary: "240 8% 13%",
      muted: "240 8% 13%",
      mutedForeground: "240 5% 62%",
      accent: "25 95% 55%",
      accentForeground: "0 0% 100%",
      border: "240 6% 17%",
      charts: [
        "358 75% 59%",
        "25 95% 55%",
        "45 90% 55%",
        "174 60% 45%",
        "267 60% 65%",
      ],
    },
  },
  {
    id: "material",
    name: "Material",
    swatch: "#80cbc4",
    vars: {
      background: "228 28% 8%",
      foreground: "220 20% 82%",
      card: "228 28% 6%",
      primary: "220 100% 75%",
      primaryForeground: "228 28% 10%",
      secondary: "228 20% 13%",
      muted: "228 20% 13%",
      mutedForeground: "227 15% 55%",
      accent: "194 100% 77%",
      accentForeground: "228 28% 10%",
      border: "228 18% 18%",
      charts: [
        "220 100% 75%",
        "91 55% 67%",
        "40 100% 71%",
        "351 81% 69%",
        "267 66% 74%",
      ],
    },
  },
  {
    id: "matrix",
    name: "Matrix",
    swatch: "#00ff41",
    vars: {
      background: "130 60% 3%",
      foreground: "130 80% 65%",
      card: "130 50% 5%",
      primary: "136 100% 50%",
      primaryForeground: "130 60% 5%",
      secondary: "130 25% 9%",
      muted: "130 25% 9%",
      mutedForeground: "130 40% 45%",
      accent: "136 100% 50%",
      accentForeground: "130 60% 5%",
      border: "130 30% 15%",
      charts: [
        "136 100% 50%",
        "120 100% 60%",
        "95 100% 55%",
        "160 100% 45%",
        "75 100% 50%",
      ],
    },
  },
  {
    id: "monokai",
    name: "Monokai",
    swatch: "#e6db74",
    vars: {
      background: "70 10% 15%",
      foreground: "60 30% 96%",
      card: "80 9% 11%",
      primary: "338 95% 56%",
      primaryForeground: "0 0% 100%",
      secondary: "60 6% 22%",
      muted: "60 6% 22%",
      mutedForeground: "56 11% 55%",
      accent: "81 81% 53%",
      accentForeground: "70 10% 12%",
      border: "55 8% 26%",
      charts: [
        "338 95% 56%",
        "81 81% 53%",
        "29 98% 56%",
        "190 81% 67%",
        "266 100% 75%",
      ],
    },
  },
  {
    id: "night-owl",
    name: "Night Owl",
    swatch: "#82aaff",
    vars: {
      background: "207 95% 8%",
      foreground: "216 57% 88%",
      card: "205 90% 6%",
      primary: "220 100% 75%",
      primaryForeground: "207 95% 10%",
      secondary: "207 60% 12%",
      muted: "207 60% 12%",
      mutedForeground: "205 21% 52%",
      accent: "172 59% 68%",
      accentForeground: "207 95% 10%",
      border: "206 57% 16%",
      charts: [
        "220 100% 75%",
        "172 59% 68%",
        "38 73% 71%",
        "351 100% 67%",
        "267 66% 74%",
      ],
    },
  },
  {
    id: "nord",
    name: "Nord",
    swatch: "#88c0d0",
    vars: {
      background: "220 16% 22%",
      foreground: "219 28% 88%",
      card: "222 17% 17%",
      primary: "193 43% 67%",
      primaryForeground: "220 16% 22%",
      secondary: "220 17% 28%",
      muted: "220 17% 28%",
      mutedForeground: "218 17% 55%",
      accent: "210 34% 63%",
      accentForeground: "220 16% 22%",
      border: "220 16% 32%",
      charts: [
        "193 43% 67%",
        "210 34% 63%",
        "99 28% 65%",
        "40 71% 73%",
        "354 42% 56%",
      ],
    },
  },
  {
    id: "notion",
    name: "Notion",
    swatch: "#2383e2",
    vars: {
      background: "0 0% 100%",
      foreground: "30 8% 20%",
      card: "40 20% 96%",
      primary: "212 77% 51%",
      primaryForeground: "0 0% 100%",
      secondary: "60 3% 94%",
      muted: "60 3% 94%",
      mutedForeground: "30 2% 55%",
      accent: "0 80% 63%",
      accentForeground: "0 0% 100%",
      border: "60 3% 89%",
      charts: [
        "212 77% 51%",
        "0 80% 63%",
        "24 89% 45%",
        "168 79% 27%",
        "267 44% 45%",
      ],
    },
  },
  {
    id: "one",
    name: "One",
    swatch: "#61afef",
    vars: {
      background: "220 13% 18%",
      foreground: "220 14% 75%",
      card: "220 13% 15%",
      primary: "207 82% 66%",
      primaryForeground: "220 13% 15%",
      secondary: "220 13% 21%",
      muted: "220 13% 21%",
      mutedForeground: "218 10% 55%",
      accent: "286 60% 67%",
      accentForeground: "220 13% 15%",
      border: "218 12% 28%",
      charts: [
        "207 82% 66%",
        "95 38% 62%",
        "39 67% 69%",
        "355 65% 65%",
        "286 60% 67%",
      ],
    },
  },
  {
    id: "oscurange",
    name: "Oscurange",
    swatch: "#ff9e2c",
    vars: {
      background: "24 20% 6%",
      foreground: "30 30% 92%",
      card: "24 18% 9%",
      primary: "30 100% 55%",
      primaryForeground: "24 20% 8%",
      secondary: "24 12% 13%",
      muted: "24 12% 13%",
      mutedForeground: "24 10% 55%",
      accent: "40 100% 60%",
      accentForeground: "24 20% 8%",
      border: "24 12% 18%",
      charts: [
        "30 100% 55%",
        "40 100% 60%",
        "18 90% 50%",
        "174 60% 45%",
        "0 75% 60%",
      ],
    },
  },
  {
    id: "raycast",
    name: "Raycast",
    swatch: "#ff6363",
    vars: {
      background: "240 8% 6%",
      foreground: "0 0% 95%",
      card: "240 8% 4%",
      primary: "0 100% 69%",
      primaryForeground: "240 8% 8%",
      secondary: "240 6% 12%",
      muted: "240 6% 12%",
      mutedForeground: "240 4% 58%",
      accent: "0 100% 69%",
      accentForeground: "240 8% 8%",
      border: "240 5% 15%",
      charts: [
        "0 100% 69%",
        "25 100% 60%",
        "45 100% 60%",
        "174 65% 45%",
        "267 70% 70%",
      ],
    },
  },
  {
    id: "rose-pine",
    name: "Rose Pine",
    swatch: "#c4a7e7",
    vars: {
      background: "248 22% 12%",
      foreground: "245 50% 91%",
      card: "246 24% 15%",
      primary: "267 57% 78%",
      primaryForeground: "248 22% 12%",
      secondary: "247 23% 18%",
      muted: "247 23% 18%",
      mutedForeground: "249 12% 60%",
      accent: "2 55% 83%",
      accentForeground: "248 22% 12%",
      border: "248 17% 25%",
      charts: [
        "2 55% 83%",
        "267 57% 78%",
        "188 42% 70%",
        "31 63% 74%",
        "197 49% 38%",
      ],
    },
  },
  {
    id: "sentry",
    name: "Sentry",
    swatch: "#8d77e8",
    vars: {
      background: "259 35% 11%",
      foreground: "260 36% 95%",
      card: "259 32% 14%",
      primary: "248 48% 58%",
      primaryForeground: "0 0% 100%",
      secondary: "259 25% 16%",
      muted: "259 25% 16%",
      mutedForeground: "259 12% 62%",
      accent: "343 71% 61%",
      accentForeground: "0 0% 100%",
      border: "259 20% 24%",
      charts: [
        "248 48% 58%",
        "343 71% 61%",
        "174 60% 45%",
        "38 95% 55%",
        "142 60% 50%",
      ],
    },
  },
  {
    id: "solarized",
    name: "Solarized",
    swatch: "#2aa198",
    lightVars: {
      background: "44 87% 94%",
      foreground: "194 14% 25%",
      card: "44 65% 98%",
      primary: "205 69% 45%",
      primaryForeground: "0 0% 100%",
      secondary: "44 48% 87%",
      muted: "44 44% 89%",
      mutedForeground: "194 12% 40%",
      accent: "175 59% 38%",
      accentForeground: "0 0% 100%",
      border: "44 35% 78%",
      charts: [
        "205 69% 45%",
        "175 59% 38%",
        "68 100% 35%",
        "45 100% 35%",
        "0 79% 50%",
      ],
    },
    vars: {
      background: "192 100% 11%",
      foreground: "180 9% 65%",
      card: "193 100% 8%",
      primary: "205 69% 49%",
      primaryForeground: "192 100% 10%",
      secondary: "194 81% 15%",
      muted: "194 81% 15%",
      mutedForeground: "192 13% 48%",
      accent: "175 59% 40%",
      accentForeground: "192 100% 10%",
      border: "193 79% 18%",
      charts: [
        "205 69% 49%",
        "175 59% 40%",
        "68 100% 40%",
        "45 100% 35%",
        "0 79% 53%",
      ],
    },
  },
  {
    id: "temple",
    name: "Temple",
    swatch: "#d8ff3e",
    vars: {
      background: "60 25% 5%",
      foreground: "60 30% 90%",
      card: "60 20% 8%",
      primary: "70 100% 62%",
      primaryForeground: "60 25% 8%",
      secondary: "60 12% 12%",
      muted: "60 12% 12%",
      mutedForeground: "60 8% 50%",
      accent: "70 100% 62%",
      accentForeground: "60 25% 8%",
      border: "60 12% 17%",
      charts: [
        "70 100% 62%",
        "95 90% 55%",
        "50 100% 60%",
        "160 80% 50%",
        "0 0% 90%",
      ],
    },
  },
  {
    id: "tokyo-night",
    name: "Tokyo Night",
    swatch: "#7aa2f7",
    vars: {
      background: "233 22% 13%",
      foreground: "227 70% 86%",
      card: "236 24% 10%",
      primary: "223 89% 72%",
      primaryForeground: "233 22% 12%",
      secondary: "232 25% 19%",
      muted: "232 25% 19%",
      mutedForeground: "228 22% 52%",
      accent: "261 85% 79%",
      accentForeground: "233 22% 12%",
      border: "230 24% 21%",
      charts: [
        "223 89% 72%",
        "83 51% 61%",
        "37 66% 64%",
        "349 89% 72%",
        "261 85% 79%",
      ],
    },
  },
  {
    id: "vercel",
    name: "Vercel",
    swatch: "#888888",
    lightVars: {
      background: "0 0% 96%",
      foreground: "0 0% 9%",
      card: "0 0% 100%",
      primary: "0 0% 9%",
      primaryForeground: "0 0% 100%",
      secondary: "0 0% 90%",
      muted: "0 0% 92%",
      mutedForeground: "0 0% 40%",
      accent: "212 100% 48%",
      accentForeground: "0 0% 100%",
      border: "0 0% 84%",
      charts: [
        "0 0% 9%",
        "212 100% 48%",
        "187 80% 42%",
        "38 95% 48%",
        "0 84% 55%",
      ],
    },
    vars: {
      background: "0 0% 0%",
      foreground: "0 0% 93%",
      card: "0 0% 4%",
      primary: "0 0% 100%",
      primaryForeground: "0 0% 0%",
      secondary: "0 0% 7%",
      muted: "0 0% 7%",
      mutedForeground: "0 0% 55%",
      accent: "212 100% 48%",
      accentForeground: "0 0% 100%",
      border: "0 0% 13%",
      charts: [
        "0 0% 98%",
        "212 100% 48%",
        "187 80% 50%",
        "38 95% 55%",
        "0 84% 60%",
      ],
    },
  },
  {
    id: "vs-code-plus",
    name: "VS Code Plus",
    swatch: "#3794ff",
    vars: {
      background: "0 0% 12%",
      foreground: "0 0% 83%",
      card: "0 0% 9%",
      primary: "212 100% 61%",
      primaryForeground: "0 0% 10%",
      secondary: "0 0% 15%",
      muted: "0 0% 15%",
      mutedForeground: "0 0% 55%",
      accent: "200 100% 66%",
      accentForeground: "0 0% 10%",
      border: "0 0% 18%",
      charts: [
        "212 100% 61%",
        "174 52% 55%",
        "55 40% 70%",
        "0 79% 62%",
        "284 38% 64%",
      ],
    },
  },
  {
    id: "basic",
    name: "Basic",
    swatch: "#0645ad",
    vars: {
      background: "0 0% 100%",
      foreground: "0 0% 0%",
      card: "0 0% 100%",
      primary: "218 93% 35%",
      primaryForeground: "0 0% 100%",
      secondary: "210 33% 93%",
      muted: "0 0% 96%",
      mutedForeground: "0 0% 33%",
      accent: "213 61% 89%",
      accentForeground: "218 93% 25%",
      border: "0 0% 75%",
      charts: [
        "218 93% 35%",
        "210 70% 55%",
        "0 0% 40%",
        "120 60% 30%",
        "0 70% 45%",
      ],
    },
  },
];

export function getColorThemeById(id: string | null | undefined): ColorTheme | null {
  if (!id) return null;
  return COLOR_THEMES.find((theme) => theme.id === id) ?? null;
}

export const MANAGED_CSS_PROPERTIES = [
  "--background",
  "--foreground",
  "--card-foreground",
  "--popover-foreground",
  "--secondary-foreground",
  "--sidebar-foreground",
  "--sidebar-accent-foreground",
  "--card",
  "--popover",
  "--sidebar",
  "--sidebar-background",
  "--primary",
  "--ring",
  "--sidebar-primary",
  "--sidebar-ring",
  "--primary-foreground",
  "--sidebar-primary-foreground",
  "--secondary",
  "--muted",
  "--sidebar-accent",
  "--muted-foreground",
  "--accent",
  "--accent-foreground",
  "--border",
  "--input",
  "--sidebar-border",
  "--chart-1",
  "--chart-2",
  "--chart-3",
  "--chart-4",
  "--chart-5",
] as const;

function toCssHsl(channels: string): string {
  return `hsl(${channels})`;
}

export function buildThemeCssPropertyMap(
  vars: ColorThemeVars,
): Record<(typeof MANAGED_CSS_PROPERTIES)[number], string> {
  return {
    "--background": toCssHsl(vars.background),
    "--foreground": toCssHsl(vars.foreground),
    "--card-foreground": toCssHsl(vars.foreground),
    "--popover-foreground": toCssHsl(vars.foreground),
    "--secondary-foreground": toCssHsl(vars.foreground),
    "--sidebar-foreground": toCssHsl(vars.foreground),
    "--sidebar-accent-foreground": toCssHsl(vars.foreground),
    "--card": toCssHsl(vars.card),
    "--popover": toCssHsl(vars.card),
    "--sidebar": toCssHsl(vars.card),
    "--sidebar-background": toCssHsl(vars.card),
    "--primary": toCssHsl(vars.primary),
    "--ring": toCssHsl(vars.primary),
    "--sidebar-primary": toCssHsl(vars.primary),
    "--sidebar-ring": toCssHsl(vars.primary),
    "--primary-foreground": toCssHsl(vars.primaryForeground),
    "--sidebar-primary-foreground": toCssHsl(vars.primaryForeground),
    "--secondary": toCssHsl(vars.secondary),
    "--muted": toCssHsl(vars.muted),
    "--sidebar-accent": toCssHsl(vars.muted),
    "--muted-foreground": toCssHsl(vars.mutedForeground),
    "--accent": toCssHsl(vars.accent),
    "--accent-foreground": toCssHsl(vars.accentForeground),
    "--border": toCssHsl(vars.border),
    "--input": toCssHsl(vars.border),
    "--sidebar-border": toCssHsl(vars.border),
    "--chart-1": toCssHsl(vars.charts[0]),
    "--chart-2": toCssHsl(vars.charts[1]),
    "--chart-3": toCssHsl(vars.charts[2]),
    "--chart-4": toCssHsl(vars.charts[3]),
    "--chart-5": toCssHsl(vars.charts[4]),
  };
}
