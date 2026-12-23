export interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  avatar?: string;
  provider?: "local" | "google" | "both";
  role?: "user" | "admin";
  isEmailVerified?: boolean;
  hasPassword?: boolean;
  createdAt?: string;
  lastLoginAt?: string | null;
}

export interface AuthActionResult {
  ok: boolean;
  message: string;
  emailSent?: boolean;
  devVerificationUrl?: string;
}

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  signUp: (credentials: {
    name: string;
    email: string;
    password: string;
  }) => Promise<AuthActionResult>;
  login: (credentials: {
    email: string;
    password: string;
    rememberMe?: boolean;
  }) => Promise<AuthActionResult>;
  logout: () => Promise<{ message: string }>;
  refreshUser: () => Promise<void>;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  isPending: boolean;
}

export interface LinkItem {
  _id: string;
  shortId: string;
  shortURL: string;
  redirectURL: string;
  title: string;
  description?: string;
  logo?: string | null;
  customIcon?: string | null;
  qrCode?: string | null;
  tags?: string[];
  archived?: boolean;
  expirationDate?: string | null;
  totalClicks?: number;
  uniqueVisitors?: number;
  createdAt: string;
  updatedAt?: string;
}

export interface RecentVisit {
  timestamp: string;
  city: string | null;
<<<<<<< HEAD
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
=======
  region: string | null;
  country: string | null;
  countryCode: string | null;
  isp: string | null;
  timezone: string | null;
  mobile: boolean;
  proxy: boolean;
  hosting: boolean;
  device: string;
  browser: string;
  os: string;
  referer: string;
  maskedIp: string;
  linkTitle?: string;
  shortId?: string;
>>>>>>> 9fff1dd0bef20d5a120e3c532d4f429ec0c5b138
}
