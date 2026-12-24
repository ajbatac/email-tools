import { Lightbulb } from "lucide-react";
import { FeatureBoard } from "@/components/feature-board";
import { ToolHero } from "@/components/tool-hero";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "Feature requests",
  description:
    "Search community ideas, vote for improvements and suggest new email tools without signing up.",
  path: "/requests",
});

export default function RequestsPage() {
  return (
    <section className="mx-auto w-full max-w-4xl space-y-6">
      <ToolHero
        title="Feature requests"
        description="What would make your work easier? Vote for an idea or suggest one of your own. No account needed."
        icon={Lightbulb}
        gradientClass="bg-gradient-to-br from-amber-400 to-orange-600 text-white"
      />
      <FeatureBoard />
    </section>
  );
}
