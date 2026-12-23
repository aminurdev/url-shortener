import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth/auth-forms";

// The address holds a secret token: keep it out of referrers
export const metadata: Metadata = { title: "Choose a new password", referrer: "no-referrer" };

export default function Page() {
  return <ResetPasswordForm />;
}
