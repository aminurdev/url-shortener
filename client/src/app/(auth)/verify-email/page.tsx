"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import AuthNavbar from "@/components/auth/navbar";
import apiInstance from "@/utils/apiInstance";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { Loader2, MailCheck, MailX } from "lucide-react";

type Status = "verifying" | "success" | "error";

const VerifyEmailContent = () => {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const { isAuthenticated, refreshUser } = useAuth();
  const [status, setStatus] = useState<Status>("verifying");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const verify = async () => {
      if (!token) {
        setStatus("error");
        setMessage("Missing verification token.");
        return;
      }
      try {
        const response = await apiInstance.get(
          `/auth/verify-email?token=${encodeURIComponent(token)}`
        );
        setStatus("success");
        setMessage(response.data?.message || "Email verified successfully.");
        await refreshUser();
      } catch (error: unknown) {
        setStatus("error");
        const maybeMessage =
          typeof error === "object" && error !== null
            ? (error as {
                response?: { data?: { message?: string } };
              })?.response?.data?.message
            : undefined;
        setMessage(maybeMessage || "Verification failed. Please try again.");
      }
    };

    verify();
  }, [token, refreshUser]);

  return (
    <div className="min-h-screen bg-background">
      <AuthNavbar />
      <div className="flex justify-center items-center min-h-[70vh] px-4">
        <div className="max-w-md w-full bg-card border shadow-lg rounded-xl p-8 sm:p-10 text-center space-y-4">
          {status === "verifying" && (
            <>
              <Loader2 className="h-10 w-10 mx-auto animate-spin text-primary" />
              <h1 className="text-2xl font-semibold">Verifying your email…</h1>
              <p className="text-sm text-muted-foreground">
                Please wait a moment while we confirm your address.
              </p>
            </>
          )}
          {status === "success" && (
            <>
              <div className="h-12 w-12 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                <MailCheck className="h-6 w-6" />
              </div>
              <h1 className="text-2xl font-semibold">Email verified</h1>
              <p className="text-sm text-muted-foreground">{message}</p>
              <Button asChild className="w-full">
                <Link href={isAuthenticated ? "/dashboard" : "/login"}>
                  {isAuthenticated ? "Go to Dashboard" : "Continue to sign in"}
                </Link>
              </Button>
            </>
          )}
          {status === "error" && (
            <>
              <div className="h-12 w-12 rounded-full bg-destructive/15 text-destructive flex items-center justify-center mx-auto">
                <MailX className="h-6 w-6" />
              </div>
              <h1 className="text-2xl font-semibold">Verification failed</h1>
              <p className="text-sm text-muted-foreground">{message}</p>
              <div className="flex flex-col gap-2">
                <Button asChild variant="default">
                  <Link href={isAuthenticated ? "/dashboard/settings" : "/login"}>
                    {isAuthenticated ? "Resend from Settings" : "Back to sign in"}
                  </Link>
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

const VerifyEmailPage = () => (
  <Suspense
    fallback={
      <div className="min-h-screen bg-background">
        <AuthNavbar />
        <div className="flex justify-center items-center min-h-[70vh]">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      </div>
    }
  >
    <VerifyEmailContent />
  </Suspense>
);

export default VerifyEmailPage;
