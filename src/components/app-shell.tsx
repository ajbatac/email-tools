import { Suspense, type ReactNode } from "react";

import { AppSidebar } from "@/components/app-sidebar";
import { BackToTop } from "@/components/back-to-top";
import { RecentToolTracker } from "@/components/recent-tools";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SupportWidgets } from "@/components/support-widgets";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <Suspense fallback={null}>
          <RecentToolTracker />
        </Suspense>
        <AppSidebar />
        <SidebarInset className="@container/workspace relative bg-[radial-gradient(ellipse_at_top_right,color-mix(in_srgb,var(--primary)_14%,transparent),transparent_48%),radial-gradient(ellipse_at_top_left,color-mix(in_srgb,var(--chart-2)_14%,transparent),transparent_48%)]">
          <SiteHeader />
          <div className="@container/content flex min-w-0 flex-1 flex-col px-3 py-4 @sm/workspace:px-5 @sm/workspace:py-6 @3xl/workspace:px-8 @3xl/workspace:py-8">
            {children}
          </div>
          <SiteFooter />
          {/* Lower-right stack. BackToTop joins it in normal flow so it
              always sits right above the support launchers. */}
          <div className="fixed right-4 bottom-4 z-40 flex flex-col items-center gap-3 sm:right-6 sm:bottom-6">
            <BackToTop className="static" />
            <SupportWidgets />
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
