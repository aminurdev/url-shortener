"use client";

import { useState } from "react";
import { formatNumber } from "@/lib/format";
import { NamedValue } from "@/types";

export interface BreakdownTab {
  label: string;
  items: NamedValue[];
  /** Turns stored names (ISO codes, "direct") into words. */
  format?: (name: string) => string;
}

/** Ranked bars for one dimension, with tabs when several belong together. */
export function Breakdown({
  title,
  tabs,
  empty = "No clicks in this period.",
}: {
  title: string;
  tabs: BreakdownTab[];
  empty?: string;
}) {
  const [active, setActive] = useState(0);
  const { items, format = capitalize } = tabs[active];
  const total = items.reduce((sum, item) => sum + item.value, 0);

  return (
    <section className="rounded-lg border bg-card">
      <header className="flex flex-wrap items-center justify-between gap-x-3 border-b px-5 py-3">
        <h2 className="py-1 text-sm font-semibold">{title}</h2>
        {tabs.length > 1 && (
          <div className="flex gap-1" role="group" aria-label={title}>
            {tabs.map((tab, index) => (
              <button
                key={tab.label}
                type="button"
                aria-pressed={index === active}
                onClick={() => setActive(index)}
                className="rounded-sm px-2 py-1 text-xs font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-secondary aria-pressed:text-foreground"
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
      </header>
      {items.length ? (
        <ul className="space-y-1 p-3">
          {items.map(({ name, value }) => (
            <li
              key={name}
              className="relative flex items-center justify-between gap-4 rounded-sm px-2 py-1.5 text-sm"
            >
              <span
                className="absolute inset-y-0 left-0 rounded-sm bg-primary/10"
                style={{ width: `${(value / items[0].value) * 100}%` }}
              />
              <span className="relative truncate">{format(name)}</span>
              <span className="relative shrink-0 tabular-nums">
                {formatNumber(value)}
                <span className="ml-2 inline-block w-9 text-right text-xs text-muted-foreground">
                  {Math.round((value / total) * 100)}%
                </span>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-5 py-10 text-center text-sm text-muted-foreground">{empty}</p>
      )}
    </section>
  );
}

const capitalize = (name: string) => name.charAt(0).toUpperCase() + name.slice(1);
