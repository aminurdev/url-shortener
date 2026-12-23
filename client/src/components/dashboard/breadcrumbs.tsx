"use client";

import { usePathname } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { HomeIcon } from "lucide-react";
import Link from "next/link";
import React from "react";

const LABELS: Record<string, string> = {
  links: "Links",
  create: "Create Link",
  edit: "Edit",
  "qr-code": "QR Code",
  "qr-codes": "QR Codes",
  analytics: "Analytics",
  settings: "Settings",
  user: "Account",
};

const Breadcrumbs = () => {
  const pathname = usePathname();
  const rawSegments = pathname.split("/").filter(Boolean);

  if (pathname === "/dashboard" || rawSegments.length === 0) {
    return null;
  }

  const isDashboardRoot = rawSegments[0] === "dashboard";
  const displaySegments = isDashboardRoot ? rawSegments.slice(1) : rawSegments;

  return (
    <Breadcrumb className="hidden md:block">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1 hover:text-foreground"
            >
              <HomeIcon className="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </Link>
          </BreadcrumbLink>
        </BreadcrumbItem>

        {displaySegments.map((segment, index) => {
          const prefix = isDashboardRoot ? "/dashboard" : "";
          const url = `${prefix}/${displaySegments
            .slice(0, index + 1)
            .join("/")}`;
          const isLast = index === displaySegments.length - 1;
          const label = LABELS[segment] || decodeURIComponent(segment);
          // Skip dead intermediate segments like /dashboard/links/edit
          const isNonLinkableIntermediate =
            segment === "edit" || segment === "qr-code" || segment === "user";

          return (
            <React.Fragment key={url}>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                {!isLast && !isNonLinkableIntermediate ? (
                  <BreadcrumbLink asChild>
                    <Link href={url}>{label}</Link>
                  </BreadcrumbLink>
                ) : (
                  <BreadcrumbPage>{label}</BreadcrumbPage>
                )}
              </BreadcrumbItem>
            </React.Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
};

export default Breadcrumbs;
