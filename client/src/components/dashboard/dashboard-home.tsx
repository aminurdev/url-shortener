/* eslint-disable @next/next/no-img-element */
/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  BarChart3,
  Globe2,
  Link2,
  Loader2,
  MousePointerClick,
  Plus,
  QrCode,
  Users,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { LinearAreaChart } from "./area-chart";
import apiInstance from "@/utils/apiInstance";
import { useAuth } from "@/hooks/use-auth";
import { resolveDisplayIconSrc } from "@/utils/iconHelpers";
import { RecentVisit } from "@/types";

export const DashboardHome = () => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [range, setRange] = useState<"7d" | "30d" | "90d">("30d");
  const [stats, setStats] = useState<{
    totalLinks: number;
    activeLinksCount: number;
    qrLinksCount: number;
    totalClicks: number;
    totalUniqueVisitors: number;
    linksThisMonth: number;
    clicksData: { date: string; clicks: number }[];
    topLinks: {
      _id: string;
      shortId: string;
      title: string;
      shortURL: string;
      clicks: number;
      logo?: string | null;
    }[];
    recentVisits: RecentVisit[];
  }>({
    totalLinks: 0,
    activeLinksCount: 0,
    qrLinksCount: 0,
    totalClicks: 0,
    totalUniqueVisitors: 0,
    linksThisMonth: 0,
    clicksData: [],
    topLinks: [],
    recentVisits: [],
  });
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardStats = async (selectedRange = range) => {
    try {
      setError(null);
      const response = await apiInstance.get("/url/analytics", {
        params: { range: selectedRange },
      });

      if (response.data) {
        const d = response.data;
        setStats({
          totalLinks: d.totalLinks || 0,
          activeLinksCount: d.activeLinksCount ?? d.totalLinks ?? 0,
          qrLinksCount: d.qrLinksCount || 0,
          totalClicks: d.totalClicks || 0,
          totalUniqueVisitors: d.totalUniqueVisitors || 0,
          linksThisMonth: d.linksThisMonth || 0,
          clicksData: Array.isArray(d.clicksData) ? d.clicksData : [],
          topLinks: Array.isArray(d.topLinks) ? d.topLinks : [],
          recentVisits: Array.isArray(d.recentVisits) ? d.recentVisits : [],
        });
      }
    } catch (err) {
      console.error("Error fetching dashboard stats:", err);
      setError("Failed to load dashboard data. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats(range);
  }, [range]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      fetchDashboardStats(range);
    }, 30000);
    return () => clearInterval(intervalId);
  }, [range]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64 text-muted-foreground gap-2">
        <Loader2 className="animate-spin h-5 w-5 text-primary" />
        <span className="text-sm">Loading workspace overview…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 bg-card border rounded-xl text-center space-y-3">
        <p className="text-destructive text-sm font-medium">{error}</p>
        <Button variant="outline" size="sm" onClick={() => fetchDashboardStats()}>
          Retry
        </Button>
      </div>
    );
  }

  const firstName = (user?.name || "there").split(" ")[0];
  const rangeLabel =
    range === "7d"
      ? "Last 7 days"
      : range === "90d"
      ? "Last 90 days"
      : "Last 30 days";

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Welcome back, {firstName}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Here&apos;s how your short links and QR codes are performing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-lg border bg-card p-0.5 text-xs">
            {(["7d", "30d", "90d"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`px-2.5 py-1.5 rounded-md font-medium transition-colors ${
                  range === r
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {r.toUpperCase()}
              </button>
            ))}
          </div>
          <Button asChild size="sm">
            <Link href="/dashboard/links/create">
              <Plus className="h-4 w-4 mr-1.5" />
              Create link
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Total Links
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <Link2 className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.totalLinks.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.linksThisMonth} created this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Total Clicks
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <MousePointerClick className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.totalClicks.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Across all active &amp; archived links
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Unique Visitors
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center">
              <Users className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.totalUniqueVisitors.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Distinct visitor fingerprints
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              QR Codes Active
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <QrCode className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.qrLinksCount.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.activeLinksCount} active links total
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Chart + Top Links */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <LinearAreaChart data={stats.clicksData} rangeLabel={rangeLabel} />
        </div>

        <Card className="lg:col-span-4 flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base font-semibold">Top Links</CardTitle>
            <Link
              href="/dashboard/links"
              className="text-xs font-medium text-primary hover:underline inline-flex items-center gap-1"
            >
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent className="flex-1 space-y-3">
            {stats.topLinks.length > 0 ? (
              stats.topLinks.map((link) => {
                const iconSrc = resolveDisplayIconSrc(link.logo, null);
                return (
                  <Link
                    key={link._id}
                    href={`/dashboard/links/${link.shortId}`}
                    className="flex items-center gap-3 rounded-lg p-2 -mx-2 hover:bg-muted/60 transition-colors"
                  >
                    <div className="w-9 h-9 rounded-lg bg-muted border flex items-center justify-center shrink-0 overflow-hidden">
                      {iconSrc ? (
                        <img
                          src={iconSrc}
                          alt=""
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              "/assets/favicon.png";
                          }}
                        />
                      ) : (
                        <Link2 className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">
                        {link.title}
                      </p>
                      <p className="text-xs text-muted-foreground font-mono truncate">
                        /{link.shortId}
                      </p>
                    </div>
                    <span className="text-xs font-semibold bg-primary/10 text-primary px-2 py-0.5 rounded-md shrink-0">
                      {link.clicks.toLocaleString()}
                    </span>
                  </Link>
                );
              })
            ) : (
              <div className="py-10 text-center space-y-2">
                <p className="text-sm text-muted-foreground">
                  No links created yet.
                </p>
                <Button size="sm" variant="outline" asChild>
                  <Link href="/dashboard/links/create">Create first link</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Live Geo Click Feed (powered by ip-api.com) */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div className="flex items-center gap-2">
            <Globe2 className="h-4 w-4 text-primary" />
            <CardTitle className="text-base font-semibold">
              Recent Activity
            </CardTitle>
          </div>
          <Link
            href="/dashboard/analytics"
            className="text-xs font-medium text-primary hover:underline inline-flex items-center gap-1"
          >
            Full analytics <BarChart3 className="h-3.5 w-3.5" />
          </Link>
        </CardHeader>
        <CardContent>
          {stats.recentVisits.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-xs text-muted-foreground">
                    <th className="pb-2 font-medium">Link</th>
                    <th className="pb-2 font-medium">Location (ip-api.com)</th>
                    <th className="pb-2 font-medium">Device &amp; Browser</th>
                    <th className="pb-2 font-medium">Referrer</th>
                    <th className="pb-2 font-medium text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {stats.recentVisits.slice(0, 8).map((v, idx) => (
                    <tr key={`${v.timestamp}-${idx}`} className="text-xs">
                      <td className="py-2.5 pr-3 font-medium max-w-[180px] truncate">
                        {v.shortId ? (
                          <Link
                            href={`/dashboard/links/${v.shortId}`}
                            className="hover:text-primary hover:underline"
                          >
                            {v.linkTitle || v.shortId}
                          </Link>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="py-2.5 pr-3 text-muted-foreground">
                        {v.city || v.country
                          ? [v.city, v.countryCode || v.country]
                              .filter(Boolean)
                              .join(", ")
                          : "Unknown location"}
                        {v.isp && (
                          <span className="block text-[11px] opacity-75 truncate max-w-[180px]">
                            {v.isp}
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 pr-3 capitalize text-muted-foreground">
                        {v.device} · {v.browser} ({v.os})
                      </td>
                      <td className="py-2.5 pr-3 text-muted-foreground">
                        {v.referer}
                      </td>
                      <td className="py-2.5 text-right text-muted-foreground whitespace-nowrap">
                        {new Date(v.timestamp).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">
              Clicks will appear here in real time with city, country, ISP, and
              device data as visitors open your short links.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
