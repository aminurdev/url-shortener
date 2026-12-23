/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  Edit3,
  ExternalLink,
  Globe,
  Link2,
  MapPin,
  QrCode,
  Share2,
  Wifi,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { useDialog } from "@/hooks/use-dialog";
import { ShareModal } from "@/components/dashboard/links/share-modal";
import { RecentVisit } from "@/types";
import { resolveDisplayIconSrc } from "@/utils/iconHelpers";

interface LinkAnalyticsProps {
  linkId: string;
  shortURL: string;
}

interface LinkAnalyticsData {
  linkId: string;
  shortId: string;
  title: string;
  description?: string;
  redirectURL?: string;
  totalClicks: number;
  uniqueVisitors: number;
  recentClicks: number;
  clicksData: Array<{ date: string; clicks: number }>;
  deviceData: Record<string, number>;
  browserData: Record<string, number>;
  osData: Record<string, number>;
  locationData: Record<string, number>;
  cityData: Record<string, number>;
  ispData: Record<string, number>;
  refererData: Record<string, number>;
  recentVisits: RecentVisit[];
  logo?: string | null;
  customIcon?: string | null;
  tags?: string[];
}

const initialData: LinkAnalyticsData = {
  linkId: "",
  shortId: "",
  title: "",
  totalClicks: 0,
  uniqueVisitors: 0,
  recentClicks: 0,
  clicksData: [],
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

export function LinkAnalytics({ linkId, shortURL }: LinkAnalyticsProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [range, setRange] = useState<"7d" | "30d" | "90d" | "all">("30d");
  const [data, setData] = useState<LinkAnalyticsData>(initialData);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  const { isOpen, openDialog, closeDialog } = useDialog();

  useEffect(() => {
    const fetchLinkAnalytics = async () => {
      try {
        setIsLoading(true);
        const response = await apiInstance.get(`/url/${linkId}/analytics`, {
          params: { range },
        });
        setData({ ...initialData, ...response.data });
      } catch (error) {
        console.error("Error fetching link analytics:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to load link analytics data",
        });
      } finally {
        setIsLoading(false);
      }
    };

    if (linkId) {
      fetchLinkAnalytics();
      const intervalId = setInterval(fetchLinkAnalytics, 60000);
      return () => clearInterval(intervalId);
    }
  }, [linkId, range, toast]);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shortURL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({
        title: "Copied to clipboard",
        description: shortURL,
      });
    } catch {
      toast({ variant: "destructive", title: "Could not copy URL" });
    }
  };

  const clicksChartData = React.useMemo(
    () =>
      [...(data.clicksData || [])].sort(
        (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
      ),
    [data.clicksData]
  );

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
  const referrerChartData = React.useMemo(
    () => toSortedSeries(data.refererData),
    [data.refererData]
  );

  const iconSrc = resolveDisplayIconSrc(data.customIcon, data.logo);
  const avgClicksPerVisitor =
    data.uniqueVisitors > 0
      ? (data.totalClicks / data.uniqueVisitors).toFixed(1)
      : "0.0";

  return (
    <div className="space-y-6">
      <ShareModal
        isOpen={isOpen}
        closeDialog={closeDialog}
        shortUrl={shortURL}
        title={data.title}
      />

      {isLoading ? (
        <div className="flex justify-center items-center h-60">
          <div className="custom-loader" />
        </div>
      ) : (
        <>
          {/* Link Header Card */}
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 p-5 bg-card border rounded-xl shadow-sm">
            <div className="flex items-start gap-4 min-w-0">
              <div className="w-14 h-14 rounded-xl bg-muted border flex items-center justify-center shrink-0 overflow-hidden">
                {iconSrc ? (
                  <img
                    src={iconSrc}
                    alt={data.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Link2 className="h-6 w-6 text-muted-foreground" />
                )}
              </div>
              <div className="min-w-0 space-y-1">
                <h2 className="text-xl font-bold truncate">{data.title}</h2>
                {data.description && (
                  <p className="text-xs text-muted-foreground line-clamp-1">
                    {data.description}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <a
                    href={shortURL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-primary font-medium hover:underline inline-flex items-center gap-1"
                  >
                    {shortURL}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  {(data.tags || []).map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-[11px]">
                      #{tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 shrink-0">
              <Button variant="outline" size="sm" onClick={copyToClipboard}>
                {copied ? (
                  <Check className="h-4 w-4 mr-1.5 text-emerald-500" />
                ) : (
                  <Copy className="h-4 w-4 mr-1.5" />
                )}
                {copied ? "Copied" : "Copy"}
              </Button>
              <Button variant="outline" size="sm" onClick={openDialog}>
                <Share2 className="h-4 w-4 mr-1.5" />
                Share
              </Button>
              {data.shortId && (
                <>
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/dashboard/links/qr-code/${data.shortId}`}>
                      <QrCode className="h-4 w-4 mr-1.5" />
                      QR Code
                    </Link>
                  </Button>
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/dashboard/links/edit/${data.shortId}`}>
                      <Edit3 className="h-4 w-4 mr-1.5" />
                      Edit
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* KPI + Range Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Total Clicks
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {data.totalClicks.toLocaleString()}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {data.recentClicks.toLocaleString()} in selected range
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Unique Visitors
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {data.uniqueVisitors.toLocaleString()}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Distinct IP + browser visitors
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Avg. Clicks / Visitor
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{avgClicksPerVisitor}x</div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Repeat engagement ratio
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="flex items-center justify-end">
            <div className="inline-flex items-center rounded-lg border bg-muted/40 p-0.5 text-xs">
              {(["7d", "30d", "90d", "all"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={`px-3 py-1.5 rounded-md font-medium transition-colors uppercase ${
                    range === r
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <Tabs defaultValue="clicks" className="space-y-4">
            <TabsList className="w-full justify-start overflow-x-auto flex-nowrap">
              <TabsTrigger value="clicks">Clicks Over Time</TabsTrigger>
              <TabsTrigger value="locations">Locations &amp; ISPs</TabsTrigger>
              <TabsTrigger value="devices">Devices &amp; OS</TabsTrigger>
              <TabsTrigger value="browsers">Browsers</TabsTrigger>
              <TabsTrigger value="referrers">Referrers</TabsTrigger>
              <TabsTrigger value="log">Click Log</TabsTrigger>
            </TabsList>

            <TabsContent value="clicks" className="bg-card p-5 rounded-xl border">
              <div className="h-[360px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={clicksChartData}
                    margin={{ top: 16, right: 20, left: 0, bottom: 16 }}
                  >
                    <defs>
                      <linearGradient id="singleClicksFill" x1="0" y1="0" x2="0" y2="1">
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
                      tickFormatter={(v) =>
                        new Date(v).toLocaleDateString("en-US", {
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
                      domain={[0, (max: number) => Math.max(1, max)]}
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
                      fill="url(#singleClicksFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>

            <TabsContent value="locations" className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-card p-5 rounded-xl border">
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <Globe className="h-4 w-4 text-primary" />
                  Countries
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
                          locationChartData.map((_, idx) => (
                            <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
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
                    Cities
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
                    <p className="text-xs text-muted-foreground">No city data yet.</p>
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                    <Wifi className="h-4 w-4 text-sky-500" />
                    ISPs / Networks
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
                    <p className="text-xs text-muted-foreground">No ISP data yet.</p>
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="devices" className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-card p-5 rounded-xl border">
                <h3 className="text-sm font-semibold mb-3">Devices</h3>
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
                          deviceChartData.map((_, idx) => (
                            <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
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
                          osChartData.map((_, idx) => (
                            <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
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
              <div className="h-[340px]">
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
                      outerRadius={115}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {browserChartData.length > 0 ? (
                        browserChartData.map((_, idx) => (
                          <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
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
              <div className="h-[340px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={
                      referrerChartData.length > 0
                        ? referrerChartData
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
                      {referrerChartData.length > 0 ? (
                        referrerChartData.map((_, idx) => (
                          <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                        ))
                      ) : (
                        <Cell fill="hsl(var(--muted))" />
                      )}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>

            <TabsContent value="log" className="bg-card p-5 rounded-xl border">
              {data.recentVisits.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b text-left text-muted-foreground">
                        <th className="pb-2.5 font-medium">Location</th>
                        <th className="pb-2.5 font-medium">ISP / Network</th>
                        <th className="pb-2.5 font-medium">Device / OS / Browser</th>
                        <th className="pb-2.5 font-medium">Referrer</th>
                        <th className="pb-2.5 font-medium text-right">Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {data.recentVisits.map((v, idx) => (
                        <tr key={`${v.timestamp}-${idx}`}>
                          <td className="py-2.5 pr-3 font-medium">
                            {[v.city, v.region, v.country]
                              .filter(Boolean)
                              .join(", ") || "Unknown"}
                            {(v.proxy || v.mobile) && (
                              <span className="ml-1.5 inline-flex gap-1">
                                {v.mobile && (
                                  <Badge variant="outline" className="text-[10px] py-0">
                                    Mobile
                                  </Badge>
                                )}
                                {v.proxy && (
                                  <Badge variant="secondary" className="text-[10px] py-0">
                                    Proxy/VPN
                                  </Badge>
                                )}
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 pr-3 text-muted-foreground">
                            {v.isp || "—"}
                          </td>
                          <td className="py-2.5 pr-3 capitalize text-muted-foreground">
                            {v.device} · {v.os} · {v.browser}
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
                  No visits logged yet for this link.
                </p>
              )}
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
}
