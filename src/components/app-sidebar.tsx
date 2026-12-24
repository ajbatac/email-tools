"use client";

import { ToolLabel } from "@/components/tool-privacy";

import { Suspense, type ComponentProps } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  HOME_ITEM,
  RESOURCE_ITEMS,
  TOOL_GROUPS,
  isNavItemActive,
  type NavItem,
} from "@/config/navigation";
import {
  BRAND_LOGO_URL,
  BUY_ME_A_COFFEE_URL,
  KOFI_URL,
} from "@/lib/site-config";

function SidebarLink(props: ComponentProps<typeof Link>) {
  const { isMobile, setOpenMobile } = useSidebar();

  return (
    <Link
      {...props}
      onNavigate={isMobile ? () => setOpenMobile(false) : undefined}
    />
  );
}

function SidebarNavList({
  pathname,
  items,
  label,
}: {
  pathname: string;
  items: NavItem[];
  label: string;
}) {
  return (
    <SidebarMenu aria-label={label} className="gap-0.5">
      {items.map((item) => {
        const isActive = isNavItemActive(item, pathname);
        return (
          <SidebarMenuItem key={item.href}>
            <SidebarMenuButton
              isActive={isActive}
              aria-current={isActive ? "page" : undefined}
              tooltip={item.title}
              size="lg"
              className={cn(
                "spring-transition h-11 rounded-xl px-2.5",
                isActive
                  ? "bg-gradient-to-r from-primary/15 to-chart-2/15 font-semibold text-foreground ring-1 ring-primary/45"
                  : "hover:bg-muted/80",
              )}
              render={<SidebarLink href={item.href} />}
            >
              <div
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-lg shadow-xs",
                  item.gradientClass,
                )}
              >
                <item.icon className="size-4" strokeWidth={2.25} />
              </div>
              <ToolLabel tool={item} />
            </SidebarMenuButton>
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );
}

const sections = [...TOOL_GROUPS, { task: "Resources", items: RESOURCE_ITEMS }];

function SidebarNavigation({ pathname }: { pathname: string }) {
  return (
    <nav aria-label="Email Tools">
      <SidebarGroup className="py-0">
        <SidebarNavList pathname={pathname} items={[HOME_ITEM]} label="Home" />
      </SidebarGroup>
      {sections.map(({ task, items }) => (
        <SidebarGroup key={task} className="py-0.5">
          <SidebarGroupLabel className="h-6 text-[11px] font-bold tracking-wider text-muted-foreground uppercase group-data-[collapsible=icon]:hidden">
            {task}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarNavList pathname={pathname} items={items} label={task} />
          </SidebarGroupContent>
        </SidebarGroup>
      ))}
    </nav>
  );
}

function ActiveSidebarNavigation() {
  const pathname = usePathname();
  return <SidebarNavigation pathname={pathname} />;
}

export function AppSidebar() {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border/70 py-3 in-data-[mobile=true]:pr-14">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              tooltip="Email Tools"
              className="h-auto rounded-2xl py-2 group-data-[collapsible=icon]:h-8! group-data-[collapsible=icon]:py-0!"
              render={<SidebarLink href="/" />}
            >
              <Image
                src={BRAND_LOGO_URL}
                alt="Email Tools logo"
                width={52}
                height={52}
                unoptimized
                className="size-13 shrink-0 object-contain group-data-[collapsible=icon]:size-7!"
              />
              <div className="grid flex-1 text-left leading-tight">
                <span className="truncate text-base font-extrabold tracking-tight">
                  Email Tools
                </span>
                <span className="truncate text-xs font-medium text-primary">
                  by emailsig.website
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="px-1.5 py-2 group-data-[collapsible=icon]:overflow-y-auto">
        <Suspense fallback={<SidebarNavigation pathname="/" />}>
          <ActiveSidebarNavigation />
        </Suspense>
      </SidebarContent>

      <SidebarFooter className="gap-2.5 border-t border-sidebar-border/70 p-3 group-data-[collapsible=icon]:hidden">
        <div className="flex flex-col items-start gap-2">
          <a
            href={KOFI_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="spring-transition hover:scale-[1.02]"
          >
            <Image
              src="https://storage.ko-fi.com/cdn/kofi6.png?v=6"
              alt="Buy Me a Coffee at ko-fi.com"
              width={143}
              height={36}
              unoptimized
              className="h-9 w-auto"
            />
          </a>
          <a
            href={BUY_ME_A_COFFEE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="spring-transition hover:scale-[1.02]"
          >
            <Image
              src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png"
              alt="Buy Me A Coffee"
              width={217}
              height={60}
              unoptimized
              className="h-10 w-auto"
            />
          </a>
        </div>

        <a
          href="https://www.emailsig.website"
          target="_blank"
          rel="noreferrer"
          className="spring-transition flex items-center justify-between rounded-xl bg-gradient-to-r from-primary to-chart-2 px-3 py-2 text-xs font-bold text-primary-foreground shadow-sm hover:opacity-95"
        >
          <span>emailsig.website</span>
          <span className="rounded-md bg-background/90 px-1.5 py-0.5 text-[10px] font-extrabold text-foreground">
            HOME
          </span>
        </a>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
