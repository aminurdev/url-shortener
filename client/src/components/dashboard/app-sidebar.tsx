"use client";

import { ChartArea, Home, Link2, LucideIcon, Plus, QrCode } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ComponentProps, useEffect } from "react";
import { LogoMark } from "@/components/logo";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { NavUser } from "./nav-user";

export const NAV_ITEMS: { title: string; url: string; icon: LucideIcon }[] = [
  { title: "Overview", url: "/dashboard", icon: Home },
  { title: "Links", url: "/dashboard/links", icon: Link2 },
  { title: "QR codes", url: "/dashboard/qr-codes", icon: QrCode },
  { title: "Analytics", url: "/dashboard/analytics", icon: ChartArea },
];

const isActive = (url: string, pathname: string) =>
  url === "/dashboard" ? pathname === url : pathname.startsWith(url);

export function AppSidebar(props: ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();

  // The mobile drawer stays open across client-side navigation otherwise
  useEffect(() => setOpenMobile(false), [pathname, setOpenMobile]);

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="gap-3 p-3 group-data-[collapsible=icon]:p-2">
        <Link href="/dashboard" className="flex h-9 items-center gap-2.5 overflow-hidden">
          <LogoMark />
          <span className="text-lg font-semibold tracking-tight text-foreground group-data-[collapsible=icon]:hidden">
            Shorten
          </span>
        </Link>
        <Button asChild className="group-data-[collapsible=icon]:h-8 group-data-[collapsible=icon]:w-8 group-data-[collapsible=icon]:p-0">
          <Link href="/dashboard/links/create" aria-label="Create link">
            <Plus />
            <span className="group-data-[collapsible=icon]:hidden">Create link</span>
          </Link>
        </Button>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup className="px-3 group-data-[collapsible=icon]:px-2">
          <SidebarMenu>
            {NAV_ITEMS.map(({ title, url, icon: Icon }) => (
              <SidebarMenuItem key={url}>
                <SidebarMenuButton
                  asChild
                  tooltip={title}
                  isActive={isActive(url, pathname)}
                  className="h-9 gap-3 [&>svg]:text-muted-foreground data-[active=true]:[&>svg]:text-primary"
                >
                  <Link href={url} aria-current={isActive(url, pathname) ? "page" : undefined}>
                    <Icon />
                    <span>{title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
