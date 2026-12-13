import { TempMailTool } from "@/components/temp-mail-tool";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "Temporary Disposable Email",
  description:
    "Instant zero-signup 30-minute burner inbox with real-time polling, tracker stripping, sandboxed preview, and automatic OTP code extraction.",
  path: "/temp-mail",
});

export default function TempMailPage() {
  return <TempMailTool />;
}
