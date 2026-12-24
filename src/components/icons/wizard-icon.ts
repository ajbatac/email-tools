import { createLucideIcon } from "lucide-react";

export const WizardIcon = createLucideIcon({
  name: "wizard",
  size: 24,
  node: [
    ["path", { d: "M5 16 10 5l8-3-4 6 5 8", key: "crown" }],
    ["path", { d: "M7 12q5 2 10 0", key: "band" }],
    ["path", { d: "M5 16q7 2 14 0l3 3q-10 5-20 0z", key: "brim" }],
  ],
});
