"use client";

import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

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
import { getActiveNavItem } from "@/config/navigation";
import { BRAND_LOGO_URL } from "@/lib/site-config";

function CurrentPageTitle() {
  const pathname = usePathname();
  const activeItem = getActiveNavItem(pathname);

  return <BreadcrumbPage>{activeItem.title}</BreadcrumbPage>;
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-4 border-b bg-background/95 px-4 backdrop-blur supports-backdrop-filter:bg-background/60">
      <div className="flex items-center gap-2">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mr-2 data-vertical:h-4 data-vertical:self-center"
        />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink
                className="inline-flex items-center gap-2 font-medium text-foreground"
                render={<Link href="/" />}
              >
                <Image
                  src={BRAND_LOGO_URL}
                  alt="Email Tools logo"
                  width={22}
                  height={22}
                  unoptimized
                  className="size-5.5 rounded-sm object-contain"
                />
                <span className="hidden sm:inline">Email Tools</span>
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

      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <a
          href="https://github.com/ajbatac/email-tools"
          target="_blank"
          rel="noreferrer"
          className="rounded-md border px-2 py-0.5 font-medium transition-colors hover:bg-muted hover:text-foreground"
        >
          GitHub
        </a>
      </div>
    </header>
  );
}
