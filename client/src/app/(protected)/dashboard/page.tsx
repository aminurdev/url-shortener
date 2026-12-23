import { DashboardHome } from "@/components/dashboard/dashboard-home";
import React from "react";

export const metadata = {
  title: "Dashboard | Shorten",
  description: "Overview of your short links, QR codes, and real-time click analytics.",
};

const Dashboard = () => {
  return <DashboardHome />;
};

export default Dashboard;
