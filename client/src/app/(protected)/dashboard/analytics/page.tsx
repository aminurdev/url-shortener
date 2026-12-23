import type { Metadata } from "next";
import { AccountAnalytics } from "@/components/analytics/account-analytics";

export const metadata: Metadata = { title: "Analytics" };

export default function Page() {
  return <AccountAnalytics />;
}
