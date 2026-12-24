"use client";

import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { WizardIcon } from "@/components/icons/wizard-icon";
import { CommandPalette } from "@/components/command-palette";
import { GitHubIcon } from "@/components/icons/github-icon";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ColorThemeSelector } from "@/components/ui/color-theme-selector";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { getActiveNavItem } from "@/config/navigation";
import { BRAND_LOGO_URL } from "@/lib/site-config";

function CurrentPageTitle() {
  const pathname = usePathname();
  const activeItem = getActiveNavItem(pathname);

  return (
    <BreadcrumbPage title={activeItem.title} className="truncate font-semibold text-foreground">
      {activeItem.title}
    </BreadcrumbPage>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-2 border-b border-border/80 bg-background/90 px-3 backdrop-blur-md @xl/workspace:gap-4 @xl/workspace:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-1 @xl/workspace:gap-2.5">
        <SidebarTrigger className="-ml-1 size-11 shrink-0" />
        <Breadcrumb className="min-w-0">
          <BreadcrumbList className="flex-nowrap gap-1 @xl/workspace:gap-2">
            <BreadcrumbItem className="shrink-0">
              <BreadcrumbLink
                aria-label="Email Tools home"
                className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-md font-bold whitespace-nowrap text-foreground"
                render={<Link href="/" />}
              >
                <Image
                  src={BRAND_LOGO_URL}
                  alt=""
                  width={28}
                  height={28}
                  unoptimized
                  className="size-7 shrink-0 object-contain"
                />
                <span className="hidden text-sm font-extrabold tracking-tight @2xl/workspace:inline">
                  Email Tools
                </span>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="hidden shrink-0 @sm/workspace:block" />
            <BreadcrumbItem className="min-w-0 @max-[22.5rem]/workspace:sr-only">
              <Suspense fallback={<BreadcrumbPage>Main</BreadcrumbPage>}>
                <CurrentPageTitle />
              </Suspense>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="flex shrink-0 items-center gap-1 @xl/workspace:gap-2">
        <CommandPalette />
        <ColorThemeSelector />
        <ThemeToggle />
        <a
          href="https://www.emailsig.website"
          target="_blank"
          rel="noreferrer"
          className="spring-transition hidden min-h-11 items-center gap-1.5 rounded-full bg-primary px-3 text-xs font-bold text-primary-foreground shadow-xs hover:scale-[1.03] @4xl/workspace:inline-flex"
        >
          <WizardIcon className="size-3.5" />
          emailsig.website
        </a>
        <a
          href="https://github.com/ajbatac/email-tools"
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub"
          className="spring-transition inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full border border-border bg-card text-xs font-semibold text-foreground hover:border-primary/50 hover:bg-muted @xl/workspace:px-3"
        >
          <GitHubIcon className="size-3.5 shrink-0" />
          <span className="hidden @xl/workspace:inline">GitHub</span>
        </a>
      </div>
    </header>
  );
}
