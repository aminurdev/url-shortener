"use client";

import * as React from "react";
import {
  BarChart3,
  Home,
  Link2,
  QrCode,
  Settings,
} from "lucide-react";

import { NavMain } from "@/components/dashboard/nav-main";
import { NavUser } from "@/components/dashboard/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";
import { useAuth } from "@/hooks/use-auth";
import { UserSkeleton } from "../skeleton/user";
import NavLogo from "./nav-logo";
import CreateNew from "./create-new-link";

const navItems = [
  {
    title: "Overview",
    url: "/dashboard",
    icon: Home,
  },
  {
    title: "Links",
    url: "/dashboard/links",
    icon: Link2,
  },
  {
    title: "QR Codes",
    url: "/dashboard/qr-codes",
    icon: QrCode,
  },
  {
    title: "Analytics",
    url: "/dashboard/analytics",
    icon: BarChart3,
  },
  {
    title: "Settings",
    url: "/dashboard/settings",
    icon: Settings,
  },
];

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { user } = useAuth();
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="border-b border-sidebar-border pb-3">
        <NavLogo />
        <CreateNew />
      </SidebarHeader>
      <SidebarContent className="pt-2">
        <NavMain items={navItems} />
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border pt-2">
        {user ? <NavUser user={user} /> : <UserSkeleton />}
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
