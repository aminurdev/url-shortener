import type { Metadata } from "next";
import { SignUpForm } from "@/components/auth/auth-forms";
import WithoutAuthContext from "@/contexts/WithoutAuthContext";

export const metadata: Metadata = { title: "Create your account" };

export default function Page() {
  return (
    <WithoutAuthContext>
      <SignUpForm />
    </WithoutAuthContext>
  );
}
