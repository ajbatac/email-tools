"use client";

import { useState } from "react";
import Image from "next/image";
import { ExternalLink, XIcon } from "lucide-react";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  BUY_ME_A_COFFEE_PAGE_ID,
  BUY_ME_A_COFFEE_URL,
  KOFI_URL,
} from "@/lib/site-config";

type SupportProviderId = "kofi" | "buymeacoffee";

interface SupportProvider {
  id: SupportProviderId;
  // Accessible name and tooltip.
  label: string;
  // Visible call-to-action, shown on wider screens only.
  cta?: string;
  title: string;
  host: string;
  profileUrl: string;
  // Same panel the official widgets open. It is only requested once the
  // visitor clicks, and it unloads again when the panel is closed.
  embedUrl: string;
  buttonClassName: string;
  icon: {
    src: string;
    width: number;
    height: number;
    className: string;
  };
}

// Apex host on purpose: www redirects there, and frame-src lists only it.
const BUY_ME_A_COFFEE_WIDGET_URL = `https://buymeacoffee.com/widget/page/${BUY_ME_A_COFFEE_PAGE_ID}?description=${encodeURIComponent(
  "Support Email Tools",
)}&color=${encodeURIComponent("#FFDD00")}`;

const SUPPORT_PROVIDERS: SupportProvider[] = [
  {
    id: "kofi",
    label: "Support me on Ko-fi",
    cta: "Support me",
    title: "Support Email Tools on Ko-fi",
    host: "ko-fi.com",
    profileUrl: KOFI_URL,
    embedUrl: `${KOFI_URL}/?hidefeed=true&widget=true&embed=true`,
    buttonClassName:
      "bg-[#00b9fe] text-[#111827] sm:h-14 sm:w-auto sm:rounded-2xl sm:px-4 sm:text-[15px] sm:font-bold",
    icon: {
      src: "https://storage.ko-fi.com/cdn/cup-border.png",
      width: 285,
      height: 229,
      className: "h-9 w-auto",
    },
  },
  {
    id: "buymeacoffee",
    label: "Buy Me a Coffee",
    title: "Buy Email Tools a coffee",
    host: "buymeacoffee.com",
    profileUrl: BUY_ME_A_COFFEE_URL,
    embedUrl: BUY_ME_A_COFFEE_WIDGET_URL,
    buttonClassName: "bg-[#FFDD00]",
    icon: {
      src: "https://cdn.buymeacoffee.com/widget/assets/coffee%20cup.svg",
      width: 35,
      height: 50,
      className: "size-9 object-contain",
    },
  },
];

function SupportLauncher({
  provider,
  isOpen,
  onToggle,
}: {
  provider: SupportProvider;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            onClick={onToggle}
            aria-label={provider.label}
            aria-expanded={isOpen}
            aria-haspopup="dialog"
            className={cn(
              "spring-transition flex h-16 w-16 cursor-pointer items-center justify-center gap-2 rounded-full shadow-[0_4px_8px_rgba(0,0,0,0.15)] hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-90",
              provider.buttonClassName,
            )}
          />
        }
      >
        <Image
          src={provider.icon.src}
          alt=""
          width={provider.icon.width}
          height={provider.icon.height}
          unoptimized
          className={provider.icon.className}
        />
        {provider.cta && (
          <span className="hidden sm:inline">{provider.cta}</span>
        )}
      </TooltipTrigger>
      <TooltipContent side="top">{provider.label}</TooltipContent>
    </Tooltip>
  );
}

/**
 * Floating Ko-fi and Buy Me a Coffee launchers. Each one opens the provider's
 * own panel on click, so no third-party script ever runs on Email Tools.
 */
export function SupportWidgets() {
  // `panel` lags behind `open` so the content stays mounted while closing.
  const [open, setOpen] = useState<SupportProviderId | null>(null);
  const [panel, setPanel] = useState<SupportProviderId>(SUPPORT_PROVIDERS[0].id);

  const activeProvider = SUPPORT_PROVIDERS.find((item) => item.id === panel);

  return (
    <>
      <div className="flex items-center gap-2">
        {SUPPORT_PROVIDERS.map((provider) => (
          <SupportLauncher
            key={provider.id}
            provider={provider}
            isOpen={open === provider.id}
            onToggle={() => {
              if (open === provider.id) {
                setOpen(null);
              } else {
                setPanel(provider.id);
                setOpen(provider.id);
              }
            }}
          />
        ))}
      </div>

      <Sheet
        open={open !== null}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setOpen(null);
          }
        }}
      >
        {activeProvider && (
          <SheetContent
            showCloseButton={false}
            side="bottom"
            // The ! flags override the sheet's built-in bottom-side geometry.
            className="h-[calc(100dvh-2.5rem)]! gap-0 overflow-hidden rounded-t-2xl p-0 sm:inset-x-auto! sm:right-6! sm:bottom-[6.25rem]! sm:h-[min(40rem,calc(100dvh-8.5rem))]! sm:w-[26rem] sm:rounded-2xl sm:border"
          >
            <SheetHeader className="flex-row items-start justify-between gap-3 border-b border-border/70">
              <div className="min-w-0 space-y-1">
                <SheetTitle className="text-left">
                  {activeProvider.title}
                </SheetTitle>
                <SheetDescription className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span>Loads {activeProvider.host} inside this panel.</span>
                  <a
                    href={activeProvider.profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-primary underline-offset-4 hover:underline"
                  >
                    Open in a new tab
                    <ExternalLink className="size-3" />
                  </a>
                </SheetDescription>
              </div>
              <SheetClose
                render={
                  <Button
                    variant="outline"
                    size="icon-sm"
                    className="shrink-0 rounded-full"
                  />
                }
              >
                <XIcon />
                <span className="sr-only">Close support panel</span>
              </SheetClose>
            </SheetHeader>

            <div className="relative min-h-0 flex-1 bg-muted/40">
              <p
                aria-hidden="true"
                className="absolute inset-0 grid place-items-center px-6 text-center text-xs text-muted-foreground"
              >
                Loading {activeProvider.host}&hellip;
              </p>
              {/* The payment flow inside the panel needs popups and its own
                  storage, so this frame stays unsandboxed like the official
                  widgets. Only valid policy features are listed in `allow`. */}
              <iframe
                title={activeProvider.title}
                src={activeProvider.embedUrl}
                allow="publickey-credentials-get *"
                className="absolute inset-0 h-full w-full border-0"
              />
            </div>
          </SheetContent>
        )}
      </Sheet>
    </>
  );
}
