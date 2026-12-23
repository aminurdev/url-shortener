"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import apiInstance, { getErrorMessage } from "@/utils/apiInstance";
import { AuthPanel } from "./auth-panel";

export function VerifyEmail() {
  const token = useSearchParams().get("token");
  const { user, setUser } = useAuth();
  const [result, setResult] = useState<{ ok: boolean; message?: string } | null>(null);
  const hasStarted = useRef(false);

  useEffect(() => {
    if (hasStarted.current) return; // the link only works once
    hasStarted.current = true;
    if (!token) {
      setResult({ ok: false, message: "Open the link from your email again." });
      return;
    }
    apiInstance
      .get("/auth/verify-email", { params: { token } })
      .then(() => setResult({ ok: true }))
      .catch((error) => setResult({ ok: false, message: getErrorMessage(error) }));
  }, [token]);

  useEffect(() => {
    if (result?.ok && user && !user.isEmailVerified) {
      setUser({ ...user, isEmailVerified: true });
    }
  }, [result, user, setUser]);

  if (!result) {
    return (
      <p role="status" className="flex items-center gap-3 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" /> Verifying your email
      </p>
    );
  }
  return (
    <AuthPanel
      title={result.ok ? "Your email is verified" : "We couldn’t verify your email"}
      description={
        result.ok
          ? "You’re all set."
          : `${result.message} You can send yourself a new link from the settings page.`
      }
    >
      <Button asChild>
        <Link href={result.ok ? "/dashboard" : "/dashboard/settings"}>
          {result.ok ? "Go to your dashboard" : "Open settings"}
        </Link>
      </Button>
    </AuthPanel>
  );
}
