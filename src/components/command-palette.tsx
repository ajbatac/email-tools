"use client";

import { ToolLabel } from "@/components/tool-privacy";
import { Dialog } from "@base-ui/react/dialog";
import { ArrowRight, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { Button } from "@/components/ui/button";
import { searchTools } from "@/config/navigation";

const subscribe = () => () => {};

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const shortcut = useSyncExternalStore(
    subscribe,
    () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K"),
    () => "",
  );

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event.altKey ||
        event.shiftKey ||
        !(event.metaKey || event.ctrlKey) ||
        event.key.toLowerCase() !== "k"
      )
        return;

      // Leave other modal interactions (including the mobile sidebar) alone.
      if (
        !open &&
        document.querySelector(
          '[role="dialog"], [role="alertdialog"], dialog[open]',
        )
      ) {
        return;
      }
      event.preventDefault();
      if (event.repeat) return;
      if (!open) {
        const active = document.activeElement;
        previousFocus.current =
          active instanceof HTMLElement && active !== document.body
            ? active
            : null;
      }
      setOpen(!open);
    }

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [open]);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        render={<Button variant="outline" />}
        aria-label="Open command palette"
        aria-keyshortcuts="Control+K Meta+K"
        title="Find a tool (Ctrl+K or ⌘K)"
        onClick={() => {
          previousFocus.current = null;
        }}
        className="h-11 min-w-11 gap-2 rounded-full px-0 @xl/workspace:px-3"
      >
        <Search />
        <span className="hidden @3xl/workspace:inline">Find a tool</span>
        <kbd className="hidden text-xs text-muted-foreground @xl/workspace:inline">
          {shortcut}
        </kbd>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 motion-safe:transition-opacity motion-safe:duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup
          initialFocus={input}
          finalFocus={() => previousFocus.current ?? true}
          className="fixed top-[5dvh] left-1/2 z-50 flex max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-lg -translate-x-1/2 flex-col overflow-hidden rounded-2xl bg-popover text-popover-foreground shadow-2xl outline-none motion-safe:transition-[opacity,translate] motion-safe:duration-150 motion-safe:ease-out sm:top-[12dvh] sm:max-h-[76dvh] data-ending-style:opacity-0 data-starting-style:translate-y-1 data-starting-style:opacity-0"
        >
          <Dialog.Title className="sr-only">Command palette</Dialog.Title>
          <ToolPicker input={input} onClose={() => setOpen(false)} />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function ToolPicker({
  input,
  onClose,
}: {
  input: React.RefObject<HTMLInputElement | null>;
  onClose: () => void;
}) {
  const router = useRouter();
  const listId = useId();
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const tools = searchTools(query);
  const selected = tools[index];

  function choose(href: string) {
    onClose();
    router.push(href);
  }

  return (
    <>
      <div className="flex items-center gap-3 border-b py-2 pr-2 pl-5 focus-within:border-primary">
        <Search
          aria-hidden="true"
          className="size-5 shrink-0 text-muted-foreground"
        />
        <input
          ref={input}
          role="combobox"
          aria-label="Find a tool"
          aria-autocomplete="list"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={selected ? `${listId}-${index}` : undefined}
          placeholder="Search tools or tasks…"
          autoComplete="off"
          spellCheck={false}
          className="h-11 min-w-0 flex-1 text-base outline-none placeholder:text-muted-foreground"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setIndex(0);
            document.getElementById(listId)?.scrollTo(0, 0);
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing || !selected) return;
            if (event.key === "Enter") {
              event.preventDefault();
              choose(selected.href);
            } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              const delta = event.key === "ArrowDown" ? 1 : -1;
              const next = (index + delta + tools.length) % tools.length;
              setIndex(next);
              document
                .getElementById(`${listId}-${next}`)
                ?.scrollIntoView({ block: "nearest" });
            }
          }}
        />
        <Dialog.Close
          render={<Button variant="ghost" size="icon" />}
          aria-label="Close command palette"
          className="size-11 rounded-full"
        >
          <X />
        </Dialog.Close>
      </div>
      <div
        id={listId}
        role="listbox"
        aria-label="Email tools"
        className="overflow-y-auto overscroll-contain p-2 empty:hidden"
      >
        {tools.map((tool, position) => (
          <div
            key={tool.href}
            id={`${listId}-${position}`}
            role="option"
            aria-selected={index === position}
            onPointerMove={(event) => {
              if (event.pointerType === "mouse") setIndex(position);
            }}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => choose(tool.href)}
            className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium aria-selected:bg-muted aria-selected:font-semibold"
          >
            <tool.icon aria-hidden="true" className="size-5 shrink-0" />
            <ToolLabel tool={tool} />
            {index === position && (
              <ArrowRight aria-hidden="true" className="ml-auto size-4" />
            )}
          </div>
        ))}
      </div>
      <p
        role="status"
        className="p-6 text-sm text-muted-foreground empty:hidden"
      >
        {!selected && "No tools found. Try “headers” or “verify”."}
      </p>
      <div
        aria-hidden="true"
        className="hidden gap-5 border-t px-5 py-3 text-xs text-muted-foreground sm:flex"
      >
        <span>↑ ↓ Navigate</span>
        <span>Enter to open</span>
        <span className="ml-auto">Esc to close</span>
      </div>
    </>
  );
}
