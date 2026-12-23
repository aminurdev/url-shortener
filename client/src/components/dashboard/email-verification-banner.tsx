"use client";

import React, { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import apiInstance from "@/utils/apiInstance";
import { AxiosError } from "axios";
import { ExternalLink, Loader2, MailWarning, X } from "lucide-react";

export function EmailVerificationBanner() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [dismissed, setDismissed] = useState(false);
  const [sending, setSending] = useState(false);
  const [devLink, setDevLink] = useState<string | null>(null);

  if (!user || user.isEmailVerified || dismissed) {
    return null;
  }

  const handleResend = async () => {
    setSending(true);
    try {
      const res = await apiInstance.post("/auth/resend-verification");
      if (res.data?.devVerificationUrl) {
        setDevLink(res.data.devVerificationUrl);
      }
      toast({
        title: res.data?.emailSent
          ? "Verification email sent"
          : "Verification link generated",
        description: res.data?.message || "Please check your inbox.",
      });
    } catch (err) {
      const msg =
        err instanceof AxiosError
          ? err.response?.data?.message || "Failed to send verification email."
          : "Failed to send verification email.";
      toast({ variant: "destructive", title: "Error", description: msg });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 sm:px-8 py-2.5">
      <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3 text-sm">
        <div className="flex items-center gap-2.5 text-amber-900 dark:text-amber-200">
          <MailWarning className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            Your email (<strong>{user.email}</strong>) is not verified yet.
          </span>
          {devLink && (
            <a
              href={devLink}
              className="inline-flex items-center gap-1 font-medium underline text-primary"
            >
              Open dev verify link
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs bg-background"
            disabled={sending}
            onClick={handleResend}
          >
            {sending ? (
              <>
                <Loader2 className="h-3 w-3 mr-1.5 animate-spin" />
                Sending…
              </>
            ) : (
              "Resend verification"
            )}
          </Button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="p-1 text-amber-800/70 dark:text-amber-300/70 hover:text-foreground"
            aria-label="Dismiss banner"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
