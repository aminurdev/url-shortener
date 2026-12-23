import React from "react";
import { AccountSettings } from "@/components/dashboard/settings/account-settings";

export const metadata = {
  title: "Account Settings | Shorten",
  description: "Manage your personal profile and security settings.",
};

const UserSettingPage = () => {
  return <AccountSettings />;
};

export default UserSettingPage;
