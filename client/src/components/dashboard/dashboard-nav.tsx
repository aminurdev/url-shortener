"use client";

import { ChevronRight, CircleHelp } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { CommandMenu } from "./command-menu";

const SECTIONS: Record<string, string> = {
  links: "Links",
  "qr-codes": "QR codes",
  analytics: "Analytics",
  settings: "Settings",
};
const LINK_PAGES: Record<string, string> = {
  create: "Create",
  edit: "Edit",
  "qr-code": "QR code",
};

/** "/dashboard/links/edit/eid-sale" -> Links › eid-sale › Edit */
function getTrail(pathname: string): { label: string; href?: string }[] {
  const [, , section, page, id] = pathname.split("/").map(decodeURIComponent);
  if (!section) return [{ label: "Overview" }];

  const trail: { label: string; href?: string }[] = [
    { label: SECTIONS[section] ?? section, href: `/dashboard/${section}` },
  ];
  const shortId = id ?? (page && !(page in LINK_PAGES) ? page : undefined);
  if (shortId) trail.push({ label: shortId, href: `/dashboard/links/${shortId}` });
  if (page in LINK_PAGES) trail.push({ label: LINK_PAGES[page] });
  return trail;
}

export default function DashboardNav() {
  const trail = getTrail(usePathname());
  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-3 border-b bg-background px-4">
      <SidebarTrigger />
      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex items-center gap-1.5 text-sm">
          {trail.map(({ label, href }, index) => {
            const isLast = index === trail.length - 1;
            return (
              <li
                key={label}
                className={`flex min-w-0 items-center gap-1.5 ${isLast ? "" : "hidden sm:flex"}`}
              >
                {index > 0 && (
                  <ChevronRight className="hidden h-3.5 w-3.5 shrink-0 text-muted-foreground sm:block" />
                )}
                {isLast || !href ? (
                  <span aria-current="page" className="truncate font-medium">
                    {label}
                  </span>
                ) : (
                  <Link href={href} className="truncate text-muted-foreground hover:text-foreground">
                    {label}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <CommandMenu />
      <Button variant="ghost" size="icon" asChild>
        <Link href="/docs" aria-label="Help">
          <CircleHelp />
        </Link>
      </Button>
    </header>
  );
}
