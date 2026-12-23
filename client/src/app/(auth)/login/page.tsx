import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/auth-forms";
import WithoutAuthContext from "@/contexts/WithoutAuthContext";

export const metadata: Metadata = { title: "Log in" };

export default function Page() {
  return (
    <WithoutAuthContext>
      <LoginForm />
    </WithoutAuthContext>
  );
}
