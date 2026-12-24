"use client";

import {
  Activity,
  Chrome,
  Download,
  ExternalLink,
  Globe,
  List,
  LucideIcon,
  MapPin,
  Monitor,
  Network,
  Smartphone,
} from "lucide-react";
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
import { Analytics, AnalyticsRange, NamedValue, Visit } from "@/types";
import { BreakdownList } from "./breakdown";
import { ClicksChart } from "./clicks-chart";
import { Change, Stats } from "./stats";

export const RANGE_DAYS: Record<AnalyticsRange, number> = { "7d": 7, "30d": 30, "90d": 90 };

/** Query string shared by every analytics request. */
export const analyticsQuery = (range: AnalyticsRange) =>
  `range=${range}&tz=${encodeURIComponent(
    Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"
  )}`;

export const referrerName = (name: string) => (name === "direct" ? "Direct / Chat app" : name);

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
        <SelectTrigger className="w-36 bg-card" aria-label="Period">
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

/** Analytics report laid out in a responsive card grid. */
export function AnalyticsReport({
  data,
  children,
  showLinkInVisits,
}: {
  data: Analytics | null;
  /** Optional extra panel rendered below the analytics grid (e.g. Top Links). */
  children?: React.ReactNode;
  showLinkInVisits?: boolean;
}) {
  if (!data) {
    return <AnalyticsSkeleton />;
  }

  const { breakdown } = data;
  const topCountry = breakdown.countries.find(({ name }) => name !== "unknown");
  const topReferrer = breakdown.referrers[0];
  const isps = breakdown.isps ?? [];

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
            label: "Unique visitors",
            value: formatNumber(data.periodUniqueVisitors),
            detail: `${formatNumber(data.totalClicks)} all-time clicks`,
          },
          {
            label: "Top country",
            value: topCountry ? countryName(topCountry.name) : "—",
            detail: topCountry ? `${formatNumber(topCountry.value)} clicks` : "No location data",
          },
          {
            label: "Top referrer",
            value: topReferrer ? referrerName(topReferrer.name) : "—",
            detail: topReferrer ? `${formatNumber(topReferrer.value)} clicks` : "No referrer data",
          },
        ]}
      />

      <AnalyticsCard title="Clicks Over Time" icon={Activity}>
        <ClicksChart data={data.clicksData} />
      </AnalyticsCard>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        <BreakdownCard
          title="Countries"
          icon={Globe}
          items={breakdown.countries}
          format={countryName}
          empty="No country data yet."
        />
        <BreakdownCard
          title="Cities"
          icon={MapPin}
          items={breakdown.cities}
          empty="No city data yet."
        />
        <BreakdownCard
          title="ISPs"
          icon={Network}
          items={isps}
          format={(name) => name}
          empty="No ISP data recorded yet."
          className="md:col-span-2 lg:col-span-1"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <BreakdownCard
          title="Referrers"
          icon={ExternalLink}
          items={breakdown.referrers}
          format={referrerName}
          empty="No referrer data in this period."
        />
        <BreakdownCard
          title="Browsers"
          icon={Chrome}
          items={breakdown.browsers}
          empty="No browser data in this period."
        />
        <BreakdownCard
          title="Devices"
          icon={Smartphone}
          items={breakdown.devices}
          empty="No device data yet."
        />
        <BreakdownCard
          title="Operating Systems"
          icon={Monitor}
          items={breakdown.os}
          empty="No OS data yet."
        />
      </div>

      <AnalyticsCard
        title="Click Log"
        icon={List}
        contentClassName="p-0"
        badge={
          data.recentVisits.length > 0 ? (
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs tabular-nums text-muted-foreground">
              {data.recentVisits.length}
            </span>
          ) : null
        }
      >
        <ClickLog visits={data.recentVisits} showLink={showLinkInVisits} />
      </AnalyticsCard>

      {children}
    </div>
  );
}

function AnalyticsCard({
  title,
  icon: Icon,
  badge,
  children,
  className,
  contentClassName,
}: {
  title: string;
  icon: LucideIcon;
  badge?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
}) {
  return (
    <section className={cn("overflow-hidden rounded-lg border bg-card", className)}>
      <header className="flex items-center justify-between gap-2 border-b px-5 py-3.5">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold tracking-tight">{title}</h3>
        </div>
        {badge}
      </header>
      <div className={cn("p-5", contentClassName)}>{children}</div>
    </section>
  );
}

function BreakdownCard({
  title,
  icon,
  items,
  format,
  empty,
  className,
}: {
  title: string;
  icon: LucideIcon;
  items: NamedValue[];
  format?: (name: string) => string;
  empty?: string;
  className?: string;
}) {
  const total = items.reduce((sum, item) => sum + item.value, 0);
  return (
    <AnalyticsCard
      title={title}
      icon={icon}
      className={className}
      badge={
        total > 0 ? (
          <span className="text-xs tabular-nums text-muted-foreground">
            {formatNumber(total)} total
          </span>
        ) : null
      }
    >
      <BreakdownList items={items} format={format} empty={empty} />
    </AnalyticsCard>
  );
}

function ClickLog({ visits, showLink }: { visits: Visit[]; showLink?: boolean }) {
  if (!visits.length) {
    return (
      <p className="px-5 py-10 text-center text-sm text-muted-foreground">
        No clicks recorded in this period.
      </p>
    );
  }

  const hasIsp = visits.some((visit) => Boolean(visit.isp));

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[44rem] text-sm">
        <thead className="border-b bg-muted/30 text-left text-xs text-muted-foreground">
          <tr className="[&>th]:px-5 [&>th]:py-2.5 [&>th]:font-medium">
            <th>When</th>
            {showLink && <th>Link</th>}
            <th>Location</th>
            {hasIsp && <th>ISP</th>}
            <th>Referrer</th>
            <th>Device & Browser</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {visits.map((visit, index) => (
            <tr
              key={`${visit.timestamp}-${index}`}
              className="hover:bg-muted/30 [&>td]:px-5 [&>td]:py-2.5"
            >
              <td
                className="whitespace-nowrap text-muted-foreground"
                title={new Date(visit.timestamp).toLocaleString()}
              >
                {formatRelative(visit.timestamp)}
              </td>
              {showLink && (
                <td className="max-w-[14rem] truncate font-medium">
                  <Link href={`/dashboard/links/${visit.shortId}`} className="hover:underline">
                    {visit.title}
                  </Link>
                </td>
              )}
              <td className="whitespace-nowrap">{placeOf(visit)}</td>
              {hasIsp && (
                <td className="max-w-[12rem] truncate text-muted-foreground">
                  {visit.isp || "—"}
                </td>
              )}
              <td className="max-w-[12rem] truncate">{referrerName(visit.referrer)}</td>
              <td className="whitespace-nowrap text-muted-foreground">
                {[visit.browser, visit.os].filter(Boolean).join(" · ") || visit.device}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function BreakdownCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-lg border bg-card", className)}>
      <div className="flex items-center justify-between border-b px-5 py-3.5">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-3.5 w-14" />
      </div>
      <div className="space-y-2 p-5">
        {[85, 62, 44, 28].map((width, i) => (
          <Skeleton key={i} className="h-9 rounded-md" style={{ width: `${width}%` }} />
        ))}
      </div>
    </div>
  );
}

export function AnalyticsSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true">
      <Stats
        isLoading
        items={["Clicks", "Unique visitors", "Top country", "Top referrer"].map((label) => ({
          label,
          value: null,
        }))}
      />
      <div className="overflow-hidden rounded-lg border bg-card">
        <div className="border-b px-5 py-3.5">
          <Skeleton className="h-4 w-32" />
        </div>
        <div className="space-y-4 p-5">
          <div className="flex items-center justify-between">
            <div className="flex gap-4">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-28" />
            </div>
            <Skeleton className="h-7 w-28" />
          </div>
          <div className="flex h-64 items-end gap-2 pt-6">
            {[35, 55, 42, 70, 48, 85, 60, 75, 50, 90, 65, 45, 72, 58, 80, 40].map((height, i) => (
              <Skeleton
                key={i}
                className="flex-1 rounded-t-sm"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        <BreakdownCardSkeleton />
        <BreakdownCardSkeleton />
        <BreakdownCardSkeleton className="md:col-span-2 lg:col-span-1" />
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <BreakdownCardSkeleton />
        <BreakdownCardSkeleton />
        <BreakdownCardSkeleton />
        <BreakdownCardSkeleton />
      </div>

      <div className="overflow-hidden rounded-lg border bg-card">
        <div className="border-b px-5 py-3.5">
          <Skeleton className="h-4 w-24" />
        </div>
        <div className="divide-y">
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="flex items-center gap-4 px-5 py-3">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-28" />
              <Skeleton className="ml-auto h-4 w-24" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
