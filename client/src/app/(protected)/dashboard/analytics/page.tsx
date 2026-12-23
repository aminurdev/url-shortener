"use client";

import React from "react";
import OverallAnalytics from "@/components/dashboard/analytics/overall-analytics";

const Analytics = () => {
  return (
    <div className="max-w-6xl mx-auto w-full space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Analytics Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Monitor clicks, visitor locations, cities, networks, devices, and referrers across your links.
        </p>
      </div>

      <OverallAnalytics />
    </div>
  );
};

export default Analytics;
