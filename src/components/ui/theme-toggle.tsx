"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Check, Moon, Sun } from "lucide-react";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function subscribeNoop(): () => void {
  return () => {};
}

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );

  const isDark = mounted && resolvedTheme === "dark";
  const currentModeLabel = isDark ? "Dark" : "Light";

  function selectMode(mode: "light" | "dark") {
    setTheme(mode);
    try {
      window.localStorage.setItem("theme", mode);
    } catch {
      // Ignore storage write errors.
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label={`Toggle display mode. Current mode: ${currentModeLabel}`}
            className="min-h-11 min-w-11 rounded-full px-2.5"
          />
        }
      >
        {isDark ? (
          <Moon aria-hidden="true" className="size-4" />
        ) : (
          <Sun aria-hidden="true" className="size-4" />
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-36">
        <DropdownMenuItem
          aria-checked={!isDark}
          onClick={() => selectMode("light")}
          className="flex items-center justify-between gap-2"
        >
          <span className="flex items-center gap-2">
            <Sun aria-hidden="true" className="size-4" />
            <span>Light</span>
          </span>
          <Check
            aria-hidden="true"
            className={cn("size-3.5", !isDark ? "opacity-100" : "opacity-0")}
          />
        </DropdownMenuItem>
        <DropdownMenuItem
          aria-checked={isDark}
          onClick={() => selectMode("dark")}
          className="flex items-center justify-between gap-2"
        >
          <span className="flex items-center gap-2">
            <Moon aria-hidden="true" className="size-4" />
            <span>Dark</span>
          </span>
          <Check
            aria-hidden="true"
            className={cn("size-3.5", isDark ? "opacity-100" : "opacity-0")}
          />
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
