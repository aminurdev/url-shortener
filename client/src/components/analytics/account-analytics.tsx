"use client";

import { useState } from "react";
import { PageHeader } from "@/components/dashboard/page-header";
import { ErrorState } from "@/components/dashboard/states";
import { useApi } from "@/hooks/use-api";
import { AccountAnalytics as AccountAnalyticsData, AnalyticsRange } from "@/types";
import { AnalyticsReport, RangeControls, analyticsQuery } from "./report";
import { TopLinks } from "./top-links";

export function AccountAnalytics() {
  const [range, setRange] = useState<AnalyticsRange>("30d");
  const { data, error, reload } = useApi<AccountAnalyticsData>(
    `/url/analytics?${analyticsQuery(range)}`,
    { refreshMs: 60_000 }
  );

  if (error && !data) return <ErrorState message={error} onRetry={reload} />;
  return (
    <div className="space-y-5">
      <PageHeader title="Analytics" description="Performance across all your links">
        <RangeControls range={range} onRangeChange={setRange} data={data} fileName="clicks" />
      </PageHeader>
      <AnalyticsReport data={data} showLinkInVisits>
        {data && <TopLinks links={data.topLinks} />}
      </AnalyticsReport>
    </div>
  );
}
