"use client";

import { ArrowRight, Download, Plus, Search, Share2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState, ErrorState } from "@/components/dashboard/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { downloadCsv } from "@/lib/csv";
import { displayUrl, formatDate, formatNumber, linkTitle } from "@/lib/format";
import { ShortLink } from "@/types";
import { CopyButton } from "./copy-button";
import { LinkActions } from "./link-actions";
import { LinkIcon } from "./link-icon";
import { LinkStatus } from "./link-status";
import { ShareDialog } from "./share-dialog";

const PAGE_SIZE = 25;

const STATUSES = {
  active: { label: "Active", test: (link: ShortLink) => !link.archived && !link.isExpired },
  expired: { label: "Expired", test: (link: ShortLink) => !link.archived && link.isExpired },
  archived: { label: "Archived", test: (link: ShortLink) => link.archived },
};
type Status = keyof typeof STATUSES;

const SORTS = {
  newest: {
    label: "Newest first",
    compare: (a: ShortLink, b: ShortLink) => b.createdAt.localeCompare(a.createdAt),
  },
  clicks: {
    label: "Most clicks",
    compare: (a: ShortLink, b: ShortLink) => b.totalClicks - a.totalClicks,
  },
  title: {
    label: "Title A–Z",
    compare: (a: ShortLink, b: ShortLink) => linkTitle(a).localeCompare(linkTitle(b)),
  },
};
type Sort = keyof typeof SORTS;

export function LinksList() {
  const { data: links, setData: setLinks, error, reload } = useApi<ShortLink[]>("/url/all");
  const [status, setStatus] = useState<Status>("active");
  const [sort, setSort] = useState<Sort>("newest");
  const [search, setSearch] = useState("");
  const [tag, setTag] = useState<string | null>(null);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [shared, setShared] = useState<ShortLink | null>(null);

  const tags = useMemo(
    () => Array.from(new Set(links?.flatMap((link) => link.tags))).sort(),
    [links]
  );
  const shown = useMemo(() => {
    const words = search.trim().toLowerCase().split(/\s+/);
    return (links ?? [])
      .filter(STATUSES[status].test)
      .filter((link) => !tag || link.tags.includes(tag))
      .filter((link) => {
        const text = [link.title, link.shortURL, link.redirectURL, ...link.tags]
          .join(" ")
          .toLowerCase();
        return words.every((word) => text.includes(word));
      })
      .sort(SORTS[sort].compare);
  }, [links, status, tag, search, sort]);

  if (error && !links) return <ErrorState message={error} onRetry={reload} />;

  const exportCsv = () =>
    downloadCsv("links.csv", [
      ["Title", "Short link", "Destination", "Tags", "Clicks", "Visitors", "Created", "Expires"],
      ...shown.map((link) => [
        linkTitle(link),
        link.shortURL,
        link.redirectURL,
        link.tags.join(", "),
        link.totalClicks,
        link.uniqueVisitors,
        link.createdAt.slice(0, 10),
        link.expirationDate?.slice(0, 10) ?? "Never",
      ]),
    ]);

  return (
    <div className="space-y-5">
      <PageHeader title="Links">
        <Button variant="outline" onClick={exportCsv} disabled={!shown.length}>
          <Download /> Export
        </Button>
        {/* The sidebar has this button when it's visible */}
        <Button asChild className="md:hidden">
          <Link href="/dashboard/links/create">
            <Plus /> Create link
          </Link>
        </Button>
      </PageHeader>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex rounded-md border bg-card p-1" role="group" aria-label="Status">
            {(Object.keys(STATUSES) as Status[]).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={status === key}
                onClick={() => {
                  setStatus(key);
                  setLimit(PAGE_SIZE);
                }}
                className="rounded-sm px-3 py-1 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-secondary aria-pressed:text-foreground"
              >
                {STATUSES[key].label}
                {links && (
                  <span className="ml-1.5 tabular-nums text-muted-foreground">
                    {links.filter(STATUSES[key].test).length}
                  </span>
                )}
              </button>
            ))}
          </div>
          <div className="relative min-w-[12rem] flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search title, address or tag"
              aria-label="Search links"
              className="pl-9"
            />
          </div>
          <Select value={sort} onValueChange={(value) => setSort(value as Sort)}>
            <SelectTrigger className="w-40" aria-label="Sort links">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(SORTS) as Sort[]).map((key) => (
                <SelectItem key={key} value={key}>
                  {SORTS[key].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by tag">
            {tags.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={tag === name}
                onClick={() => setTag(tag === name ? null : name)}
                className="rounded-md border bg-card px-2 py-1 text-xs font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:text-primary"
              >
                {name}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-lg border bg-card">
        {!links ? (
          <ListSkeleton />
        ) : !links.length ? (
          <EmptyState
            title="Create your first link"
            description="Paste a long URL, give it a title and icon, and it’s ready to send."
          >
            <Button asChild>
              <Link href="/dashboard/links/create">Create link</Link>
            </Button>
          </EmptyState>
        ) : !shown.length ? (
          <EmptyState
            title={`No ${STATUSES[status].label.toLowerCase()} links${search || tag ? " match" : ""}`}
            description={
              search || tag
                ? "Try a different search, or clear the filters."
                : "Links show up here when their status changes."
            }
          >
            {(search || tag) && (
              <Button
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setTag(null);
                }}
              >
                Clear filters
              </Button>
            )}
          </EmptyState>
        ) : (
          <ul className="divide-y">
            {shown.slice(0, limit).map((link) => (
              <LinkRow
                key={link._id}
                link={link}
                onShare={() => setShared(link)}
                onChange={(next) =>
                  setLinks(links.map((item) => (item._id === next._id ? next : item)))
                }
                onDelete={() => setLinks(links.filter((item) => item._id !== link._id))}
              />
            ))}
          </ul>
        )}
      </div>
      {shown.length > limit && (
        <div className="text-center">
          <Button variant="outline" onClick={() => setLimit(limit + PAGE_SIZE)}>
            Show {Math.min(PAGE_SIZE, shown.length - limit)} more
          </Button>
        </div>
      )}

      <ShareDialog link={shared} onClose={() => setShared(null)} />
    </div>
  );
}

function LinkRow({
  link,
  onShare,
  onChange,
  onDelete,
}: {
  link: ShortLink;
  onShare: () => void;
  onChange: (link: ShortLink) => void;
  onDelete: () => void;
}) {
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4 sm:flex-nowrap sm:px-5">
      <LinkIcon link={link} className="self-start" />
      <div className="min-w-0 flex-1 basis-[calc(100%-5rem)] sm:basis-0">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <Link
            href={`/dashboard/links/${link.shortId}`}
            className="min-w-0 truncate font-medium hover:underline"
          >
            {linkTitle(link)}
          </Link>
          <LinkStatus link={link} />
          {link.tags.map((name) => (
            <Badge key={name} variant="outline" className="font-normal text-muted-foreground">
              {name}
            </Badge>
          ))}
        </div>
        <a
          href={link.shortURL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-0.5 block truncate font-mono text-sm text-primary hover:underline"
        >
          {displayUrl(link.shortURL)}
        </a>
        <p className="mt-0.5 flex min-w-0 items-center gap-1 text-[0.8125rem] text-muted-foreground">
          <ArrowRight className="h-3 w-3 shrink-0" />
          <span className="truncate">{displayUrl(link.redirectURL)}</span>
          <span className="shrink-0 whitespace-nowrap pl-2">{formatDate(link.createdAt)}</span>
        </p>
      </div>
      <Link
        href={`/dashboard/links/${link.shortId}`}
        className="group pl-14 text-left sm:w-20 sm:pl-0 sm:text-right"
        title={`${link.uniqueVisitors} visitors`}
      >
        <span className="text-lg font-semibold tabular-nums group-hover:text-primary">
          {formatNumber(link.totalClicks)}
        </span>{" "}
        <span className="text-xs text-muted-foreground sm:block">
          {link.totalClicks === 1 ? "click" : "clicks"}
        </span>
      </Link>
      <div className="ml-auto flex items-center gap-1">
        <CopyButton value={link.shortURL} />
        <Button variant="ghost" size="icon" onClick={onShare} aria-label="Share">
          <Share2 />
        </Button>
        <LinkActions link={link} onChange={onChange} onDelete={onDelete} />
      </div>
    </li>
  );
}

const ListSkeleton = () => (
  <ul className="divide-y" aria-busy="true">
    {[0, 1, 2, 3].map((row) => (
      <li key={row} className="flex items-center gap-4 p-5">
        <Skeleton className="h-10 w-10 rounded-lg" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-3 w-72 max-w-full" />
        </div>
        <Skeleton className="h-8 w-24" />
      </li>
    ))}
  </ul>
);
