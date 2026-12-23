"use client";

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { formatDay, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Analytics } from "@/types";

const config = {
  clicks: { label: "Clicks", color: "hsl(var(--chart-1))" },
} satisfies ChartConfig;

export function ClicksChart({
  data,
  className,
}: {
  data: Analytics["clicksData"];
  className?: string;
}) {
  return (
    <ChartContainer config={config} className={cn("aspect-auto h-64 w-full", className)}>
      <AreaChart data={data} margin={{ left: 0, right: 8, top: 8, bottom: 0 }} accessibilityLayer>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="date"
          tickFormatter={formatDay}
          tickLine={false}
          axisLine={false}
          tickMargin={10}
          minTickGap={40}
        />
        <YAxis
          width={40}
          allowDecimals={false}
          tickFormatter={formatNumber}
          tickLine={false}
          axisLine={false}
          // A quiet period still gets a readable axis instead of a lone 0
          domain={[0, (max: number) => Math.max(Math.ceil(max / 4) * 4, 4)]}
        />
        <ChartTooltip
          content={<ChartTooltipContent labelFormatter={(value) => formatDay(String(value))} />}
        />
        <Area
          dataKey="clicks"
          type="monotone"
          stroke="var(--color-clicks)"
          strokeWidth={2}
          fill="var(--color-clicks)"
          fillOpacity={0.12}
          isAnimationActive={false}
        />
      </AreaChart>
    </ChartContainer>
  );
}
