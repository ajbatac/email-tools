import {
  buildThemeCssPropertyMap,
  COLOR_THEMES,
  type ColorTheme,
  getColorThemeById,
  getVarsForMode,
  MANAGED_CSS_PROPERTIES,
} from "@/config/themes";

export { buildThemeCssPropertyMap, COLOR_THEMES };

const STORAGE_KEY = "color-theme";

let currentThemeId: string | null = null;
let initialized = false;
let observerInitialized = false;
const listeners = new Set<() => void>();

function isDarkModeActive(): boolean {
  if (typeof document === "undefined") return false;
  return document.documentElement.classList.contains("dark");
}

function applyThemeToDom(theme: ColorTheme | null): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;

  if (!theme) {
    for (const prop of MANAGED_CSS_PROPERTIES) {
      root.style.removeProperty(prop);
    }
    root.removeAttribute("data-basic-theme");
    return;
  }

  const vars = getVarsForMode(theme, isDarkModeActive());
  const propMap = buildThemeCssPropertyMap(vars);
  for (const prop of MANAGED_CSS_PROPERTIES) {
    root.style.setProperty(prop, propMap[prop]);
  }

  if (theme.id === "basic") {
    root.setAttribute("data-basic-theme", "true");
  } else {
    root.removeAttribute("data-basic-theme");
  }
}

function ensureObserver(): void {
  if (
    observerInitialized ||
    typeof document === "undefined" ||
    typeof MutationObserver === "undefined"
  ) {
    return;
  }

  observerInitialized = true;
  const observer = new MutationObserver(() => {
    const active = getColorThemeById(currentThemeId);
    if (active) {
      applyThemeToDom(active);
    }
  });

  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
}

function ensureInitialized(): void {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  ensureObserver();

  try {
    const storedId = window.localStorage.getItem(STORAGE_KEY);
    const theme = getColorThemeById(storedId);
    if (theme) {
      currentThemeId = theme.id;
      applyThemeToDom(theme);
    }
  } catch {
    // Ignore storage read failures; in-memory defaults remain active.
  }
}

export function getColorThemeId(): string | null {
  if (typeof window === "undefined") return null;
  ensureInitialized();
  return currentThemeId;
}

export function setColorTheme(id: string | null): void {
  if (typeof window !== "undefined") {
    ensureObserver();
    initialized = true;
  }

  const matched = getColorThemeById(id);
  currentThemeId = matched ? matched.id : null;

  applyThemeToDom(matched);

  if (typeof window !== "undefined") {
    try {
      if (currentThemeId) {
        window.localStorage.setItem(STORAGE_KEY, currentThemeId);
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Selection still succeeds in memory when storage is unavailable.
    }
  }

  for (const listener of listeners) {
    listener();
  }
}

export function subscribeColorTheme(callback: () => void): () => void {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}
