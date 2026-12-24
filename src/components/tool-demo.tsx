"use client";

import { useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import { WizardIcon } from "@/components/icons/wizard-icon";
import { Button } from "@/components/ui/button";
import { TOOL_ITEMS } from "@/config/navigation";
import type { ToolPath } from "@/config/tool-privacy";

type DemoModule = typeof import("./demo-content");

export function ToolDemo({ path }: { path: ToolPath }) {
  const [demoModule, setModule] = useState<DemoModule | null>(null);
  const [failed, setFailed] = useState(false);
  function loadDemo() {
    if (demoModule) return;
    setFailed(false);
    import("./demo-content").then(setModule).catch(() => setFailed(true));
  }
  const tool = TOOL_ITEMS.find((item) => item.href === path)!;
  return (
    <Dialog.Root
      onOpenChange={(open) => {
        if (open) loadDemo();
      }}
    >
      <Dialog.Trigger
        render={<Button variant="outline" />}
        aria-label={`Try demo for ${tool.title}`}
        className="relative z-10 min-h-11 rounded-full"
      >
        <WizardIcon aria-hidden="true" />
        Try demo
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/50" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 flex max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-3xl border bg-popover text-popover-foreground shadow-2xl outline-none">
          <div className="flex items-start justify-between gap-2 border-b p-4 sm:p-5">
            <div className="space-y-1">
              <Dialog.Title className="text-xl font-bold">
                {tool.title} demo
              </Dialog.Title>
              <Dialog.Description className="text-sm text-muted-foreground">
                Fictional data. Demo inputs stay in this window and clear when
                you close it.
              </Dialog.Description>
            </div>
            <Dialog.Close
              render={<Button variant="ghost" size="icon" />}
              className="size-11"
              aria-label="Close demo"
            >
              <X />
            </Dialog.Close>
          </div>
          <div className="overflow-y-auto overscroll-contain p-4 sm:p-5">
            {demoModule ? (
              <demoModule.default path={path} />
            ) : failed ? (
              <div role="alert" className="space-y-3">
                <p>
                  Couldn’t load the demo. Check your connection and try again.
                </p>
                <Button onClick={loadDemo}>Retry demo</Button>
              </div>
            ) : (
              <p role="status">Loading demo...</p>
            )}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
