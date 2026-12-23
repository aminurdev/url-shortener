"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SidebarTrigger } from "../ui/sidebar";
import { Separator } from "../ui/separator";
import {
  BarChart3,
  BookOpen,
  ExternalLink,
  Link2,
  Loader2,
  Plus,
  QrCode,
  Search,
  Settings,
} from "lucide-react";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { ThemeToggle } from "../theme-toggle";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import apiInstance from "@/utils/apiInstance";
import { LinkItem } from "@/types";
import { resolveDisplayIconSrc } from "@/utils/iconHelpers";

const quickActions = [
  {
    label: "Create a new short link",
    href: "/dashboard/links/create",
    icon: Plus,
  },
  {
    label: "Create a QR code link",
    href: "/dashboard/links/create?qrcode=true",
    icon: QrCode,
  },
  {
    label: "View overall analytics",
    href: "/dashboard/analytics",
    icon: BarChart3,
  },
  {
    label: "Manage account & settings",
    href: "/dashboard/settings",
    icon: Settings,
  },
];

const DashboardNav = () => {
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Load user's links when search dialog opens
  useEffect(() => {
    if (!searchOpen) return;
    let active = true;
    setIsLoading(true);
    apiInstance
      .get<LinkItem[]>("/url/all", { params: { status: "all" } })
      .then((res) => {
        if (active) setLinks(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {
        if (active) setLinks([]);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [searchOpen]);

  const filteredLinks = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return links.slice(0, 6);
    return links
      .filter((item) => {
        const tagMatch = (item.tags || []).some((t) =>
          t.toLowerCase().includes(q)
        );
        return (
          item.title?.toLowerCase().includes(q) ||
          item.shortId.toLowerCase().includes(q) ||
          item.shortURL.toLowerCase().includes(q) ||
          item.redirectURL.toLowerCase().includes(q) ||
          tagMatch
        );
      })
      .slice(0, 8);
  }, [links, query]);

  const navigateTo = (href: string) => {
    setSearchOpen(false);
    setQuery("");
    router.push(href);
  };

  return (
    <>
      <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 px-4">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4" />

        <div className="flex flex-1 items-center justify-between gap-3">
          {/* Trigger Button styled as Search Bar */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex items-center gap-2.5 h-9 w-full max-w-xs sm:max-w-sm rounded-lg border border-input bg-muted/40 px-3 text-sm text-muted-foreground hover:bg-muted/70 hover:text-foreground transition-colors"
          >
            <Search className="h-4 w-4 shrink-0" />
            <span className="truncate flex-1 text-left">
              Search links, tags, or actions…
            </span>
            <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded border bg-background px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">
              Ctrl K
            </kbd>
          </button>

          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              className="hidden sm:inline-flex h-8"
              asChild
            >
              <Link href="/dashboard/links/create">
                <Plus className="h-3.5 w-3.5 mr-1.5" />
                New Link
              </Link>
            </Button>
            <ThemeToggle className="h-8 w-8" />
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              asChild
              title="Documentation"
            >
              <Link href="/docs" aria-label="Documentation">
                <BookOpen className="h-4 w-4 text-muted-foreground" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Command / Quick Search Dialog */}
      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="p-0 gap-0 max-w-xl overflow-hidden">
          <DialogHeader className="sr-only">
            <DialogTitle>Quick search</DialogTitle>
            <DialogDescription>
              Search your links or jump to dashboard pages.
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-center border-b px-3.5">
            <Search className="h-4 w-4 text-muted-foreground shrink-0 mr-2.5" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title, alias, destination URL, or tag..."
              className="h-12 border-0 shadow-none focus-visible:ring-0 px-0 text-sm"
              autoFocus
            />
          </div>

          <div className="max-h-[400px] overflow-y-auto p-2 space-y-3">
            {/* Quick Actions */}
            {!query.trim() && (
              <div>
                <p className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Quick actions
                </p>
                <div className="space-y-0.5">
                  {quickActions.map((action) => (
                    <button
                      key={action.href}
                      type="button"
                      onClick={() => navigateTo(action.href)}
                      className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm hover:bg-accent hover:text-accent-foreground transition-colors text-left"
                    >
                      <action.icon className="h-4 w-4 text-muted-foreground" />
                      <span>{action.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Matching Links */}
            <div>
              <p className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {query.trim() ? "Matching links" : "Recent links"}
              </p>

              {isLoading ? (
                <div className="flex items-center justify-center py-8 text-sm text-muted-foreground gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading links…
                </div>
              ) : filteredLinks.length > 0 ? (
                <div className="space-y-0.5">
                  {filteredLinks.map((item) => {
                    const iconSrc = resolveDisplayIconSrc(
                      item.customIcon,
                      item.logo
                    );
                    return (
                      <button
                        key={item._id}
                        type="button"
                        onClick={() =>
                          navigateTo(`/dashboard/links/${item.shortId}`)
                        }
                        className="w-full flex items-center gap-3 rounded-lg px-2.5 py-2 hover:bg-accent transition-colors text-left"
                      >
                        <div className="h-8 w-8 rounded-md border bg-muted/40 flex items-center justify-center overflow-hidden shrink-0">
                          {iconSrc ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={iconSrc}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Link2 className="h-4 w-4 text-muted-foreground" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium truncate">
                            {item.title || item.shortId}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {item.shortURL.replace(/^https?:\/\//, "")} →{" "}
                            {item.redirectURL}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 text-xs text-muted-foreground">
                          <span>{item.totalClicks ?? 0} clicks</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="px-2.5 py-6 text-center text-sm text-muted-foreground">
                  {query.trim()
                    ? `No links matching "${query}".`
                    : "No links created yet."}
                </p>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default DashboardNav;
