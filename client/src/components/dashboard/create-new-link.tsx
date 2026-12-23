"use client";

import React from "react";
import { SidebarMenu, SidebarMenuItem, useSidebar } from "../ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "../ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";

const CreateNew = () => {
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <div className={isCollapsed ? "pt-1" : "px-2 pt-2"}>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  className={isCollapsed ? "w-8 h-8 p-0 mx-auto flex" : "w-full h-9 shadow-sm"}
                  size={isCollapsed ? "icon" : "default"}
                  asChild
                >
                  <Link href="/dashboard/links/create">
                    <Plus className="h-4 w-4" />
                    {!isCollapsed && <span className="ml-1.5">Create link</span>}
                  </Link>
                </Button>
              </TooltipTrigger>
              {isCollapsed && (
                <TooltipContent side="right">
                  <span>Create link</span>
                </TooltipContent>
              )}
            </Tooltip>
          </TooltipProvider>
        </div>
      </SidebarMenuItem>
    </SidebarMenu>
  );
};

export default CreateNew;
