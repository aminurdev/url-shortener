"use client";

import { Command } from "cmdk";
import { CircleHelp, Plus, Search, Settings2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LinkIcon } from "@/components/links/link-icon";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useApi } from "@/hooks/use-api";
import { displayUrl, linkTitle } from "@/lib/format";
import { ShortLink } from "@/types";
import { NAV_ITEMS } from "./app-sidebar";

const PAGES = [
  { title: "Create link", url: "/dashboard/links/create", icon: Plus },
  ...NAV_ITEMS,
  { title: "Settings", url: "/dashboard/settings", icon: Settings2 },
  { title: "Help", url: "/docs", icon: CircleHelp },
];

const groupClass =
  "[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground";
const itemClass =
  "flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm data-[selected=true]:bg-accent";

/** Header search: jumps to any link or page. Opens with Ctrl/⌘ K. */
export function CommandMenu() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  // Loads when first opened, and again on later openings
  const { data: links } = useApi<ShortLink[]>(open ? "/url/all" : null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const go = (url: string) => {
    setOpen(false);
    router.push(url);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-9 items-center gap-2 rounded-md border bg-background px-3 text-sm text-muted-foreground hover:border-input hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-64"
      >
        <Search className="h-4 w-4" />
        <span className="hidden sm:inline">Search links and pages</span>
        <span className="sr-only sm:hidden">Search</span>
        <kbd className="ml-auto hidden rounded border bg-muted px-1.5 font-sans text-xs sm:inline">
          Ctrl K
        </kbd>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          aria-describedby={undefined}
          className="top-[12%] block translate-y-0 gap-0 overflow-hidden p-0"
        >
          <DialogTitle className="sr-only">Search</DialogTitle>
          <Command label="Search links and pages">
            <div className="flex items-center gap-3 border-b px-4">
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
              <Command.Input
                placeholder="Search links and pages"
                className="h-12 w-full bg-transparent pr-8 text-base outline-none placeholder:text-muted-foreground md:text-sm"
              />
            </div>
            <Command.List className="max-h-80 overflow-y-auto p-2">
              <Command.Empty className="py-10 text-center text-sm text-muted-foreground">
                Nothing matches.
              </Command.Empty>
              <Command.Group heading="Pages" className={groupClass}>
                {PAGES.map(({ title, url, icon: Icon }) => (
                  <Command.Item key={url} value={title} onSelect={() => go(url)} className={itemClass}>
                    <Icon className="h-4 w-4 text-muted-foreground" /> {title}
                  </Command.Item>
                ))}
              </Command.Group>
              {links && links.length > 0 && (
                <Command.Group heading="Links" className={groupClass}>
                  {links.map((link) => (
                    <Command.Item
                      key={link._id}
                      value={link._id}
                      keywords={[linkTitle(link), link.shortURL, link.redirectURL, ...link.tags]}
                      onSelect={() => go(`/dashboard/links/${link.shortId}`)}
                      className={itemClass}
                    >
                      <LinkIcon link={link} className="h-7 w-7 rounded-md" />
                      <span className="min-w-0">
                        <span className="block truncate">{linkTitle(link)}</span>
                        <span className="block truncate font-mono text-xs text-muted-foreground">
                          {displayUrl(link.shortURL)}
                        </span>
                      </span>
                    </Command.Item>
                  ))}
                </Command.Group>
              )}
            </Command.List>
          </Command>
        </DialogContent>
      </Dialog>
    </>
  );
}
