export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  provider: "local" | "google";
  hasPassword: boolean;
  isEmailVerified: boolean;
  createdAt: string;
}

/** A link as every /url endpoint returns it. */
export interface ShortLink {
  _id: string;
  shortId: string;
  shortURL: string;
  redirectURL: string;
  title: string | null;
  titleIsCustom: boolean;
  description: string | null;
  logo: string | null;
  iconUrl: string | null;
  destinationMeta: Omit<PageMetadata, "favicon">;
  tags: string[];
  qrCode: string | null;
  archived: boolean;
  expirationDate: string | null;
  isExpired: boolean;
  totalClicks: number;
  uniqueVisitors: number;
  createdAt: string;
  updatedAt: string;
}

export interface PageMetadata {
  title: string | null;
  description: string | null;
  image: string | null;
  favicon: string | null;
}

export interface NamedValue {
  name: string;
  value: number;
}

export interface Visit {
  timestamp: string;
  country: string | null;
  region: string | null;
  city: string | null;
  isp?: string | null;
  device: string;
  browser: string;
  os: string | null;
  referrer: string;
  shortId: string;
  title: string;
}

export type AnalyticsRange = "7d" | "30d" | "90d";

export interface Analytics {
  totalClicks: number;
  range: AnalyticsRange;
  clicksData: { date: string; clicks: number }[];
  periodClicks: number;
  previousClicks: number;
  periodUniqueVisitors: number;
  breakdown: Record<
    "countries" | "cities" | "devices" | "browsers" | "os" | "referrers",
    NamedValue[]
  > & {
    isps?: NamedValue[];
  };
  recentVisits: Visit[];
}

export interface AccountAnalytics extends Analytics {
  totalLinks: number;
  linksThisMonth: number;
  topLinks: ShortLink[];
}
