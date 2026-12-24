"use client";

import { useSyncExternalStore } from "react";
import { TOOL_ITEMS } from "@/config/navigation";
import { savedToolIds } from "@/lib/recent-tools";

export const toolIds: string[] = TOOL_ITEMS.map(({ href }) => href);

function createToolList(key: string) {
  function read() {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function write(ids: string[]) {
    try {
      if (ids.length) window.localStorage.setItem(key, JSON.stringify(ids));
      else window.localStorage.removeItem(key);
      window.dispatchEvent(new Event(key));
      return true;
    } catch {
      return false;
    }
  }

  function subscribe(refresh: () => void) {
    function onStorage(event: StorageEvent) {
      if (event.key === key || event.key === null) refresh();
    }
    window.addEventListener("storage", onStorage);
    window.addEventListener(key, refresh);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(key, refresh);
    };
  }

  return { read, write, subscribe };
}

export const historyList = createToolList("email-tools:recent");
const favorites = createToolList("email-tools:favorites");

export function useFavoriteIds() {
  const raw = useSyncExternalStore(
    favorites.subscribe,
    favorites.read,
    () => null,
  );
  return savedToolIds(raw, toolIds);
}

export function toggleFavorite(id: string) {
  if (!toolIds.includes(id)) return false;
  const ids = savedToolIds(favorites.read(), toolIds);
  return favorites.write(
    ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id],
  );
}
