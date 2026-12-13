"use client";

import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wand } from "lucide-react";

import { GitHubIcon } from "@/components/icons/github-icon";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ColorThemeSelector } from "@/components/ui/color-theme-selector";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { getActiveNavItem } from "@/config/navigation";
import { BRAND_LOGO_URL } from "@/lib/site-config";

function CurrentPageTitle() {
  const pathname = usePathname();
  const activeItem = getActiveNavItem(pathname);

  return (
    <BreadcrumbPage className="font-semibold text-foreground">
      {activeItem.title}
    </BreadcrumbPage>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border/80 bg-background/90 px-4 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-2.5">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mr-1 data-vertical:h-5 data-vertical:self-center"
        />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink
                className="inline-flex items-center gap-2.5 font-bold text-foreground"
                render={<Link href="/" />}
              >
                <Image
                  src={BRAND_LOGO_URL}
                  alt="Email Tools logo"
                  width={28}
                  height={28}
                  unoptimized
                  className="size-7 shrink-0 object-contain"
                />
                <span className="hidden text-sm font-extrabold tracking-tight sm:inline">
                  Email Tools
                </span>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <Suspense fallback={<BreadcrumbPage>Main</BreadcrumbPage>}>
                <CurrentPageTitle />
              </Suspense>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="flex items-center gap-2">
        <ColorThemeSelector />
        <ThemeToggle />
        <a
          href="https://www.emailsig.website"
          target="_blank"
          rel="noreferrer"
          className="spring-transition hidden items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground shadow-xs hover:scale-[1.03] sm:inline-flex"
        >
          <Wand className="size-3.5" />
          emailsig.website
        </a>
        <a
          href="https://github.com/ajbatac/email-tools"
          target="_blank"
          rel="noreferrer"
          className="spring-transition inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground hover:border-primary/50 hover:bg-muted"
        >
          <GitHubIcon className="size-3.5 shrink-0" />
          GitHub
        </a>
      </div>
    </header>
  );
}
