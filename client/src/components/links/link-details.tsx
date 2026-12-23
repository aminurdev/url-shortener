"use client";

import { ArrowRight, Pencil, QrCode, Share2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AnalyticsReport, RangeControls, analyticsQuery } from "@/components/analytics/report";
import { ErrorState } from "@/components/dashboard/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { displayUrl, formatDate, linkTitle } from "@/lib/format";
import { Analytics, AnalyticsRange, ShortLink } from "@/types";
import { CopyButton } from "./copy-button";
import { LinkActions } from "./link-actions";
import { LinkIcon } from "./link-icon";
import { LinkStatus } from "./link-status";
import { ShareDialog } from "./share-dialog";

export function LinkDetails({ shortId }: { shortId: string }) {
  const router = useRouter();
  const [range, setRange] = useState<AnalyticsRange>("30d");
  const [isSharing, setIsSharing] = useState(false);
  const {
    data: link,
    setData: setLink,
    error,
    reload,
  } = useApi<ShortLink>(`/url/${encodeURIComponent(shortId)}`);
  const analytics = useApi<Analytics>(
    link ? `/url/${link._id}/analytics?${analyticsQuery(range)}` : null,
    { refreshMs: 60_000 }
  );

  if (error && !link) return <ErrorState message={error} onRetry={reload} />;
  if (!link) {
    return (
      <div className="space-y-5" aria-busy="true">
        <div className="rounded-lg border bg-card p-5">
          <div className="flex flex-wrap items-start gap-4">
            <Skeleton className="h-14 w-14 shrink-0 rounded-lg" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-6 w-52" />
              <Skeleton className="h-4 w-44" />
              <Skeleton className="h-3.5 w-72 max-w-full" />
            </div>
            <div className="flex gap-2">
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-8 w-20" />
            </div>
          </div>
          <div className="mt-4 flex gap-4 border-t pt-4">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 w-28" />
          </div>
        </div>
        <AnalyticsReport data={null} />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <section className="rounded-lg border bg-card p-5">
        <div className="flex flex-wrap items-start gap-4">
          <LinkIcon link={link} className="h-14 w-14" />
          <div className="min-w-0 flex-1 basis-64">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="min-w-0 break-words text-xl font-semibold tracking-tight">
                {linkTitle(link)}
              </h1>
              <LinkStatus link={link} />
            </div>
            <a
              href={link.shortURL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 block truncate font-mono text-primary hover:underline"
            >
              {displayUrl(link.shortURL)}
            </a>
            <a
              href={link.redirectURL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{displayUrl(link.redirectURL)}</span>
            </a>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <CopyButton value={link.shortURL} />
            <Button variant="outline" size="sm" onClick={() => setIsSharing(true)}>
              <Share2 /> Share
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href={`/dashboard/links/qr-code/${link.shortId}`}>
                <QrCode /> QR code
              </Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href={`/dashboard/links/edit/${link.shortId}`}>
                <Pencil /> Edit
              </Link>
            </Button>
            <LinkActions
              link={link}
              onChange={setLink}
              onDelete={() => router.push("/dashboard/links")}
              onDetailsPage
            />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t pt-4 text-sm text-muted-foreground">
          <span>Created {formatDate(link.createdAt)}</span>
          <span>
            {link.expirationDate
              ? `${link.isExpired ? "Expired" : "Expires"} ${formatDate(link.expirationDate)}`
              : "Never expires"}
          </span>
          {link.tags.map((tag) => (
            <Badge key={tag} variant="outline" className="font-normal text-muted-foreground">
              {tag}
            </Badge>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <h2 className="text-lg font-semibold tracking-tight">Analytics</h2>
        <div className="flex items-center gap-2">
          <RangeControls
            range={range}
            onRangeChange={setRange}
            data={analytics.data}
            fileName={`clicks-${link.shortId}`}
          />
        </div>
      </div>
      {analytics.error && !analytics.data ? (
        <ErrorState message={analytics.error} onRetry={analytics.reload} />
      ) : (
        <AnalyticsReport data={analytics.data} />
      )}

      <ShareDialog link={isSharing ? link : null} onClose={() => setIsSharing(false)} />
    </div>
  );
}
