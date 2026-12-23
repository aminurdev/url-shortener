"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/auth/navbar";
import apiInstance from "@/utils/apiInstance";
import { Button } from "@/components/ui/button";
import { Loader2, MailCheck, MailX } from "lucide-react";

type Status = "verifying" | "success" | "error";

const VerifyEmailContent = () => {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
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
  }, [token]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="flex justify-center items-center min-h-[70vh] px-4">
        <div className="max-w-md w-full bg-white shadow rounded-md p-10 text-center space-y-4">
          {status === "verifying" && (
            <>
              <Loader2 className="h-10 w-10 mx-auto animate-spin text-primary" />
              <h1 className="text-2xl font-semibold">Verifying your email…</h1>
            </>
          )}
          {status === "success" && (
            <>
              <MailCheck className="h-10 w-10 mx-auto text-green-600" />
              <h1 className="text-2xl font-semibold">Email verified</h1>
              <p className="text-gray-600">{message}</p>
              <Button asChild>
                <Link href="/login">Continue to sign in</Link>
              </Button>
            </>
          )}
          {status === "error" && (
            <>
              <MailX className="h-10 w-10 mx-auto text-red-600" />
              <h1 className="text-2xl font-semibold">Verification failed</h1>
              <p className="text-gray-600">{message}</p>
              <Button asChild variant="outline">
                <Link href="/login">Back to sign in</Link>
              </Button>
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
      <div className="min-h-screen bg-gray-50">
        <Navbar />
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
