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
                label: "Clicks, last 30 days",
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
                label: "Visitors, last 30 days",
                value: formatNumber(data?.periodUniqueVisitors ?? 0),
              },
              { label: "Clicks, all time", value: formatNumber(data?.totalClicks ?? 0) },
              {
                label: "Links",
                value: formatNumber(data?.totalLinks ?? 0),
                detail: data && `${formatNumber(data.linksThisMonth)} new this month`,
              },
            ]}
          />
          <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
            {data ? (
              <>
                <section className="rounded-lg border bg-card p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-sm font-semibold">Clicks per day</h2>
                    <Button variant="link" size="sm" className="h-auto p-0" asChild>
                      <Link href="/dashboard/analytics">
                        All analytics <ArrowRight />
                      </Link>
                    </Button>
                  </div>
                  <ClicksChart data={data.clicksData} />
                </section>
                <TopLinks links={data.topLinks} />
              </>
            ) : (
              <>
                <Skeleton className="h-80" />
                <Skeleton className="h-80" />
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
