"use client";

import {
  Activity,
  Chrome,
  Download,
  ExternalLink,
  Globe,
  List,
  Smartphone,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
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

const TABS = [
  { id: "clicks", label: "Clicks Over Time", icon: Activity },
  { id: "locations", label: "Locations & ISPs", icon: Globe },
  { id: "devices", label: "Devices & OS", icon: Smartphone },
  { id: "browsers", label: "Browsers", icon: Chrome },
  { id: "referrers", label: "Referrers", icon: ExternalLink },
  { id: "log", label: "Click Log", icon: List },
] as const;

type TabId = (typeof TABS)[number]["id"];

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

/** Unified analytics report with all 6 views in one tabbed interface. */
export function AnalyticsReport({
  data,
  children,
  showLinkInVisits,
}: {
  data: Analytics | null;
  /** Optional extra panel rendered below the unified analytics card (e.g. Top Links). */
  children?: React.ReactNode;
  showLinkInVisits?: boolean;
}) {
  const [activeTab, setActiveTab] = useState<TabId>("clicks");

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

      <section className="overflow-hidden rounded-lg border bg-card">
        <div
          role="tablist"
          aria-label="Analytics sections"
          className="flex items-center gap-1 overflow-x-auto border-b px-3 pt-1"
        >
          {TABS.map(({ id, label, icon: Icon }) => {
            const isSelected = activeTab === id;
            return (
              <button
                key={id}
                id={`analytics-tab-${id}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`analytics-panel-${id}`}
                onClick={() => setActiveTab(id)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isSelected
                    ? "border-foreground font-medium text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
                {id === "log" && data.recentVisits.length > 0 && (
                  <span className="rounded-full bg-muted px-1.5 py-0.5 text-[11px] tabular-nums text-muted-foreground">
                    {data.recentVisits.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div
          id={`analytics-panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`analytics-tab-${activeTab}`}
          className="p-5"
        >
          {activeTab === "clicks" && <ClicksChart data={data.clicksData} />}

          {activeTab === "locations" && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <BreakdownList
                title="Countries"
                items={breakdown.countries}
                format={countryName}
                empty="No country data yet."
              />
              <BreakdownList
                title="Cities"
                items={breakdown.cities}
                empty="No city data yet."
              />
              <BreakdownList
                title="ISPs"
                items={isps}
                format={(name) => name}
                empty="No ISP data recorded yet."
              />
            </div>
          )}

          {activeTab === "devices" && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <BreakdownList
                title="Devices"
                items={breakdown.devices}
                empty="No device data yet."
              />
              <BreakdownList
                title="Operating Systems"
                items={breakdown.os}
                empty="No OS data yet."
              />
            </div>
          )}

          {activeTab === "browsers" && (
            <BreakdownList
              items={breakdown.browsers}
              empty="No browser data in this period."
            />
          )}

          {activeTab === "referrers" && (
            <BreakdownList
              items={breakdown.referrers}
              format={referrerName}
              empty="No referrer data in this period."
            />
          )}

          {activeTab === "log" && (
            <ClickLog visits={data.recentVisits} showLink={showLinkInVisits} />
          )}
        </div>
      </section>

      {children}
    </div>
  );
}

function ClickLog({ visits, showLink }: { visits: Visit[]; showLink?: boolean }) {
  if (!visits.length) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        No clicks recorded in this period.
      </p>
    );
  }

  const hasIsp = visits.some((visit) => Boolean(visit.isp));

  return (
    <div className="-mx-5 -my-5 overflow-x-auto">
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
        <div className="flex items-center gap-3 overflow-x-auto border-b px-4 py-3">
          {TABS.map(({ id }) => (
            <Skeleton key={id} className="h-5 w-24 shrink-0" />
          ))}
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
    </div>
  );
}
