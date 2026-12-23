import React from "react";
import { AccountSettings } from "@/components/dashboard/settings/account-settings";

export const metadata = {
  title: "Settings | Shorten",
  description: "Manage your profile, password, appearance, and account settings.",
};

const SettingsPage = () => {
  return <AccountSettings />;
};

export default SettingsPage;
