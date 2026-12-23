"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ClicksChart } from "@/components/analytics/clicks-chart";
import { RANGE_DAYS, analyticsQuery } from "@/components/analytics/report";
import { Change, Stats } from "@/components/analytics/stats";
import { TopLinks } from "@/components/analytics/top-links";
import { QuickCreate } from "@/components/links/quick-create";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { useAuth } from "@/hooks/use-auth";
import { formatNumber } from "@/lib/format";
import { AccountAnalytics } from "@/types";
import { PageHeader } from "./page-header";
import { EmptyState, ErrorState } from "./states";

export function Overview() {
  const { user } = useAuth();
  const { data, error, reload } = useApi<AccountAnalytics>(
    `/url/analytics?${analyticsQuery("30d")}`,
    { refreshMs: 60_000 }
  );

  if (error && !data) return <ErrorState message={error} onRetry={reload} />;
  return (
    <div className="space-y-5">
      <PageHeader title={`Welcome, ${user?.name.split(" ")[0] ?? "there"}`} />
      <QuickCreate onCreated={reload} />

      {data?.totalLinks === 0 ? (
        <div className="rounded-lg border bg-card">
          <EmptyState
            title="No links yet"
            description="Shorten a URL above. Its clicks, locations and sources will show up here."
          />
        </div>
      ) : (
        <>
          <Stats
            isLoading={!data}
            items={[
              {
                label: "Clicks (30d)",
                value: formatNumber(data?.periodClicks ?? 0),
                detail: data && (
                  <Change
                    current={data.periodClicks}
                    previous={data.previousClicks}
                    days={RANGE_DAYS["30d"]}
                  />
                ),
              },
              {
                label: "Unique visitors (30d)",
                value: formatNumber(data?.periodUniqueVisitors ?? 0),
                detail: data && `${formatNumber(data.totalClicks)} all-time clicks`,
              },
              {
                label: "Total clicks",
                value: formatNumber(data?.totalClicks ?? 0),
                detail: "All time",
              },
              {
                label: "Links",
                value: formatNumber(data?.totalLinks ?? 0),
                detail: data && `${formatNumber(data.linksThisMonth)} created this month`,
              },
            ]}
          />
          <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
            {data ? (
              <>
                <section className="rounded-lg border bg-card p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-sm font-semibold">Clicks over time</h2>
                    <Button variant="link" size="sm" className="h-auto p-0 text-muted-foreground hover:text-foreground" asChild>
                      <Link href="/dashboard/analytics">
                        Full analytics <ArrowRight />
                      </Link>
                    </Button>
                  </div>
                  <ClicksChart data={data.clicksData} />
                </section>
                <TopLinks links={data.topLinks} />
              </>
            ) : (
              <>
                <OverviewChartSkeleton />
                <TopLinksSkeleton />
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function OverviewChartSkeleton() {
  return (
    <section className="rounded-lg border bg-card p-5" aria-busy="true">
      <div className="mb-4 flex items-center justify-between">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-20" />
      </div>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex gap-4">
          <Skeleton className="h-3.5 w-16" />
          <Skeleton className="h-3.5 w-20" />
        </div>
        <Skeleton className="h-7 w-28" />
      </div>
      <div className="flex h-64 items-end gap-2 pt-6">
        {[30, 52, 38, 70, 48, 86, 62, 74, 44, 92, 65, 50, 78, 56].map((height, i) => (
          <Skeleton key={i} className="flex-1 rounded-t-sm" style={{ height: `${height}%` }} />
        ))}
      </div>
    </section>
  );
}

function TopLinksSkeleton() {
  return (
    <section className="rounded-lg border bg-card" aria-busy="true">
      <div className="border-b px-5 py-4">
        <Skeleton className="h-4 w-32" />
      </div>
      <ul className="space-y-1 p-3">
        {[0, 1, 2, 3, 4].map((row) => (
          <li key={row} className="flex items-center gap-3 px-2 py-2">
            <Skeleton className="h-8 w-8 shrink-0 rounded-md" />
            <div className="min-w-0 flex-1 space-y-1.5">
              <Skeleton className="h-3.5 w-32" />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="h-4 w-8" />
          </li>
        ))}
      </ul>
    </section>
  );
}
