"use client";

import { Download } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { downloadCsv } from "@/lib/csv";
import { countryName, formatNumber, formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Analytics, AnalyticsRange, Visit } from "@/types";
import { Breakdown } from "./breakdown";
import { ClicksChart } from "./clicks-chart";
import { Change, Stats } from "./stats";

export const RANGE_DAYS: Record<AnalyticsRange, number> = { "7d": 7, "30d": 30, "90d": 90 };

/** Query string shared by every analytics request. */
export const analyticsQuery = (range: AnalyticsRange) =>
  `range=${range}&tz=${encodeURIComponent(
    Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"
  )}`;

export const referrerName = (name: string) => (name === "direct" ? "Direct or chat app" : name);

const placeOf = ({ city, region, country }: Visit) =>
  [city || region, country && countryName(country)].filter(Boolean).join(", ") || "Unknown";

export function RangeControls({
  range,
  onRangeChange,
  data,
  fileName,
}: {
  range: AnalyticsRange;
  onRangeChange: (range: AnalyticsRange) => void;
  data: Analytics | null;
  fileName: string;
}) {
  return (
    <>
      <Select value={range} onValueChange={(value) => onRangeChange(value as AnalyticsRange)}>
        <SelectTrigger className="w-36" aria-label="Period">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(RANGE_DAYS).map(([value, days]) => (
            <SelectItem key={value} value={value}>
              Last {days} days
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button
        variant="outline"
        disabled={!data}
        onClick={() =>
          data &&
          downloadCsv(`${fileName}-${data.range}.csv`, [
            ["Date", "Clicks"],
            ...data.clicksData.map(({ date, clicks }) => [date, clicks]),
          ])
        }
      >
        <Download /> Export
      </Button>
    </>
  );
}

/** Everything about a period's clicks, for one link or the whole account. */
export function AnalyticsReport({
  data,
  children,
  showLinkInVisits,
}: {
  data: Analytics | null;
  /** Extra panel placed in the breakdown grid. */
  children?: React.ReactNode;
  showLinkInVisits?: boolean;
}) {
  if (!data) {
    return (
      <div className="space-y-5" aria-busy="true">
        <Stats isLoading items={["Clicks", "Visitors", "Top country", "Top source"].map((label) => ({ label, value: null }))} />
        <Skeleton className="h-80" />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Skeleton className="h-60" />
          <Skeleton className="h-60" />
        </div>
      </div>
    );
  }

  const { breakdown } = data;
  const topCountry = breakdown.countries.find(({ name }) => name !== "unknown");
  const topReferrer = breakdown.referrers[0];

  return (
    <div className="space-y-5">
      <Stats
        items={[
          {
            label: "Clicks",
            value: formatNumber(data.periodClicks),
            detail: (
              <Change
                current={data.periodClicks}
                previous={data.previousClicks}
                days={RANGE_DAYS[data.range]}
              />
            ),
          },
          {
            label: "Visitors",
            value: formatNumber(data.periodUniqueVisitors),
            detail: `${formatNumber(data.totalClicks)} clicks all time`,
          },
          {
            label: "Top country",
            value: topCountry ? countryName(topCountry.name) : "–",
            detail: topCountry && `${formatNumber(topCountry.value)} clicks`,
          },
          {
            label: "Top source",
            value: topReferrer ? referrerName(topReferrer.name) : "–",
            detail: topReferrer && `${formatNumber(topReferrer.value)} clicks`,
          },
        ]}
      />

      <section className="rounded-lg border bg-card p-5">
        <h2 className="mb-4 text-sm font-semibold">Clicks per day</h2>
        <ClicksChart data={data.clicksData} />
      </section>

      <div className={cn("grid grid-cols-1 items-start gap-5", children ? "lg:grid-cols-2" : "xl:grid-cols-3")}>
        {children}
        <Breakdown
          title="Locations"
          tabs={[
            { label: "Countries", items: breakdown.countries, format: countryName },
            { label: "Cities", items: breakdown.cities },
          ]}
        />
        <Breakdown
          title="Sources"
          tabs={[{ label: "Sources", items: breakdown.referrers, format: referrerName }]}
        />
        <Breakdown
          title="Technology"
          tabs={[
            { label: "Devices", items: breakdown.devices },
            { label: "Browsers", items: breakdown.browsers },
            { label: "Systems", items: breakdown.os },
          ]}
        />
      </div>

      <RecentVisits visits={data.recentVisits} showLink={showLinkInVisits} />
    </div>
  );
}

function RecentVisits({ visits, showLink }: { visits: Visit[]; showLink?: boolean }) {
  if (!visits.length) return null;
  return (
    <section className="overflow-hidden rounded-lg border bg-card">
      <h2 className="border-b px-5 py-4 text-sm font-semibold">Latest clicks</h2>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[40rem] text-sm">
          <thead className="text-left text-xs text-muted-foreground">
            <tr className="[&>th]:px-5 [&>th]:pb-1 [&>th]:pt-3 [&>th]:font-medium">
              <th>When</th>
              {showLink && <th>Link</th>}
              <th>Location</th>
              <th>Source</th>
              <th>Device</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {visits.map((visit, index) => (
              <tr key={`${visit.timestamp}-${index}`} className="[&>td]:px-5 [&>td]:py-2.5">
                <td className="whitespace-nowrap" title={new Date(visit.timestamp).toLocaleString()}>
                  {formatRelative(visit.timestamp)}
                </td>
                {showLink && (
                  <td className="max-w-[14rem] truncate">
                    <Link href={`/dashboard/links/${visit.shortId}`} className="hover:underline">
                      {visit.title}
                    </Link>
                  </td>
                )}
                <td>{placeOf(visit)}</td>
                <td className="max-w-[12rem] truncate">{referrerName(visit.referrer)}</td>
                <td className="whitespace-nowrap text-muted-foreground">
                  {[visit.browser, visit.os].filter(Boolean).join(" on ")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
