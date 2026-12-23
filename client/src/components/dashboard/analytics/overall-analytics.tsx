/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useEffect, useState } from "react";
import {
  LinkIcon,
  Globe,
  Monitor,
  MousePointerClick,
  MapPin,
  Wifi,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  BarChart,
  Bar,
} from "recharts";
import apiInstance from "@/utils/apiInstance";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { RecentVisit } from "@/types";
import { resolveDisplayIconSrc } from "@/utils/iconHelpers";

interface AnalyticsData {
  totalLinks: number;
  totalClicks: number;
  totalUniqueVisitors: number;
  clicksPerDay: Record<string, number>;
  clicksData: Array<{ date: string; clicks: number }>;
  topLinks: Array<{
    id?: string;
    _id?: string;
    shortId: string;
    title: string;
    totalClicks?: number;
    clicks?: number;
    shortURL: string;
    logo?: string | null;
  }>;
  deviceData: Record<string, number>;
  browserData: Record<string, number>;
  osData: Record<string, number>;
  locationData: Record<string, number>;
  cityData: Record<string, number>;
  ispData: Record<string, number>;
  refererData: Record<string, number>;
  recentVisits: RecentVisit[];
}

const initialData: AnalyticsData = {
  totalLinks: 0,
  totalClicks: 0,
  totalUniqueVisitors: 0,
  clicksPerDay: {},
  clicksData: [],
  topLinks: [],
  deviceData: {},
  browserData: {},
  osData: {},
  locationData: {},
  cityData: {},
  ispData: {},
  refererData: {},
  recentVisits: [],
};

const COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

function toSortedSeries(map?: Record<string, number>, limit = 10) {
  return Object.entries(map || {})
    .map(([name, value]) => ({
      name: name || "Unknown",
      value: typeof value === "number" ? value : 0,
    }))
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
}

export default function OverallAnalytics() {
  const [isLoading, setIsLoading] = useState(true);
  const [range, setRange] = useState<"7d" | "30d" | "90d" | "all">("30d");
  const [data, setData] = useState<AnalyticsData>(initialData);
  const { toast } = useToast();

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setIsLoading(true);
        const response = await apiInstance.get("/url/analytics", {
          params: { range },
        });
        setData({ ...initialData, ...response.data });
      } catch (error) {
        console.error("Error fetching analytics:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to load analytics data",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalytics();
    const intervalId = setInterval(fetchAnalytics, 60000);
    return () => clearInterval(intervalId);
  }, [range, toast]);

  const clicksChartData = React.useMemo(() => {
    return [...(data.clicksData || [])].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
  }, [data.clicksData]);

  const deviceChartData = React.useMemo(
    () => toSortedSeries(data.deviceData),
    [data.deviceData]
  );
  const browserChartData = React.useMemo(
    () => toSortedSeries(data.browserData),
    [data.browserData]
  );
  const osChartData = React.useMemo(
    () => toSortedSeries(data.osData),
    [data.osData]
  );
  const locationChartData = React.useMemo(
    () => toSortedSeries(data.locationData),
    [data.locationData]
  );
  const cityChartData = React.useMemo(
    () => toSortedSeries(data.cityData),
    [data.cityData]
  );
  const ispChartData = React.useMemo(
    () => toSortedSeries(data.ispData),
    [data.ispData]
  );
  const refererChartData = React.useMemo(
    () => toSortedSeries(data.refererData),
    [data.refererData]
  );

  return (
    <div className="space-y-6">
      {/* Range Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Geolocation &amp; network telemetry powered by{" "}
          <span className="font-medium text-foreground">ip-api.com</span>
        </p>
        <div className="inline-flex items-center rounded-lg border bg-muted/40 p-0.5 text-xs">
          {(
            [
              { id: "7d", label: "7 Days" },
              { id: "30d", label: "30 Days" },
              { id: "90d", label: "90 Days" },
              { id: "all", label: "All Time" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setRange(item.id)}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                range === item.id
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <div className="custom-loader" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Total Links
                </CardTitle>
                <LinkIcon className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {data.totalLinks.toLocaleString()}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Total Clicks
                </CardTitle>
                <MousePointerClick className="h-4 w-4 text-emerald-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {data.totalClicks.toLocaleString()}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Top Device
                </CardTitle>
                <Monitor className="h-4 w-4 text-violet-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold capitalize">
                  {deviceChartData[0]?.name || "N/A"}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Top Country
                </CardTitle>
                <Globe className="h-4 w-4 text-amber-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold truncate">
                  {locationChartData[0]?.name || "N/A"}
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="clicks" className="space-y-4">
            <TabsList className="w-full justify-start overflow-x-auto flex-nowrap">
              <TabsTrigger value="clicks">Clicks Over Time</TabsTrigger>
              <TabsTrigger value="locations">Locations &amp; Cities</TabsTrigger>
              <TabsTrigger value="devices">Devices &amp; OS</TabsTrigger>
              <TabsTrigger value="browsers">Browsers</TabsTrigger>
              <TabsTrigger value="referrers">Referrers</TabsTrigger>
              <TabsTrigger value="topLinks">Top Links</TabsTrigger>
            </TabsList>

            <TabsContent value="clicks" className="bg-card p-5 rounded-xl border">
              <div className="h-[360px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={clicksChartData}
                    margin={{ top: 16, right: 20, left: 0, bottom: 16 }}
                  >
                    <defs>
                      <linearGradient id="overallClicksFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis
                      dataKey="date"
                      tickLine={false}
                      axisLine={false}
                      minTickGap={24}
                      tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                      tickFormatter={(value) =>
                        new Date(value).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })
                      }
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      allowDecimals={false}
                      tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                      domain={[0, (dataMax: number) => Math.max(1, dataMax)]}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--popover))",
                        borderColor: "hsl(var(--border))",
                        borderRadius: "0.5rem",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="clicks"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      fill="url(#overallClicksFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>

            <TabsContent value="locations" className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-card p-5 rounded-xl border">
                  <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
                    <Globe className="h-4 w-4 text-primary" />
                    Top Countries
                  </h3>
                  <div className="h-[320px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={
                          locationChartData.length > 0
                            ? locationChartData
                            : [{ name: "No Data", value: 0 }]
                        }
                        layout="vertical"
                        margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" horizontal vertical={false} stroke="hsl(var(--border))" />
                        <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
                        <YAxis type="category" dataKey="name" width={110} tickLine={false} tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                          {locationChartData.length > 0 ? (
                            locationChartData.map((_, index) => (
                              <Cell key={index} fill={COLORS[index % COLORS.length]} />
                            ))
                          ) : (
                            <Cell fill="hsl(var(--muted))" />
                          )}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-card p-5 rounded-xl border space-y-5">
                  <div>
                    <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-emerald-500" />
                      Top Cities
                    </h3>
                    {cityChartData.length > 0 ? (
                      <div className="space-y-2">
                        {cityChartData.slice(0, 6).map((c) => (
                          <div
                            key={c.name}
                            className="flex items-center justify-between text-sm py-1.5 border-b last:border-0"
                          >
                            <span>{c.name}</span>
                            <Badge variant="secondary">{c.value}</Badge>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        No city data recorded yet.
                      </p>
                    )}
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                      <Wifi className="h-4 w-4 text-sky-500" />
                      Top Networks / ISPs
                    </h3>
                    {ispChartData.length > 0 ? (
                      <div className="space-y-2">
                        {ispChartData.slice(0, 5).map((isp) => (
                          <div
                            key={isp.name}
                            className="flex items-center justify-between text-sm py-1.5 border-b last:border-0"
                          >
                            <span className="truncate pr-3">{isp.name}</span>
                            <Badge variant="outline">{isp.value}</Badge>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        No ISP data recorded yet.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="devices" className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-card p-5 rounded-xl border">
                <h3 className="text-sm font-semibold mb-3">Device Types</h3>
                <div className="h-[320px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={
                          deviceChartData.length > 0
                            ? deviceChartData
                            : [{ name: "No Data", value: 1 }]
                        }
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={105}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {deviceChartData.length > 0 ? (
                          deviceChartData.map((_, index) => (
                            <Cell key={index} fill={COLORS[index % COLORS.length]} />
                          ))
                        ) : (
                          <Cell fill="hsl(var(--muted))" />
                        )}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-card p-5 rounded-xl border">
                <h3 className="text-sm font-semibold mb-3">Operating Systems</h3>
                <div className="h-[320px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={
                        osChartData.length > 0
                          ? osChartData
                          : [{ name: "No Data", value: 0 }]
                      }
                      layout="vertical"
                      margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" horizontal vertical={false} stroke="hsl(var(--border))" />
                      <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
                      <YAxis type="category" dataKey="name" width={90} tickLine={false} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                        {osChartData.length > 0 ? (
                          osChartData.map((_, index) => (
                            <Cell key={index} fill={COLORS[index % COLORS.length]} />
                          ))
                        ) : (
                          <Cell fill="hsl(var(--muted))" />
                        )}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="browsers" className="bg-card p-5 rounded-xl border">
              <div className="h-[360px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={
                        browserChartData.length > 0
                          ? browserChartData
                          : [{ name: "No Data", value: 1 }]
                      }
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={120}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {browserChartData.length > 0 ? (
                        browserChartData.map((_, index) => (
                          <Cell key={index} fill={COLORS[index % COLORS.length]} />
                        ))
                      ) : (
                        <Cell fill="hsl(var(--muted))" />
                      )}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>

            <TabsContent value="referrers" className="bg-card p-5 rounded-xl border">
              <div className="h-[360px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={
                      refererChartData.length > 0
                        ? refererChartData
                        : [{ name: "No Data", value: 0 }]
                    }
                    layout="vertical"
                    margin={{ top: 5, right: 20, left: 30, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal vertical={false} stroke="hsl(var(--border))" />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
                    <YAxis type="category" dataKey="name" width={130} tickLine={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                      {refererChartData.length > 0 ? (
                        refererChartData.map((_, index) => (
                          <Cell key={index} fill={COLORS[index % COLORS.length]} />
                        ))
                      ) : (
                        <Cell fill="hsl(var(--muted))" />
                      )}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>

            <TabsContent value="topLinks" className="bg-card p-5 rounded-xl border">
              <div className="space-y-3">
                {data.topLinks.length > 0 ? (
                  data.topLinks.map((link) => {
                    const iconSrc = resolveDisplayIconSrc(link.logo, null);
                    return (
                      <div
                        key={link.id || link._id}
                        className="border rounded-xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 hover:border-primary/40 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-lg bg-muted border flex items-center justify-center shrink-0 overflow-hidden">
                            {iconSrc ? (
                              <img
                                src={iconSrc}
                                alt=""
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <LinkIcon className="h-4 w-4 text-muted-foreground" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <Link
                              href={`/dashboard/links/${link.shortId}`}
                              className="font-semibold text-sm hover:text-primary hover:underline block truncate"
                            >
                              {link.title}
                            </Link>
                            <p className="text-xs font-mono text-muted-foreground truncate">
                              {link.shortURL}
                            </p>
                          </div>
                        </div>
                        <Badge variant="secondary" className="text-sm font-semibold px-3 py-1">
                          {(link.totalClicks || link.clicks || 0).toLocaleString()} clicks
                        </Badge>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-center py-10 text-sm text-muted-foreground">
                    No link data available yet.
                  </p>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
}
