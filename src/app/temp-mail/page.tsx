import type { Metadata } from "next";

import { TempMailTool } from "@/components/temp-mail-tool";

export const metadata: Metadata = {
  title: "Temporary Disposable Email",
  description:
    "Instant zero-signup 30-minute burner inbox with real-time polling, tracker stripping, sandboxed preview, and automatic OTP code extraction.",
  alternates: {
    canonical: "/temp-mail",
  },
};

export default function TempMailPage() {
  return <TempMailTool />;
}
