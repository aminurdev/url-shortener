import React from "react";
import Link from "next/link";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "../ui/sidebar";
import { Link2 } from "lucide-react";

const NavLogo = () => {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton size="lg" asChild>
          <Link href="/dashboard">
            <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-blue-500 text-white shadow-sm">
              <Link2 className="size-4" strokeWidth={2.4} />
            </div>
            <div className="grid flex-1 text-left leading-tight">
              <span className="truncate text-lg font-bold tracking-tight">
                Shorten
              </span>
              <span className="truncate text-[11px] text-muted-foreground">
                Link Workspace
              </span>
            </div>
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
};

export default NavLogo;
