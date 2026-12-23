"use client";

import { BarChart2, TrendingUp } from "lucide-react";
import { useId, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatDay, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Analytics } from "@/types";

type ChartView = "bar" | "area";

export function ClicksChart({
  data,
  className,
  showControls = true,
}: {
  data: Analytics["clicksData"];
  className?: string;
  showControls?: boolean;
}) {
  const [view, setView] = useState<ChartView>("bar");
  const gradientId = useId().replace(/:/g, "");

  const summary = useMemo(() => {
    const total = data.reduce((sum, d) => sum + d.clicks, 0);
    const avg = data.length ? total / data.length : 0;
    const peak = data.reduce(
      (best, cur) => (cur.clicks > best.clicks ? cur : best),
      data[0] ?? { date: "", clicks: 0 }
    );
    return { total, avg, peak };
  }, [data]);

  const yDomain: [number, (max: number) => number] = [
    0,
    (max: number) => Math.max(Math.ceil(max / 4) * 4, 4),
  ];

  return (
    <div className={cn("space-y-4", className)}>
      {showControls && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted-foreground">
            <span>
              Total{" "}
              <strong className="font-medium tabular-nums text-foreground">
                {formatNumber(summary.total)}
              </strong>
            </span>
            <span>
              Daily avg{" "}
              <strong className="font-medium tabular-nums text-foreground">
                {summary.avg < 10 ? summary.avg.toFixed(1) : formatNumber(Math.round(summary.avg))}
              </strong>
            </span>
            {summary.peak && summary.peak.clicks > 0 && (
              <span>
                Peak{" "}
                <strong className="font-medium tabular-nums text-foreground">
                  {formatNumber(summary.peak.clicks)}
                </strong>{" "}
                on {formatDay(summary.peak.date)}
              </span>
            )}
          </div>

          <div
            className="inline-flex rounded-md border bg-muted/50 p-0.5"
            role="group"
            aria-label="Chart type"
          >
            <button
              type="button"
              aria-pressed={view === "bar"}
              onClick={() => setView("bar")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs font-medium transition-colors",
                view === "bar"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <BarChart2 className="h-3.5 w-3.5" />
              Bars
            </button>
            <button
              type="button"
              aria-pressed={view === "area"}
              onClick={() => setView("area")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs font-medium transition-colors",
                view === "area"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <TrendingUp className="h-3.5 w-3.5" />
              Area
            </button>
          </div>
        </div>
      )}

      {summary.total === 0 ? (
        <div className="flex h-64 items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">
          No clicks recorded in this period.
        </div>
      ) : (
        <div className="h-64 w-full text-xs [&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground">
          <ResponsiveContainer width="100%" height="100%">
            {view === "bar" ? (
              <BarChart
                data={data}
                margin={{ left: 0, right: 8, top: 8, bottom: 0 }}
                barCategoryGap="22%"
              >
                <CartesianGrid
                  vertical={false}
                  strokeDasharray="3 3"
                  className="stroke-border"
                />
                <XAxis
                  dataKey="date"
                  tickFormatter={formatDay}
                  tickLine={false}
                  axisLine={false}
                  tickMargin={10}
                  minTickGap={36}
                />
                <YAxis
                  width={38}
                  allowDecimals={false}
                  tickFormatter={formatNumber}
                  tickLine={false}
                  axisLine={false}
                  domain={yDomain}
                />
                <Tooltip
                  cursor={{ fill: "hsl(var(--muted))", opacity: 0.6 }}
                  content={<CustomTooltip total={summary.total} />}
                />
                <Bar
                  dataKey="clicks"
                  fill="hsl(var(--chart-1))"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={36}
                />
              </BarChart>
            ) : (
              <AreaChart data={data} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--chart-1))" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  vertical={false}
                  strokeDasharray="3 3"
                  className="stroke-border"
                />
                <XAxis
                  dataKey="date"
                  tickFormatter={formatDay}
                  tickLine={false}
                  axisLine={false}
                  tickMargin={10}
                  minTickGap={36}
                />
                <YAxis
                  width={38}
                  allowDecimals={false}
                  tickFormatter={formatNumber}
                  tickLine={false}
                  axisLine={false}
                  domain={yDomain}
                />
                <Tooltip
                  cursor={{ stroke: "hsl(var(--border))", strokeDasharray: "3 3" }}
                  content={<CustomTooltip total={summary.total} />}
                />
                <Area
                  dataKey="clicks"
                  type="monotone"
                  stroke="hsl(var(--chart-1))"
                  strokeWidth={2}
                  fill={`url(#${gradientId})`}
                  activeDot={{
                    r: 4,
                    fill: "hsl(var(--chart-1))",
                    stroke: "hsl(var(--background))",
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            )}
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

function CustomTooltip({
  active,
  payload,
  label,
  total,
}: {
  active?: boolean;
  payload?: { value?: number }[];
  label?: string;
  total: number;
}) {
  if (!active || !payload?.length) return null;
  const clicks = Number(payload[0]?.value ?? 0);
  const share = total > 0 ? Math.round((clicks / total) * 100) : 0;

  return (
    <div className="rounded-md border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md">
      <p className="font-medium text-foreground">{label ? formatDay(String(label)) : ""}</p>
      <div className="mt-1 flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-chart-1" />
        <span className="text-muted-foreground">Clicks</span>
        <span className="ml-auto font-mono font-semibold tabular-nums text-foreground">
          {formatNumber(clicks)}
        </span>
        {total > 0 && <span className="tabular-nums text-muted-foreground">({share}%)</span>}
      </div>
    </div>
  );
}
