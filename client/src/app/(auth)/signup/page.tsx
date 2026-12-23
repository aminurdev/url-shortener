import React, { Suspense } from "react";
import SignUpForm from "@/components/auth/signup-form";
import { AuthShell } from "@/components/auth/auth-shell";
import { Loader2 } from "lucide-react";

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "";

export const metadata = {
  title: "Create Account | Shorten",
  description: "Create a free Shorten account to shorten URLs, design chat previews, and track analytics.",
};

const SignUpPage = () => {
  return (
    <AuthShell>
      <Suspense
        fallback={
          <div className="flex justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        }
      >
        <SignUpForm apiBaseUrl={apiBaseUrl} />
      </Suspense>
    </AuthShell>
  );
};

export default SignUpPage;
