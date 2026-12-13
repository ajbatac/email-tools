"use client";

import { useSyncExternalStore } from "react";

import {
  getColorThemeId,
  setColorTheme,
  subscribeColorTheme,
} from "@/lib/colorTheme";

export function useColorTheme() {
  const themeId = useSyncExternalStore(
    subscribeColorTheme,
    getColorThemeId,
    () => null,
  );

  return {
    themeId,
    setColorTheme,
  };
}
