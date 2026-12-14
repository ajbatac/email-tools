"use client";

import { Check, ChevronDown } from "lucide-react";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { COLOR_THEMES, getColorThemeById } from "@/config/themes";
import { useColorTheme } from "@/hooks/useColorTheme";

const DEFAULT_THEME_LABEL = "Email Tools";
const DEFAULT_CHIP_BG = "hsl(210 40% 98%)";
const DEFAULT_CHIP_SWATCH = "#10B981";
const DEFAULT_PREVIEW_SWATCHES = [
  "#0B1120",
  "#10B981",
  "#7C3AED",
  "#FFDD00",
] as const;

export function ColorThemeSelector() {
  const { themeId, setColorTheme } = useColorTheme();
  const activeTheme = getColorThemeById(themeId);
  const currentName = activeTheme?.name ?? DEFAULT_THEME_LABEL;

  const chipBackground = activeTheme
    ? `hsl(${activeTheme.vars.background})`
    : DEFAULT_CHIP_BG;
  const chipColor = activeTheme ? activeTheme.swatch : DEFAULT_CHIP_SWATCH;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label={`Color theme menu. Current theme: ${currentName}`}
            className="min-h-11 min-w-11 gap-2 rounded-full px-2 text-xs font-semibold @xl/workspace:px-3"
          />
        }
      >
        <span
          aria-hidden="true"
          className="inline-flex size-6 items-center justify-center rounded-md border border-border/80 text-[11px] font-extrabold shadow-xs"
          style={{ backgroundColor: chipBackground, color: chipColor }}
        >
          Aa
        </span>
        <span className="hidden max-w-28 truncate @4xl/workspace:inline">
          {currentName}
        </span>
        <ChevronDown
          aria-hidden="true"
          className="hidden size-3.5 text-muted-foreground @xl/workspace:block"
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="max-h-[70vh] w-[15rem] overflow-y-auto"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="text-[11px] font-bold tracking-wider uppercase text-muted-foreground">
            Color Theme
          </DropdownMenuLabel>
          <DropdownMenuSeparator />

        <DropdownMenuItem
          aria-checked={themeId === null}
          onClick={() => setColorTheme(null)}
          className="flex items-center justify-between gap-2 py-2"
        >
          <span className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-flex size-6 shrink-0 items-center justify-center rounded border border-border/80 text-[11px] font-bold"
              style={{
                backgroundColor: DEFAULT_CHIP_BG,
                color: DEFAULT_CHIP_SWATCH,
              }}
            >
              Aa
            </span>
            <span className="truncate font-medium">{DEFAULT_THEME_LABEL}</span>
          </span>
          <span className="flex shrink-0 items-center gap-1.5">
            <span aria-hidden="true" className="flex items-center gap-0.5">
              {DEFAULT_PREVIEW_SWATCHES.map((hex, index) => (
                <span
                  key={index}
                  className="size-2.5 rounded-full border border-black/15 dark:border-white/15"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </span>
            <Check
              aria-hidden="true"
              className={cn(
                "size-3.5",
                themeId === null ? "opacity-100" : "opacity-0",
              )}
            />
          </span>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        {COLOR_THEMES.map((theme) => {
          const isSelected = themeId === theme.id;
          const swatches = [
            `hsl(${theme.vars.background})`,
            `hsl(${theme.vars.primary})`,
            `hsl(${theme.vars.accent})`,
            `hsl(${theme.vars.charts[0]})`,
          ];

          return (
            <DropdownMenuItem
              key={theme.id}
              aria-checked={isSelected}
              onClick={() => setColorTheme(theme.id)}
              className="flex items-center justify-between gap-2 py-2"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span
                  aria-hidden="true"
                  className="inline-flex size-6 shrink-0 items-center justify-center rounded border border-border/80 text-[11px] font-bold"
                  style={{
                    backgroundColor: `hsl(${theme.vars.background})`,
                    color: theme.swatch,
                  }}
                >
                  Aa
                </span>
                <span className="truncate font-medium">{theme.name}</span>
              </span>
              <span className="flex shrink-0 items-center gap-1.5">
                <span aria-hidden="true" className="flex items-center gap-0.5">
                  {swatches.map((color, index) => (
                    <span
                      key={index}
                      className="size-2.5 rounded-full border border-black/15 dark:border-white/15"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </span>
                <Check
                  aria-hidden="true"
                  className={cn(
                    "size-3.5",
                    isSelected ? "opacity-100" : "opacity-0",
                  )}
                />
              </span>
            </DropdownMenuItem>
          );
        })}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
