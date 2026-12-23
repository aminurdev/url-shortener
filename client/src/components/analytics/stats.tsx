import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface Stat {
  label: string;
  value: ReactNode;
  detail?: ReactNode;
}

/** Headline numbers in one strip, so they read as a set. */
export function Stats({ items, isLoading }: { items: Stat[]; isLoading?: boolean }) {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border lg:grid-cols-4">
      {items.map(({ label, value, detail }) => (
        <div key={label} className="min-w-0 bg-card px-5 py-4">
          <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
          <dd className="mt-1.5 truncate text-xl font-semibold tabular-nums tracking-tight sm:text-2xl">
            {isLoading ? <Skeleton className="h-7 w-20" /> : value}
          </dd>
          {isLoading ? (
            <dd className="mt-1.5">
              <Skeleton className="h-3 w-28" />
            </dd>
          ) : (
            detail && <dd className="mt-1 text-xs text-muted-foreground">{detail}</dd>
          )}
        </div>
      ))}
    </dl>
  );
}

/** Difference to the previous period, e.g. "↗ 24% vs. previous 30 days". */
export function Change({
  current,
  previous,
  days,
}: {
  current: number;
  previous: number;
  days: number;
}) {
  if (!previous) return <>{current ? `None in the ${days} days before` : "No clicks yet"}</>;
  const percent = Math.round(((current - previous) / previous) * 100);
  const Icon = percent < 0 ? ArrowDownRight : ArrowUpRight;
  return (
    <span className="inline-flex flex-wrap items-center gap-x-1">
      {percent !== 0 && (
        <span
          className={cn(
            "inline-flex items-center font-medium",
            percent > 0 ? "text-success" : "text-destructive"
          )}
        >
          <Icon className="h-3.5 w-3.5" />
          {Math.abs(percent)}%
        </span>
      )}
      {percent === 0 ? `Same as the ${days} days before` : `vs. ${days} days before`}
    </span>
  );
}
