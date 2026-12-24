import Link from "next/link";
import { ChevronDown, ShieldCheck } from "lucide-react";
import { TOOL_PRIVACY, type ToolPath } from "@/config/tool-privacy";

export function ToolPrivacy({ path }: { path: ToolPath }) {
  const { label, detail } = TOOL_PRIVACY[path];
  return (
    <details className="group/privacy relative z-10 w-fit max-w-full text-sm">
      <summary
        title={detail}
        className="flex min-h-11 w-fit cursor-pointer list-none items-center gap-1.5 rounded-md text-xs font-semibold text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden"
      >
        <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
        {label}
        <ChevronDown
          className="size-3.5 transition-transform group-open/privacy:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <p className="max-w-xl pb-2 leading-relaxed text-muted-foreground">
        {detail}{" "}
        <Link
          href="/privacy"
          className="font-medium text-foreground underline underline-offset-4"
        >
          Privacy policy
        </Link>
      </p>
    </details>
  );
}

export function ToolLabel({ tool }: { tool: { title: string; href: string } }) {
  const privacy = Object.hasOwn(TOOL_PRIVACY, tool.href)
    ? TOOL_PRIVACY[tool.href as ToolPath]
    : null;
  return (
    <span className="min-w-0">
      {tool.title}
      {privacy && (
        <span className="block text-xs font-normal leading-tight text-muted-foreground">
          {privacy.label}
        </span>
      )}
    </span>
  );
}
