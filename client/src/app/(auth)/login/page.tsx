import React, { Suspense } from "react";
import LoginForm from "@/components/auth/login-form";
import { AuthShell } from "@/components/auth/auth-shell";
import { Loader2 } from "lucide-react";

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "";

export const metadata = {
  title: "Sign In | Shorten",
  description: "Sign in to your Shorten account to manage links, QR codes, and analytics.",
};

const LoginPage = () => {
  return (
    <AuthShell>
      <Suspense
        fallback={
          <div className="flex justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        }
      >
        <LoginForm apiBaseUrl={apiBaseUrl} />
      </Suspense>
    </AuthShell>
  );
};

export default LoginPage;
