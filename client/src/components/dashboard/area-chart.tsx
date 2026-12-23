"use client";

import React from "react";
import { TrendingUp } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  TooltipProps,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface ChartData {
  date: string;
  clicks: number;
}

interface LinearAreaChartProps {
  data?: ChartData[] | Record<string, number>;
  rangeLabel?: string;
}

export function LinearAreaChart({
  data,
  rangeLabel = "Last 30 days",
}: LinearAreaChartProps) {
  const chartData = React.useMemo(() => {
    if (!data) return [];
    if (Array.isArray(data)) {
      return [...data].sort(
        (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
      );
    }
    return Object.entries(data)
      .map(([date, clicks]) => ({
        date,
        clicks: typeof clicks === "number" ? clicks : 0,
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [data]);

  const CustomTooltip = ({ active, payload }: TooltipProps<number, string>) => {
    if (active && payload && payload.length) {
      const point = payload[0].payload as ChartData;
      const date = new Date(point.date);
      const formattedDate = date.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      });

      return (
        <div className="bg-popover text-popover-foreground p-2.5 border rounded-lg shadow-md text-xs">
          <p className="font-semibold">{formattedDate}</p>
          <p className="text-muted-foreground mt-0.5">
            Clicks:{" "}
            <span className="font-semibold text-foreground">
              {point.clicks.toLocaleString()}
            </span>
          </p>
        </div>
      );
    }
    return null;
  };

  const totalClicks = chartData.reduce((sum, item) => sum + item.clicks, 0);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base font-semibold">
              Link Traffic
            </CardTitle>
            <CardDescription className="text-xs mt-0.5">
              {rangeLabel}
            </CardDescription>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="h-2.5 w-2.5 rounded-full bg-primary" />
            Clicks
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 pb-2">
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
            >
              <defs>
                <linearGradient id="dashTrafficFill" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="hsl(var(--primary))"
                    stopOpacity={0.35}
                  />
                  <stop
                    offset="95%"
                    stopColor="hsl(var(--primary))"
                    stopOpacity={0.02}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="hsl(var(--border))"
              />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                tickFormatter={(value) => {
                  const date = new Date(value);
                  return date.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  });
                }}
                minTickGap={24}
              />
              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                domain={[0, (dataMax: number) => Math.max(1, dataMax)]}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                dataKey="clicks"
                type="monotone"
                strokeWidth={2}
                stroke="hsl(var(--primary))"
                fill="url(#dashTrafficFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
      <CardFooter className="border-t pt-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-3.5 w-3.5 text-primary" />
          <span>
            <strong className="text-foreground">
              {totalClicks.toLocaleString()}
            </strong>{" "}
            total clicks in this period
          </span>
        </div>
      </CardFooter>
    </Card>
  );
}
