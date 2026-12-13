import type { ReactNode } from "react";

import { AppSidebar } from "@/components/app-sidebar";
import { BackToTop } from "@/components/back-to-top";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset className="relative bg-[radial-gradient(ellipse_at_top_right,color-mix(in_srgb,var(--primary)_14%,transparent),transparent_48%),radial-gradient(ellipse_at_top_left,color-mix(in_srgb,var(--chart-2)_14%,transparent),transparent_48%)]">
          <SiteHeader />
          <div className="flex flex-1 flex-col px-4 py-6 sm:px-8 sm:py-8">
            {children}
          </div>
          <SiteFooter />
          <BackToTop />
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
