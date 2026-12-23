"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

const features: { title: string; href: string; description: string }[] = [
  {
    title: "URL Shortening",
    href: "/dashboard/links/create",
    description:
      "Create branded short links with custom aliases, tags, and expiration.",
  },
  {
    title: "Chat Link Previews",
    href: "/dashboard/links/create",
    description:
      "Add custom icons, titles, and descriptions for WhatsApp, Slack, and Discord.",
  },
  {
    title: "QR Codes",
    href: "/dashboard/qr-codes",
    description:
      "Generate dynamic QR codes and export print-ready PNG or vector SVG.",
  },
  {
    title: "Geo Analytics",
    href: "/dashboard/analytics",
    description:
      "Track real-time clicks, cities, countries, ISPs, and devices via ip-api.com.",
  },
  {
    title: "Link Management",
    href: "/dashboard/links",
    description:
      "Filter, search, archive, edit, and export all your shortened links.",
  },
  {
    title: "Account & Settings",
    href: "/dashboard/settings",
    description:
      "Manage your profile, avatar, password security, and theme preferences.",
  },
];

const resources: { title: string; href: string; description: string }[] = [
  {
    title: "Documentation",
    href: "/docs",
    description:
      "Guides for custom chat previews, ip-api.com analytics, and security.",
  },
  {
    title: "Terms of Service",
    href: "/terms",
    description: "Read our terms and conditions for using Shorten.",
  },
  {
    title: "Privacy Policy",
    href: "/privacy",
    description: "Understand how we handle link telemetry and account security.",
  },
];

export function NavMenu() {
  return (
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Product</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid gap-3 p-5 md:w-[420px] lg:w-[520px] lg:grid-cols-[.8fr_1fr]">
              <li className="row-span-3">
                <NavigationMenuLink asChild>
                  <Link
                    className="flex h-full w-full select-none flex-col justify-end rounded-lg bg-gradient-to-b from-primary/10 to-muted p-5 no-underline outline-none focus:shadow-md"
                    href="/dashboard"
                  >
                    <div className="mb-2 mt-4 text-base font-semibold">
                      Shorten Platform
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      Branded short links with WhatsApp chat previews, dynamic
                      QR codes, and ip-api.com geolocation insights.
                    </p>
                  </Link>
                </NavigationMenuLink>
              </li>
              <ListItem href="/dashboard" title="Workspace Overview">
                Monitor total clicks, active QR codes, and recent activity.
              </ListItem>
              <ListItem href="/dashboard/links" title="Link Manager">
                Create, tag, search, and export all your shortened URLs.
              </ListItem>
              <ListItem href="/dashboard/analytics" title="Analytics">
                Explore countries, cities, ISPs, browsers, OS, and referrers.
              </ListItem>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>

        <NavigationMenuItem>
          <NavigationMenuTrigger>Features</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-[400px] gap-2 p-4 md:w-[520px] md:grid-cols-2 lg:w-[600px]">
              {features.map((feature) => (
                <ListItem
                  key={feature.title}
                  title={feature.title}
                  href={feature.href}
                >
                  {feature.description}
                </ListItem>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>

        <NavigationMenuItem>
          <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-[360px] gap-2 p-4 md:w-[420px]">
              {resources.map((resource) => (
                <ListItem
                  key={resource.title}
                  title={resource.title}
                  href={resource.href}
                >
                  {resource.description}
                </ListItem>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}

const ListItem = React.forwardRef<
  React.ElementRef<typeof Link>,
  React.ComponentPropsWithoutRef<typeof Link> & { title: string }
>(({ className, title, children, ...props }, ref) => {
  return (
    <li>
      <NavigationMenuLink asChild>
        <Link
          ref={ref}
          className={cn(
            "block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
            className
          )}
          {...props}
        >
          <div className="text-sm font-medium leading-none">{title}</div>
          <p className="line-clamp-2 text-xs leading-snug text-muted-foreground">
            {children}
          </p>
        </Link>
      </NavigationMenuLink>
    </li>
  );
});
ListItem.displayName = "ListItem";
