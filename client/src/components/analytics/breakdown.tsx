"use client";

import { formatNumber } from "@/lib/format";
import { NamedValue } from "@/types";

const capitalize = (name: string) => name.charAt(0).toUpperCase() + name.slice(1);

/** Ranked horizontal proportion bars for a single analytics dimension. */
export function BreakdownList({
  title,
  items,
  format = capitalize,
  empty = "No data in this period.",
}: {
  title?: string;
  items: NamedValue[];
  format?: (name: string) => string;
  empty?: string;
}) {
  const total = items.reduce((sum, item) => sum + item.value, 0);
  const max = items[0]?.value || 1;

  return (
    <div className="space-y-3">
      {title && (
        <div className="flex items-center justify-between border-b pb-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {title}
          </h3>
          {total > 0 && (
            <span className="text-xs tabular-nums text-muted-foreground">
              {formatNumber(total)} total
            </span>
          )}
        </div>
      )}

      {items.length ? (
        <ul className="space-y-1.5">
          {items.map(({ name, value }) => {
            const pct = total > 0 ? Math.round((value / total) * 100) : 0;
            const barWidth = Math.max(4, Math.round((value / max) * 100));
            return (
              <li
                key={name}
                className="relative flex items-center justify-between gap-4 overflow-hidden rounded-md px-3 py-2 text-sm"
              >
                <span
                  aria-hidden
                  className="absolute inset-y-0 left-0 rounded-md bg-muted/80"
                  style={{ width: `${barWidth}%` }}
                />
                <span className="relative truncate font-medium text-foreground">
                  {format(name)}
                </span>
                <span className="relative shrink-0 tabular-nums text-foreground">
                  {formatNumber(value)}
                  <span className="ml-2 inline-block w-9 text-right text-xs text-muted-foreground">
                    {pct}%
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="py-10 text-center text-sm text-muted-foreground">{empty}</p>
      )}
    </div>
  );
}
